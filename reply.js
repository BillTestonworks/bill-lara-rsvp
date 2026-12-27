const params = new URLSearchParams(location.hash.slice(1));
const token = params.get('token') || '';
const proof = params.get('proof') || '';
const choiceHint = params.get('choice') || '';
const titleParam = params.get('title') || 'Bill & Lara';
const metaParam = params.get('meta') || '';
const savedRsvp = params.get('rsvp') || 'Pending';
const savedResponseAt = params.get('responseAt') || '';

const parseJson = (raw, fallback) => {
  if (!raw) return fallback;
  try { return JSON.parse(raw); } catch { return fallback; }
};

const guestNames = Array.isArray(parseJson(params.get('guests'), []))
  ? parseJson(params.get('guests'), []).map(String).filter(Boolean)
  : [];
const savedAttending = Array.isArray(parseJson(params.get('attending'), []))
  ? parseJson(params.get('attending'), []).map(String).filter(Boolean)
  : [];

const HEX_RE = /^#[0-9a-f]{6}$/i;
const SAFE_FONTS = new Set([
  'Great Vibes', 'Playfair Display', 'Cormorant Garamond', 'EB Garamond',
  'Cinzel', 'Montserrat', 'Noto Serif', 'Noto Sans'
]);

const rawTheme = parseJson(params.get('theme'), {});
const theme = {
  paper: HEX_RE.test(rawTheme?.paper || '') ? rawTheme.paper : '#fffdf5',
  ink: HEX_RE.test(rawTheme?.ink || '') ? rawTheme.ink : '#143b4d',
  accent: HEX_RE.test(rawTheme?.accent || '') ? rawTheme.accent : '#1b7895',
  titleFont: SAFE_FONTS.has(rawTheme?.titleFont) ? rawTheme.titleFont : 'Great Vibes',
  bodyFont: SAFE_FONTS.has(rawTheme?.bodyFont) ? rawTheme.bodyFont : 'Cormorant Garamond',
  frame: typeof rawTheme?.frame === 'string' ? rawTheme.frame : 'botanical',
  crest: typeof rawTheme?.crest === 'string' ? rawTheme.crest : 'blossom',
  divider: typeof rawTheme?.divider === 'string' ? rawTheme.divider : 'vine',
  kicker: typeof rawTheme?.kicker === 'string' && rawTheme.kicker.trim() ? rawTheme.kicker.trim() : 'A Lara Love That Fits the Bill'
};

function isDarkHex(hex) {
  const [r, g, b] = hex.slice(1).match(/../g).map(v => parseInt(v, 16) / 255);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b < 0.35;
}

function renderCornerSvg(frame, accent) {
  let inner = `<path d="M6 82C10 38 38 10 82 6" fill="none" stroke="${accent}" stroke-width="2.2"/><path d="M16 60C4 46 10 28 26 30C24 46 20 54 16 60ZM34 36C28 18 42 6 56 14C50 28 42 34 34 36ZM60 18C62 2 78 0 84 10C74 18 66 20 60 18Z" fill="${accent}" opacity=".82"/><circle cx="24" cy="24" r="3" fill="${accent}"/>`;
  if (frame === 'filigree') {
    inner = `<path d="M8 62C8 30 30 8 62 8M20 72C20 38 38 20 72 20" fill="none" stroke="${accent}" stroke-width="2"/><path d="M30 52C20 44 24 28 38 30C48 32 46 46 36 46" fill="none" stroke="${accent}" stroke-width="1.6"/><circle cx="16" cy="16" r="3.5" fill="${accent}"/>`;
  } else if (frame === 'art-deco') {
    inner = `<path d="M6 6H74V22H22V74H6Z" fill="none" stroke="${accent}" stroke-width="2.2"/><path d="M6 6L58 26M6 6L44 44M6 6L26 58" stroke="${accent}" stroke-width="1.4"/>`;
  } else if (frame === 'editorial' || frame === 'grid') {
    inner = `<path d="M10 42V10H42" fill="none" stroke="${accent}" stroke-width="2.2"/><circle cx="18" cy="18" r="2.8" fill="${accent}"/>`;
  }
  return ['tl', 'tr', 'bl', 'br']
    .map(pos => `<svg class="corner ${pos}" viewBox="0 0 88 88">${inner}</svg>`)
    .join('');
}

