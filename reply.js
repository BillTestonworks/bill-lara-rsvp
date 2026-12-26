const params = new URLSearchParams(location.hash.slice(1));
const token = params.get('token') || '';
const proof = params.get('proof') || '';
const choiceHint = params.get('choice') || '';
const titleParam = params.get('title') || 'Bill & Lara';
const metaParam = params.get('meta') || '';
const savedRsvp = params.get('rsvp') || 'Pending';

const parseList = raw => {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.map(String).filter(Boolean) : [];
  } catch {
    return [];
  }
};

const guestNames = parseList(params.get('guests'));
const savedAttending = parseList(params.get('attending'));

const form = document.querySelector('#rsvp-form');
const heading = document.querySelector('#heading');
const metaEl = document.querySelector('#meta');
const message = document.querySelector('#message');
const errorEl = document.querySelector('#error');
const partyLabel = document.querySelector('#party-label');
const guestList = document.querySelector('#guest-list');
const partyHelp = document.querySelector('#party-help');
const note = document.querySelector('#note');
const btnAccept = document.querySelector('#btn-accept');
const btnReject = document.querySelector('#btn-reject');
const download = document.querySelector('#download');

const API_BASE = 'https://zsxwuklwvmtihxfzyfjr.supabase.co/functions/v1/wedding-rsvp/i/';

if (/^[A-Za-z0-9_-]{43}$/.test(token) && /^\d{13}\.[a-f0-9]{64}$/.test(proof)) {
  history.replaceState(null, '', location.pathname);
  heading.textContent = titleParam;
  document.title = `${titleParam} — Wedding RSVP`;
  if (metaParam) {
    metaEl.textContent = metaParam;
    metaEl.hidden = false;
  }

  form.hidden = note.hidden = false;
  const isMulti = guestNames.length > 1;
  partyLabel.textContent = isMulti ? `Select who will attend (${guestNames.length} invited)` : 'Invited Guest';
  partyHelp.textContent = isMulti
    ? 'Check 1 or both names above before tapping Accept. Tap Reject if neither guest can attend.'
    : 'Tap Accept to confirm your attendance and unlock your formal invitation with venue directions.';

  const checkedSet = new Set(savedRsvp === 'Yes' && savedAttending.length > 0 ? savedAttending : guestNames);
  guestNames.forEach((name, idx) => {
    const label = document.createElement('label');
    label.className = 'guest-check';
    label.htmlFor = `guest-${idx}`;
    const input = document.createElement('input');
    input.type = 'checkbox';
    input.id = `guest-${idx}`;
    input.name = 'attending';
    input.value = name;
    input.checked = checkedSet.has(name);
    const span = document.createElement('span');
    span.textContent = name;
    label.append(input, span);
    guestList.append(label);
  });

  if (savedRsvp === 'Yes') {
    const namesText = (savedAttending.length > 0 ? savedAttending : guestNames).join(' & ');
    message.textContent = `Current saved response: Attending (${(savedAttending.length || guestNames.length)} guest${(savedAttending.length || guestNames.length) === 1 ? '' : 's'} — ${namesText}). You may update your selection below.`;
  } else if (savedRsvp === 'No') {
    message.textContent = 'Current saved response: Unable to attend. You may change your response below.';
  } else if (choiceHint === 'Yes') {
    message.textContent = isMulti
      ? 'Confirm which guest(s) will attend below, then tap Accept.'
      : 'Tap Accept below to confirm and download your formal invitation.';
    btnAccept.classList.add('suggested');
  } else if (choiceHint === 'No') {
    message.textContent = 'Tap Reject below to confirm that you cannot attend.';
    btnReject.classList.add('suggested');
  } else {
    message.textContent = isMulti
      ? 'Select who will attend from your party, then tap Accept or Reject.'
      : 'Please confirm your attendance below.';
  }
}

let clickedChoice = 'Yes';
btnAccept.addEventListener('click', () => { clickedChoice = 'Yes'; });
btnReject.addEventListener('click', () => { clickedChoice = 'No'; });

form.addEventListener('submit', async event => {
  event.preventDefault();
  errorEl.hidden = true;
  if (btnAccept.disabled || btnReject.disabled) return;

  const choice = event.submitter?.dataset?.choice || clickedChoice;
  if (choice !== 'Yes' && choice !== 'No') return;

  const checked = Array.from(form.querySelectorAll('input[name="attending"]:checked')).map(el => el.value);
  if (choice === 'Yes' && guestNames.length > 1 && checked.length === 0) {
    errorEl.textContent = 'Please check at least one guest who will attend, or tap Reject if neither can make it.';
    errorEl.hidden = false;
    return;
  }

  const inputs = form.querySelectorAll('input,button');
  inputs.forEach(el => { el.disabled = true; });
  const activeBtn = choice === 'Yes' ? btnAccept : btnReject;
  activeBtn.textContent = 'Saving…';

  try {
    const body = new URLSearchParams();
    body.append('choice', choice);
    body.append('proof', proof);
    if (choice === 'Yes') {
      const attendingToSend = checked.length > 0 ? checked : guestNames.slice(0, 1);
      for (const n of attendingToSend) body.append('attending', n);
    }

    const response = await fetch(API_BASE + token, {
      method: 'POST',
      body,
      referrerPolicy: 'no-referrer',
      credentials: 'omit',
      redirect: 'error',
      signal: AbortSignal.timeout(30000)
    });
    if (!response.ok) throw Error();

    if (choice === 'No') {
      const json = await response.json();
      if (!json.declined) throw Error();
      heading.textContent = 'Thank you for letting us know.';
      message.textContent = 'Your decline has been saved to our guest list. You’ll be missed.';
    } else {
      const file = await response.blob();
      if (file.type !== 'application/pdf' || await file.slice(0, 5).text() !== '%PDF-') throw Error();
      const confirmedNames = checked.length > 0 ? checked : guestNames.slice(0, 1);
      heading.textContent = 'See you there!';
      message.textContent = `Confirmed for ${confirmedNames.length} guest${confirmedNames.length === 1 ? '' : 's'}: ${confirmedNames.join(' & ')}.`;
      download.href = URL.createObjectURL(file);
      download.hidden = false;
      download.click();
    }
    form.hidden = note.hidden = true;
  } catch {
    errorEl.textContent = 'We couldn’t verify your response. Please reopen your invitation PDF and try again.';
    errorEl.hidden = false;
    btnAccept.textContent = 'Accept';
    btnReject.textContent = 'Reject';
    inputs.forEach(el => { el.disabled = false; });
  }
});