function renderCrestSvg(crest, paper, ink, accent) {
  if (crest === 'starlight') {
    return `<svg class="crest" viewBox="0 0 80 80"><circle cx="40" cy="40" r="24" fill="none" stroke="${accent}" stroke-width="1.4" opacity=".8"/><circle cx="40" cy="40" r="18" fill="none" stroke="${accent}" stroke-width="1" stroke-dasharray="3 4"/><path d="M40 18L44 36L62 40L44 44L40 62L36 44L18 40L36 36Z" fill="${accent}"/><circle cx="10" cy="40" r="2.8" fill="${accent}"/><circle cx="70" cy="40" r="2.8" fill="${accent}"/></svg>`;
  }
  if (crest === 'wax-seal') {
    return `<svg class="crest" viewBox="0 0 80 80"><circle cx="40" cy="40" r="26" fill="${accent}" opacity=".92"/><circle cx="40" cy="40" r="19" fill="none" stroke="${paper}" stroke-width="1.6"/><path d="M40 30L43 37L50 40L43 43L40 50L37 43L30 40L37 37Z" fill="${paper}"/></svg>`;
  }
  if (crest === 'wreath') {
    return `<svg class="crest" viewBox="0 0 96 64"><path d="M8 42C22 18 38 16 48 44M88 42C74 18 58 16 48 44" fill="none" stroke="${accent}" stroke-width="2"/><circle cx="48" cy="28" r="5" fill="${accent}"/><circle cx="32" cy="30" r="3.5" fill="${accent}" opacity=".75"/><circle cx="64" cy="30" r="3.5" fill="${accent}" opacity=".75"/></svg>`;
  }
  if (crest === 'crown') {
    return `<svg class="crest" viewBox="0 0 80 64"><path d="M16 44L12 24L28 34L40 16L52 34L68 24L64 44Z" fill="none" stroke="${accent}" stroke-width="2.2"/><line x1="16" y1="50" x2="64" y2="50" stroke="${accent}" stroke-width="2"/><circle cx="40" cy="12" r="3.5" fill="${accent}"/></svg>`;
  }
  if (crest === 'cameo') {
    return `<svg class="crest" viewBox="0 0 96 80"><ellipse cx="48" cy="40" rx="24" ry="30" fill="none" stroke="${accent}" stroke-width="2.2"/><ellipse cx="48" cy="40" rx="18" ry="24" fill="none" stroke="${accent}" stroke-width="1" stroke-dasharray="2 3"/><path d="M48 27C54 34 54 46 48 53C42 46 42 34 48 27Z" fill="none" stroke="${accent}" stroke-width="1.6"/><circle cx="48" cy="40" r="3.8" fill="${accent}"/><path d="M8 40Q18 31 24 40Q18 49 8 40ZM88 40Q78 31 72 40Q78 49 88 40Z" fill="${accent}" opacity=".72"/></svg>`;
  }
  // Default: blossom
  return `<svg class="crest" viewBox="0 0 80 80"><circle cx="40" cy="25" r="10" fill="${accent}" opacity=".84"/><circle cx="54.3" cy="35.4" r="10" fill="${accent}" opacity=".84"/><circle cx="48.8" cy="52.1" r="10" fill="${accent}" opacity=".84"/><circle cx="31.2" cy="52.1" r="10" fill="${accent}" opacity=".84"/><circle cx="25.7" cy="35.4" r="10" fill="${accent}" opacity=".84"/><circle cx="40" cy="40" r="7" fill="${paper}"/><circle cx="40" cy="40" r="3.5" fill="${ink}"/></svg>`;
}

function renderDividerSvg(divider, accent) {
  if (divider === 'stars') {
    return `<svg class="divider" viewBox="0 0 240 24"><line x1="12" y1="12" x2="88" y2="12" stroke="${accent}" stroke-width="1.2" opacity=".8"/><line x1="152" y1="12" x2="228" y2="12" stroke="${accent}" stroke-width="1.2" opacity=".8"/><path d="M120 4L122.2 9.8L128 12L122.2 14.2L120 20L117.8 14.2L112 12L117.8 9.8Z" fill="${accent}"/><circle cx="102" cy="12" r="2.2" fill="${accent}"/><circle cx="138" cy="12" r="2.2" fill="${accent}"/></svg>`;
  }
  if (divider === 'diamond' || divider === 'chevron') {
    return `<svg class="divider" viewBox="0 0 240 24"><line x1="12" y1="12" x2="100" y2="12" stroke="${accent}" stroke-width="1.4"/><line x1="140" y1="12" x2="228" y2="12" stroke="${accent}" stroke-width="1.4"/><path d="M120 5L129 12L120 19L111 12Z" fill="${accent}"/></svg>`;
  }
  if (divider === 'scroll') {
    return `<svg class="divider" viewBox="0 0 240 24"><path d="M10 12H92C102 3 114 3 120 12C126 21 138 21 148 12H230" fill="none" stroke="${accent}" stroke-width="1.5"/><circle cx="120" cy="12" r="3" fill="${accent}"/></svg>`;
  }
  return `<svg class="divider" viewBox="0 0 240 24"><path d="M10 12Q65 5 120 12Q175 19 230 12" fill="none" stroke="${accent}" stroke-width="1.4"/><path d="M94 10C102 1 112 3 110 12ZM146 14C138 23 128 21 130 12Z" fill="${accent}" opacity=".85"/><circle cx="120" cy="12" r="3.2" fill="${accent}"/></svg>`;
}

// Apply Studio theme dynamically to DOM
const rootStyle = document.documentElement.style;
const dark = isDarkHex(theme.paper);
rootStyle.setProperty('--paper', theme.paper);
rootStyle.setProperty('--ink', theme.ink);
rootStyle.setProperty('--accent', theme.accent);
rootStyle.setProperty('--page-bg', dark ? '#0f1624' : '#f4eee0');
rootStyle.setProperty('--surface', dark ? 'rgba(255,255,255,.06)' : 'rgba(255,255,255,.84)');
rootStyle.setProperty('--row-bg', dark ? 'rgba(255,255,255,.05)' : '#fffdf8');
rootStyle.setProperty('--row-checked', dark ? 'rgba(255,255,255,.14)' : 'rgba(27,120,149,.12)');
rootStyle.setProperty('--muted', dark ? 'rgba(255,248,236,.72)' : '#486573');
rootStyle.setProperty('--title-font', `'${theme.titleFont}', Georgia, serif`);
rootStyle.setProperty('--body-font', `'${theme.bodyFont}', Georgia, serif`);
rootStyle.setProperty('--title-size', theme.titleFont === 'Great Vibes' ? 'clamp(2.9rem,9vw,3.9rem)' : 'clamp(2.1rem,7vw,2.85rem)');

document.querySelector('#stationery-card').dataset.frame = theme.frame;
document.querySelector('#frame-corners').innerHTML = renderCornerSvg(theme.frame, theme.accent);
document.querySelector('#crest-slot').innerHTML = renderCrestSvg(theme.crest, theme.paper, theme.ink, theme.accent);
document.querySelector('#divider-slot').innerHTML = renderDividerSvg(theme.divider, theme.accent);
document.querySelector('#kicker').textContent = theme.kicker;

const card = document.querySelector('#stationery-card');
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
const confirmedView = document.querySelector('#confirmed-view');
const confirmedRibbon = document.querySelector('#confirmed-ribbon');
const confirmedTitle = document.querySelector('#confirmed-title');
const confirmedStatusPill = document.querySelector('#confirmed-status-pill');
const confirmedStatusText = document.querySelector('#confirmed-status-text');
const confirmedGuestsList = document.querySelector('#confirmed-guests-list');
const confirmedDeclinedRow = document.querySelector('#confirmed-declined-row');
const confirmedDeclinedList = document.querySelector('#confirmed-declined-list');
const confirmedTimeRow = document.querySelector('#confirmed-time-row');
const confirmedTimeText = document.querySelector('#confirmed-time-text');
const confirmedDownloadBtn = document.querySelector('#confirmed-download-btn');
const confirmedFootnote = document.querySelector('#confirmed-footnote');

const API_BASE = 'https://zsxwuklwvmtihxfzyfjr.supabase.co/functions/v1/wedding-rsvp/i/';

function formatRecordedAt(iso) {
  if (!iso) return '';
  try {
    const dt = new Date(iso);
    if (Number.isNaN(dt.getTime())) return '';
    return new Intl.DateTimeFormat('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit'
    }).format(dt);
  } catch {
    return '';
  }
}

let cachedPdfUrl = '';

function showConfirmedState({ rsvp, attending, responseAt, fresh = false, blobUrl = '' }) {
  const accepted = rsvp === 'Yes';
  const confirmedNames = accepted ? (attending.length > 0 ? attending : guestNames) : [];
  const confirmedSet = new Set(confirmedNames);
  const notAttending = accepted ? guestNames.filter(n => !confirmedSet.has(n)) : [];

  card.classList.add('is-confirmed');
  form.hidden = true;
  note.hidden = true;
  message.hidden = true;
  errorEl.hidden = true;
  download.hidden = true;
  confirmedView.hidden = false;

  confirmedRibbon.textContent = fresh ? 'RSVP Confirmed' : 'RSVP Already Confirmed';
  confirmedTitle.textContent = fresh
    ? (accepted ? 'We Look Forward to Celebrating With You' : 'Thank You for Letting Us Know')
    : 'Your RSVP Has Already Been Confirmed';

  confirmedStatusPill.className = `confirmed-status-pill ${accepted ? 'accepted' : 'declined'}`;
  confirmedStatusPill.textContent = accepted
    ? `✓ Accepted · ${confirmedNames.length} of ${Math.max(1, guestNames.length)} Attending`
    : '✕ Declined · Unable to Attend';

  confirmedStatusText.textContent = accepted
    ? `Joyfully Accepts (${confirmedNames.length} guest${confirmedNames.length === 1 ? '' : 's'} attending)`
    : `Regretfully Declines (0 of ${Math.max(1, guestNames.length)} attending)`;

  confirmedGuestsList.innerHTML = '';
  if (accepted) {
    confirmedNames.forEach(name => {
      const chip = document.createElement('span');
      chip.className = 'confirmed-guest-chip';
      chip.textContent = `✓ ${name}`;
      confirmedGuestsList.append(chip);
    });
  } else {
    const chip = document.createElement('span');
    chip.className = 'confirmed-guest-chip muted';
    chip.textContent = guestNames.length > 0 ? `${guestNames.join(' & ')} — Unable to attend` : 'Unable to attend';
    confirmedGuestsList.append(chip);
  }

  if (accepted && notAttending.length > 0) {
    confirmedDeclinedRow.hidden = false;
    confirmedDeclinedList.innerHTML = '';
    notAttending.forEach(name => {
      const chip = document.createElement('span');
      chip.className = 'confirmed-guest-chip muted';
      chip.textContent = name;
      confirmedDeclinedList.append(chip);
    });
  } else {
    confirmedDeclinedRow.hidden = true;
  }

  const formattedTime = formatRecordedAt(responseAt);
  if (formattedTime) {
    confirmedTimeRow.hidden = false;
    confirmedTimeText.textContent = formattedTime;
  } else {
    confirmedTimeRow.hidden = true;
  }

  if (blobUrl) cachedPdfUrl = blobUrl;
  confirmedDownloadBtn.hidden = !accepted;
  confirmedFootnote.textContent = fresh
    ? (accepted
      ? 'Your attendance is now recorded in our wedding ledger. Keep your 2-page formal invitation for venue directions.'
      : 'Your response has been saved in our wedding ledger. You will be dearly missed.')
    : 'Your response has already been confirmed and locked. Should you need any adjustment, kindly reach out to Bill & Lara directly.';
}

confirmedDownloadBtn.addEventListener('click', async () => {
  errorEl.hidden = true;
  if (cachedPdfUrl) {
    const a = document.createElement('a');
    a.href = cachedPdfUrl;
    a.download = 'Bill-and-Lara-Formal-Invitation.pdf';
    a.click();
    return;
  }
  confirmedDownloadBtn.disabled = true;
  confirmedDownloadBtn.textContent = 'Preparing Formal Invitation…';
  try {
    const res = await fetch(`${API_BASE}${token}/formal.pdf?proof=${encodeURIComponent(proof)}`, {
      method: 'GET',
      referrerPolicy: 'no-referrer',
      credentials: 'omit',
      redirect: 'error',
      signal: AbortSignal.timeout(30000)
    });
    if (!res.ok) throw Error();
    const file = await res.blob();
    if (file.type !== 'application/pdf' || await file.slice(0, 5).text() !== '%PDF-') throw Error();
    cachedPdfUrl = URL.createObjectURL(file);
    const a = document.createElement('a');
    a.href = cachedPdfUrl;
    a.download = 'Bill-and-Lara-Formal-Invitation.pdf';
    a.click();
  } catch {
    errorEl.textContent = 'Could not download your formal invitation. Please reopen your invitation link to refresh.';
    errorEl.hidden = false;
  } finally {
    confirmedDownloadBtn.disabled = false;
    confirmedDownloadBtn.textContent = 'Download Formal Invitation & Venue QR (PDF)';
  }
});

if (/^[A-Za-z0-9_-]{43}$/.test(token) && /^\d{13}\.[a-f0-9]{64}$/.test(proof)) {
  history.replaceState(null, '', location.pathname);
  heading.textContent = titleParam;
  document.title = `${titleParam} — Wedding RSVP`;
  if (metaParam) {
    metaEl.textContent = metaParam;
    metaEl.hidden = false;
  }

  if (savedRsvp === 'Yes' || savedRsvp === 'No') {
    showConfirmedState({
      rsvp: savedRsvp,
      attending: savedAttending,
      responseAt: savedResponseAt,
      fresh: false
    });
  } else {
    form.hidden = note.hidden = false;
    const isMulti = guestNames.length > 1;
    partyLabel.textContent = isMulti ? `Select who will attend (${guestNames.length} invited)` : 'Invited Guest';
    partyHelp.textContent = isMulti
      ? 'Check 1 or both names above before tapping Accept. Tap Reject if neither guest can attend.'
      : 'Tap Accept to confirm your attendance and unlock your formal invitation with venue directions.';

    guestNames.forEach((name, idx) => {
      const label = document.createElement('label');
      label.className = 'guest-check';
      label.htmlFor = `guest-${idx}`;
      const input = document.createElement('input');
      input.type = 'checkbox';
      input.id = `guest-${idx}`;
      input.name = 'attending';
      input.value = name;
      input.checked = true;
      const span = document.createElement('span');
      span.textContent = name;
      label.append(input, span);
      guestList.append(label);
    });

    if (choiceHint === 'Yes') {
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
    if (response.status === 409) {
      const conflict = await response.json().catch(() => null);
      if (conflict?.alreadyConfirmed) {
        showConfirmedState({
          rsvp: conflict.rsvp,
          attending: Array.isArray(conflict.attendingNames) ? conflict.attendingNames : [],
          responseAt: conflict.responseAt || '',
          fresh: false
        });
        return;
      }
    }
    if (!response.ok) throw Error();

    if (choice === 'No') {
      const json = await response.json();
      if (!json.declined) throw Error();
      showConfirmedState({
        rsvp: 'No',
        attending: [],
        responseAt: new Date().toISOString(),
        fresh: true
      });
    } else {
      const file = await response.blob();
      if (file.type !== 'application/pdf' || await file.slice(0, 5).text() !== '%PDF-') throw Error();
      const confirmedNames = checked.length > 0 ? checked : guestNames.slice(0, 1);
      const blobUrl = URL.createObjectURL(file);
      showConfirmedState({
        rsvp: 'Yes',
        attending: confirmedNames,
        responseAt: new Date().toISOString(),
        fresh: true,
        blobUrl
      });
      const a = document.createElement('a');
      a.href = blobUrl;
      a.download = 'Bill-and-Lara-Formal-Invitation.pdf';
      a.click();
    }
  } catch {
    errorEl.textContent = 'We couldn’t verify your response. Please reopen your invitation PDF and try again.';
    errorEl.hidden = false;
    btnAccept.textContent = 'Accept';
    btnReject.textContent = 'Reject';
    inputs.forEach(el => { el.disabled = false; });
  }
});
