const SESSION_KEY = 'wedding_rsvp_tab_v1';
const rawHashStr = location.hash.slice(1);
let activeHashStr = rawHashStr;
if (rawHashStr) {
  try { sessionStorage.setItem(SESSION_KEY, rawHashStr); } catch {}
} else {
  try { activeHashStr = sessionStorage.getItem(SESSION_KEY) || ''; } catch {}
}

const params = new URLSearchParams(activeHashStr);
const token = params.get('token') || '';
const proof = params.get('proof') || '';
const choiceHint = params.get('choice') || '';
let titleParam = params.get('title') || 'Bill & Lara';
let metaParam = params.get('meta') || '';
let formalPageCount = Number.parseInt(params.get('pages') || '', 10) || 0;
let savedRsvp = params.get('rsvp') || 'Pending';
let savedResponseAt = params.get('responseAt') || '';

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
const rawRsvpPage = parseJson(params.get('rsvpPage'), null);

const baseTheme = {
  paper: HEX_RE.test(rawTheme?.paper || '') ? rawTheme.paper : '#f9f3e3',
  ink: HEX_RE.test(rawTheme?.ink || '') ? rawTheme.ink : '#1c2d37',
  accent: HEX_RE.test(rawTheme?.accent || '') ? rawTheme.accent : '#8c6b3d',
  titleFont: SAFE_FONTS.has(rawTheme?.titleFont) ? rawTheme.titleFont : 'Great Vibes',
  bodyFont: SAFE_FONTS.has(rawTheme?.bodyFont) ? rawTheme.bodyFont : 'EB Garamond',
  frame: typeof rawTheme?.frame === 'string' ? rawTheme.frame : 'filigree',
  crest: typeof rawTheme?.crest === 'string' ? rawTheme.crest : 'wax-seal',
  divider: typeof rawTheme?.divider === 'string' ? rawTheme.divider : 'scroll',
  kicker: typeof rawTheme?.kicker === 'string' && rawTheme.kicker.trim() ? rawTheme.kicker.trim() : 'The Honour of Your Reply Is Requested'
};

const pickHex = (v, fb) => (HEX_RE.test(v || '') ? v : fb);
const pickFont = (v, fb) => (SAFE_FONTS.has(v) ? v : fb);
const pickStr = (v, fb) => (typeof v === 'string' && v.trim() ? v.trim() : fb);

function formatNoteWithPageCount(rawNote, pageCount) {
  const base = pickStr(
    rawNote,
    pageCount > 0
      ? `Accepting updates our wedding guest list and downloads your ${pageCount}-page formal invitation with the venue map QR code.`
      : 'Accepting updates our wedding guest list and downloads your formal invitation with the venue map QR code.'
  );
  if (pageCount > 0) {
    return base
      .replace(/\b\d+-page\b/gi, `${pageCount}-page`)
      .replace(/\{pages\}/gi, String(pageCount));
  }
  return base;
}

function buildSectionConfigs(rsvpPageObj) {
  const rawAcc = rsvpPageObj?.acceptance && typeof rsvpPageObj.acceptance === 'object' ? rsvpPageObj.acceptance : {};
  const rawLock = rsvpPageObj?.locked && typeof rsvpPageObj.locked === 'object' ? rsvpPageObj.locked : {};
  const rawDec = rsvpPageObj?.declined && typeof rsvpPageObj.declined === 'object' ? rsvpPageObj.declined : {};
  return {
    acceptance: {
      paper: pickHex(rawAcc.paper, baseTheme.paper),
      ink: pickHex(rawAcc.ink, baseTheme.ink),
      accent: pickHex(rawAcc.accent, baseTheme.accent),
      acceptColor: pickHex(rawAcc.acceptColor, '#1f5442'),
      rejectColor: pickHex(rawAcc.rejectColor, '#803342'),
      titleFont: pickFont(rawAcc.titleFont, baseTheme.titleFont),
      bodyFont: pickFont(rawAcc.bodyFont, baseTheme.bodyFont),
      frame: pickStr(rawAcc.frame, baseTheme.frame),
      crest: pickStr(rawAcc.crest, baseTheme.crest),
      divider: pickStr(rawAcc.divider, baseTheme.divider),
      cardMaxWidth: Number.isFinite(Number(rawAcc.cardMaxWidth)) ? Math.min(680, Math.max(380, Number(rawAcc.cardMaxWidth))) : 530,
      paddingY: Number.isFinite(Number(rawAcc.paddingY)) ? Math.min(72, Math.max(20, Number(rawAcc.paddingY))) : 42,
      buttonRadius: Number.isFinite(Number(rawAcc.buttonRadius)) ? Math.min(30, Math.max(0, Number(rawAcc.buttonRadius))) : 10,
      kicker: pickStr(rawAcc.kicker, baseTheme.kicker),
      titleText: typeof rawAcc.titleText === 'string' ? rawAcc.titleText.trim() : '',
      metaText: typeof rawAcc.metaText === 'string' ? rawAcc.metaText.trim() : '',
      introText: pickStr(rawAcc.introText, ''),
      partyLabel: typeof rawAcc.partyLabel === 'string' ? rawAcc.partyLabel.trim() : '',
      partyHelp: typeof rawAcc.partyHelp === 'string' ? rawAcc.partyHelp.trim() : '',
      acceptLabel: pickStr(rawAcc.acceptLabel, 'Accept'),
      rejectLabel: pickStr(rawAcc.rejectLabel, 'Reject'),
      noteText: formatNoteWithPageCount(rawAcc.noteText, formalPageCount),
      showPalette: rawAcc.showPalette === true,
      hashtag: typeof rawAcc.hashtag === 'string' ? rawAcc.hashtag.trim() : '',
      cutouts: Array.isArray(rawAcc.cutouts) ? rawAcc.cutouts : [],
      textBoxes: Array.isArray(rawAcc.textBoxes) ? rawAcc.textBoxes : [],
      textBlocks: rawAcc.textBlocks && typeof rawAcc.textBlocks === 'object' ? rawAcc.textBlocks : {}
    },
    locked: {
      paper: pickHex(rawLock.paper, baseTheme.paper),
      ink: pickHex(rawLock.ink, baseTheme.ink),
      accent: pickHex(rawLock.accent, baseTheme.accent),
      acceptedBadgeColor: pickHex(rawLock.acceptedBadgeColor, '#1f5442'),
      declinedBadgeColor: pickHex(rawLock.declinedBadgeColor, '#803342'),
      downloadButtonColor: pickHex(rawLock.downloadButtonColor, pickHex(rawLock.acceptedBadgeColor, '#1f5442')),
      titleFont: pickFont(rawLock.titleFont, baseTheme.titleFont),
      bodyFont: pickFont(rawLock.bodyFont, baseTheme.bodyFont),
      frame: pickStr(rawLock.frame, baseTheme.frame),
      crest: pickStr(rawLock.crest, baseTheme.crest),
      divider: pickStr(rawLock.divider, baseTheme.divider),
      cardMaxWidth: Number.isFinite(Number(rawLock.cardMaxWidth)) ? Math.min(680, Math.max(380, Number(rawLock.cardMaxWidth))) : 530,
      paddingY: Number.isFinite(Number(rawLock.paddingY)) ? Math.min(72, Math.max(20, Number(rawLock.paddingY))) : 42,
      buttonRadius: Number.isFinite(Number(rawLock.buttonRadius)) ? Math.min(30, Math.max(0, Number(rawLock.buttonRadius))) : 10,
      kicker: pickStr(rawLock.kicker, baseTheme.kicker),
      titleText: typeof rawLock.titleText === 'string' ? rawLock.titleText.trim() : '',
      metaText: typeof rawLock.metaText === 'string' ? rawLock.metaText.trim() : '',
      ribbonText: pickStr(rawLock.ribbonText, 'RSVP Already Confirmed'),
      headingText: pickStr(rawLock.headingText, 'Your RSVP Has Already Been Confirmed'),
      statusLabel: pickStr(rawLock.statusLabel, 'Accepted'),
      acceptedDetailText: pickStr(rawLock.acceptedDetailText, 'Joyfully Accepts'),
      ledgerStatusLabel: pickStr(rawLock.ledgerStatusLabel, 'Response Status'),
      ledgerGuestsLabel: pickStr(rawLock.ledgerGuestsLabel, 'Confirmed Guest(s)'),
      ledgerDeclinedLabel: pickStr(rawLock.ledgerDeclinedLabel, 'Not Attending'),
      ledgerTimeLabel: pickStr(rawLock.ledgerTimeLabel, 'Recorded On'),
      downloadLabel: pickStr(rawLock.downloadLabel, 'Download Formal Invitation & Venue QR (PDF)'),
      footnoteText: pickStr(rawLock.footnoteText, 'Your response has already been confirmed and locked. Should you need any adjustment, kindly reach out to Bill & Lara directly.'),
      showPalette: rawLock.showPalette === true,
      hashtag: typeof rawLock.hashtag === 'string' ? rawLock.hashtag.trim() : '',
      cutouts: Array.isArray(rawLock.cutouts) ? rawLock.cutouts : [],
      textBoxes: Array.isArray(rawLock.textBoxes) ? rawLock.textBoxes : [],
      textBlocks: rawLock.textBlocks && typeof rawLock.textBlocks === 'object' ? rawLock.textBlocks : {}
    },
    declined: {
      paper: pickHex(rawDec.paper, pickHex(rawLock.paper, baseTheme.paper)),
      ink: pickHex(rawDec.ink, pickHex(rawLock.ink, baseTheme.ink)),
      accent: pickHex(rawDec.accent, pickHex(rawLock.accent, baseTheme.accent)),
      declinedBadgeColor: pickHex(rawDec.declinedBadgeColor, pickHex(rawLock.declinedBadgeColor, '#803342')),
      titleFont: pickFont(rawDec.titleFont, pickFont(rawLock.titleFont, baseTheme.titleFont)),
      bodyFont: pickFont(rawDec.bodyFont, pickFont(rawLock.bodyFont, baseTheme.bodyFont)),
      frame: pickStr(rawDec.frame, pickStr(rawLock.frame, baseTheme.frame)),
      crest: pickStr(rawDec.crest, pickStr(rawLock.crest, baseTheme.crest)),
      divider: pickStr(rawDec.divider, pickStr(rawLock.divider, baseTheme.divider)),
      cardMaxWidth: Number.isFinite(Number(rawDec.cardMaxWidth)) ? Math.min(680, Math.max(380, Number(rawDec.cardMaxWidth))) : 530,
      paddingY: Number.isFinite(Number(rawDec.paddingY)) ? Math.min(72, Math.max(20, Number(rawDec.paddingY))) : 42,
      buttonRadius: Number.isFinite(Number(rawDec.buttonRadius)) ? Math.min(30, Math.max(0, Number(rawDec.buttonRadius))) : 10,
      kicker: pickStr(rawDec.kicker, pickStr(rawLock.kicker, baseTheme.kicker)),
      titleText: typeof rawDec.titleText === 'string' ? rawDec.titleText.trim() : '',
      metaText: typeof rawDec.metaText === 'string' ? rawDec.metaText.trim() : '',
      ribbonText: pickStr(rawDec.ribbonText, 'RSVP Recorded'),
      headingText: pickStr(rawDec.headingText, 'Thank You for Letting Us Know'),
      statusLabel: pickStr(rawDec.statusLabel, 'Regretfully Declined'),
      messageText: typeof rawDec.messageText === 'string' && rawDec.messageText.trim()
        ? rawDec.messageText.trim()
        : 'We will miss celebrating with you, and we are so grateful you took a moment to send your warm wishes.',
      ledgerStatusLabel: pickStr(rawDec.ledgerStatusLabel, 'Status'),
      ledgerGuestsLabel: pickStr(rawDec.ledgerGuestsLabel, 'Invited Party'),
      declinedPartySuffix: typeof rawDec.declinedPartySuffix === 'string' ? rawDec.declinedPartySuffix.trim() : 'Unable to attend',
      ledgerTimeLabel: pickStr(rawDec.ledgerTimeLabel, 'Recorded On'),
      footnoteText: pickStr(rawDec.footnoteText, 'Your response has been recorded and locked. Should your plans change, kindly reach out to Bill & Lara directly.'),
      showPalette: rawDec.showPalette === true,
      hashtag: typeof rawDec.hashtag === 'string' ? rawDec.hashtag.trim() : '',
      cutouts: Array.isArray(rawDec.cutouts) ? rawDec.cutouts : (Array.isArray(rawLock.cutouts) ? rawLock.cutouts : []),
      textBoxes: Array.isArray(rawDec.textBoxes) ? rawDec.textBoxes : [],
      textBlocks: rawDec.textBlocks && typeof rawDec.textBlocks === 'object' ? rawDec.textBlocks : {}
    }
  };
}

let { acceptance: acceptanceCfg, locked: lockedCfg, declined: declinedCfg } = buildSectionConfigs(rawRsvpPage);
let currentMode = savedRsvp === 'No' ? 'declined' : savedRsvp === 'Yes' ? 'locked' : 'acceptance';

function isDarkHex(hex) {
  const [r, g, b] = hex.slice(1).match(/../g).map(v => parseInt(v, 16) / 255);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b < 0.35;
}

function renderCornerSvg(frame, accent, ink = '#1c2d37', rawW = 530, rawH = 740) {
  if (frame === 'none') return '';
  const w = Math.max(240, Math.round(Number(rawW) || 530));
  const h = Math.max(240, Math.round(Number(rawH) || 740));
  if (frame === 'filigree') {
    const corner = (cx, cy, sx, sy) => `<g transform="translate(${cx},${cy}) scale(${sx},${sy})"><path d="M0 28C0 11 11 0 28 0M6 34C6 16 16 6 34 6" fill="none" stroke="${accent}" stroke-width="1.35"/><path d="M12 23C6 19 8 10 16 11C21 12 20 20 15 20" fill="none" stroke="${accent}" stroke-width="1"/><circle cx="4.5" cy="4.5" r="2.2" fill="${accent}"/></g>`;
    return `<svg class="full-page1-frame" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none"><rect x="10" y="10" width="${w - 20}" height="${h - 20}" fill="none" stroke="${accent}" stroke-width="2"/><rect x="15" y="15" width="${w - 30}" height="${h - 30}" fill="none" stroke="${accent}" stroke-width="0.8"/><path d="M36 21H${w - 36}A15 15 0 0 0 ${w - 21} 36V${h - 36}A15 15 0 0 0 ${w - 36} ${h - 21}H36A15 15 0 0 0 21 ${h - 36}V36A15 15 0 0 0 36 21Z" fill="none" stroke="${accent}" stroke-width="1.2"/>${corner(18, 18, 1, 1)}${corner(w - 18, 18, -1, 1)}${corner(18, h - 18, 1, -1)}${corner(w - 18, h - 18, -1, -1)}</svg>`;
  }
  if (frame === 'botanical') {
    const vine = (cx, cy, sx, sy) => `<g transform="translate(${cx},${cy}) scale(${sx},${sy})"><path d="M0 38C2 17 17 2 38 0" fill="none" stroke="${accent}" stroke-width="1.4"/><path d="M5 27C-1 20 2 12 10 13C9 20 7 24 5 27ZM14 16C11 7 18 1 24 5C21 12 18 15 14 16ZM26 7C27 -1 35 -2 38 3C33 7 29 8 26 7Z" fill="${accent}" opacity=".82"/><circle cx="9" cy="9" r="2" fill="${accent}"/></g>`;
    return `<svg class="full-page1-frame" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none"><rect x="10" y="10" width="${w - 20}" height="${h - 20}" rx="12" fill="none" stroke="${accent}" stroke-width="1.8"/><rect x="17" y="17" width="${w - 34}" height="${h - 34}" rx="8" fill="none" stroke="${accent}" stroke-width="0.9"/><rect x="22" y="22" width="${w - 44}" height="${h - 44}" rx="6" fill="none" stroke="${accent}" stroke-width="0.7" stroke-dasharray="3 4"/>${vine(14, 14, 1, 1)}${vine(w - 14, 14, -1, 1)}${vine(14, h - 14, 1, -1)}${vine(w - 14, h - 14, -1, -1)}</svg>`;
  }
  if (frame === 'art-deco') {
    const fan = (cx, cy, sx, sy) => `<g transform="translate(${cx},${cy}) scale(${sx},${sy})"><path d="M0 0H36V10H10V36H0Z" fill="none" stroke="${accent}" stroke-width="1.5"/><path d="M0 0L27 11M0 0L20 20M0 0L11 27" stroke="${accent}" stroke-width="0.95"/></g>`;
    return `<svg class="full-page1-frame" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none"><rect x="10" y="10" width="${w - 20}" height="${h - 20}" fill="none" stroke="${accent}" stroke-width="2"/><rect x="18" y="18" width="${w - 36}" height="${h - 36}" fill="none" stroke="${accent}" stroke-width="1"/>${fan(10, 10, 1, 1)}${fan(w - 10, 10, -1, 1)}${fan(10, h - 10, 1, -1)}${fan(w - 10, h - 10, -1, -1)}</svg>`;
  }
  if (frame === 'scalloped') {
    return `<svg class="full-page1-frame" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none"><rect x="10" y="10" width="${w - 20}" height="${h - 20}" rx="16" fill="none" stroke="${accent}" stroke-width="1.8"/><rect x="19" y="19" width="${w - 38}" height="${h - 38}" rx="12" fill="none" stroke="${accent}" stroke-width="1" stroke-dasharray="8 5"/></svg>`;
  }
  return `<svg class="full-page1-frame" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none"><rect x="10" y="10" width="${w - 20}" height="${h - 20}" fill="none" stroke="${accent}" stroke-width="1.6"/><rect x="18" y="18" width="${w - 36}" height="${h - 36}" fill="none" stroke="${ink}" stroke-width="0.8" opacity=".35"/></svg>`;
}

function renderCrestSvg(crest, paper, ink, accent) {
  if (crest === 'none') return '';
  if (crest === 'starlight') {
    return `<svg class="crest" viewBox="0 0 80 80"><circle cx="40" cy="40" r="24" fill="none" stroke="${accent}" stroke-width="1.4" opacity=".8"/><circle cx="40" cy="40" r="18" fill="none" stroke="${accent}" stroke-width="1" stroke-dasharray="3 4"/><path d="M40 18L44 36L62 40L44 44L40 62L36 44L18 40L36 36Z" fill="${accent}"/><circle cx="10" cy="40" r="2.8" fill="${accent}"/><circle cx="70" cy="40" r="2.8" fill="${accent}"/></svg>`;
  }
  if (crest === 'wax-seal') {
    const lobes = Array.from({ length: 16 }, (_, i) => {
      const a1 = (i * Math.PI * 2) / 16;
      const a2 = ((i + 0.5) * Math.PI * 2) / 16;
      const a3 = ((i + 1) * Math.PI * 2) / 16;
      return `${i === 0 ? `M${(40 + Math.cos(a1) * 26).toFixed(1)} ${(40 + Math.sin(a1) * 26).toFixed(1)}` : ''}Q${(40 + Math.cos(a2) * 31).toFixed(1)} ${(40 + Math.sin(a2) * 31).toFixed(1)} ${(40 + Math.cos(a3) * 26).toFixed(1)} ${(40 + Math.sin(a3) * 26).toFixed(1)}`;
    }).join('') + 'Z';
    return `<svg class="crest" viewBox="0 0 80 80"><path d="${lobes}" fill="${accent}" opacity=".92"/><circle cx="40" cy="40" r="20" fill="none" stroke="${paper}" stroke-width="1.6"/><circle cx="40" cy="40" r="15" fill="none" stroke="${paper}" stroke-width=".9" stroke-dasharray="2 3"/><path d="M40 30L43 37L50 40L43 43L40 50L37 43L30 40L37 37Z" fill="${paper}"/></svg>`;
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
  if (crest === 'minimal') {
    return `<svg class="crest" viewBox="0 0 80 36"><circle cx="40" cy="18" r="10" fill="none" stroke="${accent}" stroke-width="1.6"/><circle cx="40" cy="18" r="4" fill="${accent}"/><line x1="6" y1="18" x2="26" y2="18" stroke="${accent}" stroke-width="1.2"/><line x1="54" y1="18" x2="74" y2="18" stroke="${accent}" stroke-width="1.2"/></svg>`;
  }
  // Default: blossom
  return `<svg class="crest" viewBox="0 0 80 80"><circle cx="40" cy="25" r="10" fill="${accent}" opacity=".84"/><circle cx="54.3" cy="35.4" r="10" fill="${accent}" opacity=".84"/><circle cx="48.8" cy="52.1" r="10" fill="${accent}" opacity=".84"/><circle cx="31.2" cy="52.1" r="10" fill="${accent}" opacity=".84"/><circle cx="25.7" cy="35.4" r="10" fill="${accent}" opacity=".84"/><circle cx="40" cy="40" r="7" fill="${paper}"/><circle cx="40" cy="40" r="3.5" fill="${ink}"/></svg>`;
}

function renderDividerSvg(divider, accent) {
  if (divider === 'none') return '';
  if (divider === 'stars') {
    return `<svg class="divider" viewBox="0 0 240 24"><line x1="12" y1="12" x2="88" y2="12" stroke="${accent}" stroke-width="1.2" opacity=".8"/><line x1="152" y1="12" x2="228" y2="12" stroke="${accent}" stroke-width="1.2" opacity=".8"/><path d="M120 4L122.2 9.8L128 12L122.2 14.2L120 20L117.8 14.2L112 12L117.8 9.8Z" fill="${accent}"/><circle cx="102" cy="12" r="2.2" fill="${accent}"/><circle cx="138" cy="12" r="2.2" fill="${accent}"/></svg>`;
  }
  if (divider === 'diamond' || divider === 'chevron') {
    return `<svg class="divider" viewBox="0 0 240 24"><line x1="12" y1="12" x2="100" y2="12" stroke="${accent}" stroke-width="1.4"/><line x1="140" y1="12" x2="228" y2="12" stroke="${accent}" stroke-width="1.4"/><path d="M120 5L129 12L120 19L111 12Z" fill="${accent}"/></svg>`;
  }
  if (divider === 'scroll') {
    return `<svg class="divider" viewBox="0 0 240 24"><path d="M10 12H92C102 3 114 3 120 12C126 21 138 21 148 12H230" fill="none" stroke="${accent}" stroke-width="1.5"/><circle cx="120" cy="12" r="3" fill="${accent}"/></svg>`;
  }
  if (divider === 'hairline') {
    return `<svg class="divider" viewBox="0 0 240 24"><line x1="20" y1="10" x2="220" y2="10" stroke="${accent}" stroke-width="1.6"/><line x1="40" y1="14" x2="200" y2="14" stroke="${accent}" stroke-width=".8" opacity=".7"/></svg>`;
  }
  return `<svg class="divider" viewBox="0 0 240 24"><path d="M10 12Q65 5 120 12Q175 19 230 12" fill="none" stroke="${accent}" stroke-width="1.4"/><path d="M94 10C102 1 112 3 110 12ZM146 14C138 23 128 21 130 12Z" fill="${accent}" opacity=".85"/><circle cx="120" cy="12" r="3.2" fill="${accent}"/></svg>`;
}

const rootStyle = document.documentElement.style;
const paletteStrip = document.querySelector('.palette-strip');
const hashtagEl = document.querySelector('.hashtag');
const cutoutsBehindEl = document.querySelector('#cutouts-behind');
const cutoutsAboveEl = document.querySelector('#cutouts-above');
const customTextboxesEl = document.querySelector('#custom-textboxes');

function resolveColorRole(colorSpec, cfg) {
  if (!colorSpec || colorSpec === 'ink') return cfg.ink;
  if (colorSpec === 'accent') return cfg.accent;
  if (colorSpec === 'paper') return cfg.paper;
  return HEX_RE.test(colorSpec) ? colorSpec : cfg.ink;
}

function applyBlockOverrides(cfg) {
  const map = {
    kicker: document.querySelector('#kicker'),
    title: document.querySelector('#heading'),
    meta: document.querySelector('#meta'),
    intro: currentMode === 'declined' ? document.querySelector('#confirmed-message') : document.querySelector('#message'),
    partyLabel: document.querySelector('#party-label'),
    partyHelp: document.querySelector('#party-help'),
    acceptBtn: document.querySelector('#btn-accept'),
    rejectBtn: document.querySelector('#btn-reject'),
    note: document.querySelector('#note'),
    ribbon: document.querySelector('#confirmed-ribbon'),
    heading: document.querySelector('#confirmed-title'),
    status: document.querySelector('#confirmed-status-pill'),
    ledgerStatus: document.querySelector('#ledger-status-label'),
    ledgerGuests: document.querySelector('#ledger-guests-label'),
    ledgerDeclined: document.querySelector('#ledger-declined-label'),
    ledgerTime: document.querySelector('#ledger-time-label'),
    downloadBtn: document.querySelector('#confirmed-download-btn'),
    footnote: document.querySelector('#confirmed-footnote'),
    hashtag: hashtagEl
  };
  const blocks = cfg.textBlocks || {};
  for (const [id, el] of Object.entries(map)) {
    if (!el) continue;
    const ov = blocks[id];
    el.style.fontFamily = '';
    el.style.fontStyle = '';
    el.style.fontWeight = '';
    el.style.fontSize = '';
    el.style.textAlign = '';
    el.style.color = '';
    el.style.textTransform = '';
    el.style.letterSpacing = '';
    el.style.transform = '';
    if (!ov || typeof ov !== 'object') continue;
    if (ov.hidden === true) el.hidden = true;
    if (SAFE_FONTS.has(ov.fontFamily)) el.style.fontFamily = `'${ov.fontFamily}', Georgia, serif`;
    if (typeof ov.fontStyle === 'string') {
      el.style.fontStyle = ov.fontStyle.includes('italic') ? 'italic' : 'normal';
      el.style.fontWeight = ov.fontStyle.includes('bold') ? '700' : '400';
    }
    if (Number.isFinite(Number(ov.fontSize))) el.style.fontSize = `${Math.min(72, Math.max(10, Number(ov.fontSize)))}px`;
    if (['left', 'center', 'right', 'justify'].includes(ov.align)) el.style.textAlign = ov.align;
    if (ov.color) el.style.color = resolveColorRole(ov.color, cfg);
    if (ov.uppercase !== undefined) el.style.textTransform = ov.uppercase ? 'uppercase' : 'none';
    if (Number.isFinite(Number(ov.letterSpacing))) el.style.letterSpacing = `${Number(ov.letterSpacing)}px`;
    const ox = Number(ov.offsetX) || 0;
    const oy = Number(ov.offsetY) || 0;
    if (ox || oy) el.style.transform = `translate(${ox}px, ${oy}px)`;
  }
}

function renderCustomOverlays(cfg) {
  if (cutoutsBehindEl) cutoutsBehindEl.innerHTML = '';
  if (cutoutsAboveEl) cutoutsAboveEl.innerHTML = '';
  if (customTextboxesEl) customTextboxesEl.innerHTML = '';

  const cutouts = Array.isArray(cfg.cutouts) ? cfg.cutouts : [];
  for (const c of cutouts) {
    if (!c || typeof c.dataUrl !== 'string' || !c.dataUrl.startsWith('data:image/png;base64,')) continue;
    const img = document.createElement('img');
    img.className = 'placed-cutout-img';
    img.src = c.dataUrl;
    img.alt = '';
    img.style.left = `${Math.min(100, Math.max(0, Number(c.x) || 50))}%`;
    img.style.top = `${Math.min(100, Math.max(0, Number(c.y) || 18))}%`;
    img.style.width = `${Math.min(95, Math.max(5, Number(c.width) || 28))}%`;
    img.style.opacity = String(Math.min(1, Math.max(0.1, Number(c.opacity ?? 1))));
    const rot = Number(c.rotation) || 0;
    const flip = c.flipX ? ' scaleX(-1)' : '';
    img.style.transform = `translate(-50%, -50%) rotate(${rot}deg)${flip}`;
    if (c.layer === 'behind-text' && cutoutsBehindEl) cutoutsBehindEl.append(img);
    else if (cutoutsAboveEl) cutoutsAboveEl.append(img);
  }

  const boxes = Array.isArray(cfg.textBoxes) ? cfg.textBoxes : [];
  for (const tb of boxes) {
    if (!tb || typeof tb.text !== 'string' || !tb.text.trim()) continue;
    const div = document.createElement('div');
    div.className = 'custom-textbox-node';
    div.textContent = tb.text;
    div.style.left = `${Math.min(100, Math.max(0, Number(tb.x) || 50))}%`;
    div.style.top = `${Math.min(100, Math.max(0, Number(tb.y) || 20))}%`;
    div.style.width = `${Math.min(96, Math.max(15, Number(tb.maxWidth) || 82))}%`;
    if (Number(tb.boxHeight) > 0) {
      div.style.minHeight = `${Math.min(900, Math.max(24, Number(tb.boxHeight)))}px`;
    }
    div.style.display = 'flex';
    div.style.flexDirection = 'column';
    div.style.justifyContent = tb.vAlign === 'middle' ? 'center' : tb.vAlign === 'bottom' ? 'flex-end' : 'flex-start';
    div.style.transform = 'translate(-50%, -50%)';
    div.style.fontFamily = `'${pickFont(tb.fontFamily, cfg.bodyFont)}', Georgia, serif`;
    div.style.fontStyle = String(tb.fontStyle || '').includes('italic') ? 'italic' : 'normal';
    div.style.fontWeight = String(tb.fontStyle || '').includes('bold') ? '700' : '400';
    div.style.fontSize = `${Math.min(72, Math.max(10, Number(tb.fontSize) || 16))}px`;
    div.style.textAlign = ['left', 'center', 'right', 'justify'].includes(tb.align) ? tb.align : 'center';
    div.style.color = resolveColorRole(tb.color, cfg);
    if (tb.uppercase) div.style.textTransform = 'uppercase';
    if (Number.isFinite(Number(tb.letterSpacing)) && Number(tb.letterSpacing) !== 0) {
      div.style.letterSpacing = `${Number(tb.letterSpacing)}px`;
    }
    if (customTextboxesEl) customTextboxesEl.append(div);
  }
}

let lastRenderedFrameCfg = null;

function syncFrameGeometry() {
  if (!lastRenderedFrameCfg) return;
  const cardEl = document.querySelector('#stationery-card');
  const frameSlot = document.querySelector('#frame-corners');
  if (!cardEl || !frameSlot) return;
  const rect = cardEl.getBoundingClientRect();
  frameSlot.innerHTML = renderCornerSvg(
    lastRenderedFrameCfg.frame,
    lastRenderedFrameCfg.accent,
    lastRenderedFrameCfg.ink,
    rect.width || lastRenderedFrameCfg.cardMaxWidth || 530,
    rect.height || 740
  );
}

function applyVisualTheme(cfg) {
  const dark = isDarkHex(cfg.paper);
  rootStyle.setProperty('--paper', cfg.paper);
  rootStyle.setProperty('--ink', cfg.ink);
  rootStyle.setProperty('--accent', cfg.accent);
  rootStyle.setProperty('--page-bg', dark ? '#0f1624' : '#f4eee0');
  rootStyle.setProperty('--surface', dark ? 'rgba(255,255,255,.06)' : 'rgba(255,255,255,.84)');
  rootStyle.setProperty('--row-bg', dark ? 'rgba(255,255,255,.05)' : '#fffdf8');
  rootStyle.setProperty('--row-checked', dark ? 'rgba(255,255,255,.14)' : `color-mix(in srgb, ${cfg.accent} 14%, transparent)`);
  rootStyle.setProperty('--muted', dark ? 'rgba(255,248,236,.72)' : '#486573');
  rootStyle.setProperty('--title-font', `'${cfg.titleFont}', Georgia, serif`);
  rootStyle.setProperty('--body-font', `'${cfg.bodyFont}', Georgia, serif`);
  rootStyle.setProperty('--title-size', cfg.titleFont === 'Great Vibes' ? 'clamp(2.9rem,9vw,3.9rem)' : 'clamp(2.1rem,7vw,2.85rem)');
  rootStyle.setProperty('--accept', cfg.acceptColor || cfg.acceptedBadgeColor || '#1f5442');
  rootStyle.setProperty('--reject', cfg.rejectColor || cfg.declinedBadgeColor || '#803342');
  rootStyle.setProperty('--download-bg', cfg.downloadButtonColor || cfg.acceptedBadgeColor || '#1f5442');
  rootStyle.setProperty('--card-max-w', `${cfg.cardMaxWidth || 530}px`);
  rootStyle.setProperty('--pad-y', `${cfg.paddingY || 42}px`);
  rootStyle.setProperty('--btn-radius', `${cfg.buttonRadius ?? 10}px`);

  document.querySelector('#stationery-card').dataset.frame = cfg.frame;
  lastRenderedFrameCfg = cfg;
  syncFrameGeometry();
  document.querySelector('#crest-slot').innerHTML = renderCrestSvg(cfg.crest, cfg.paper, cfg.ink, cfg.accent);
  document.querySelector('#divider-slot').innerHTML = renderDividerSvg(cfg.divider, cfg.accent);
  document.querySelector('#kicker').textContent = cfg.kicker;
  const headingNode = document.querySelector('#heading');
  if (headingNode) {
    const resolvedTitle = cfg.titleText || titleParam;
    headingNode.textContent = resolvedTitle;
    document.title = `${resolvedTitle.replace(/\s*\n\s*/g, ' ')} — Wedding RSVP`;
  }
  const metaNode = document.querySelector('#meta');
  if (metaNode) {
    const resolvedMeta = cfg.metaText || metaParam;
    if (resolvedMeta) {
      metaNode.textContent = resolvedMeta;
      metaNode.hidden = false;
    }
  }
  if (paletteStrip) paletteStrip.hidden = !cfg.showPalette;
  if (hashtagEl) {
    hashtagEl.textContent = cfg.hashtag;
    hashtagEl.hidden = !cfg.hashtag;
  }
  applyBlockOverrides(cfg);
  renderCustomOverlays(cfg);
}

applyVisualTheme(currentMode === 'declined' ? declinedCfg : currentMode === 'locked' ? lockedCfg : acceptanceCfg);

const card = document.querySelector('#stationery-card');
if (card && typeof ResizeObserver !== 'undefined') {
  new ResizeObserver(() => syncFrameGeometry()).observe(card);
}
window.addEventListener('resize', syncFrameGeometry);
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
const confirmedMessage = document.querySelector('#confirmed-message');
const confirmedStatusRow = document.querySelector('#confirmed-status-row');
const confirmedGuestsRow = document.querySelector('#confirmed-guests-row');
const ledgerStatusLabelEl = document.querySelector('#ledger-status-label');
const ledgerGuestsLabelEl = document.querySelector('#ledger-guests-label');
const ledgerDeclinedLabelEl = document.querySelector('#ledger-declined-label');
const ledgerTimeLabelEl = document.querySelector('#ledger-time-label');
const confirmedStatusText = document.querySelector('#confirmed-status-text');
const confirmedGuestsList = document.querySelector('#confirmed-guests-list');
const confirmedDeclinedRow = document.querySelector('#confirmed-declined-row');
const confirmedDeclinedList = document.querySelector('#confirmed-declined-list');
const confirmedTimeRow = document.querySelector('#confirmed-time-row');
const confirmedTimeText = document.querySelector('#confirmed-time-text');
const confirmedDownloadBtn = document.querySelector('#confirmed-download-btn');
const confirmedFootnote = document.querySelector('#confirmed-footnote');

const API_ROOT = 'https://zsxwuklwvmtihxfzyfjr.supabase.co/functions/v1/wedding-rsvp/';
const API_BASE = API_ROOT + 'i/';

function timeoutSignal(ms) {
  try {
    if (typeof AbortSignal !== 'undefined' && typeof AbortSignal.timeout === 'function') {
      return AbortSignal.timeout(ms);
    }
    if (typeof AbortController !== 'undefined') {
      const ctrl = new AbortController();
      setTimeout(() => ctrl.abort(), ms);
      return ctrl.signal;
    }
  } catch {}
  return undefined;
}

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
  const activeCfg = accepted ? lockedCfg : declinedCfg;
  currentMode = accepted ? 'locked' : 'declined';
  applyVisualTheme(activeCfg);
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

  const declinedStatus = declinedCfg.statusLabel || 'Regretfully Declined';
  const acceptedStatus = lockedCfg.statusLabel || 'Accepted';
  const acceptedDetail = lockedCfg.acceptedDetailText || 'Joyfully Accepts';
  confirmedRibbon.textContent = activeCfg.ribbonText;
  confirmedTitle.textContent = activeCfg.headingText;

  confirmedStatusPill.className = `confirmed-status-pill ${accepted ? 'accepted' : 'declined'}`;
  confirmedStatusPill.textContent = accepted
    ? `✓ ${acceptedStatus} · ${confirmedNames.length} of ${Math.max(1, guestNames.length)} Attending`
    : `✕ ${declinedStatus}`;

  if (confirmedMessage) {
    if (!accepted && declinedCfg.messageText) {
      confirmedMessage.textContent = declinedCfg.messageText;
      confirmedMessage.hidden = Boolean(declinedCfg.textBlocks?.intro?.hidden);
    } else {
      confirmedMessage.hidden = true;
    }
  }

  if (ledgerStatusLabelEl) ledgerStatusLabelEl.textContent = activeCfg.ledgerStatusLabel || (accepted ? 'Response Status' : 'Status');
  if (ledgerGuestsLabelEl) ledgerGuestsLabelEl.textContent = activeCfg.ledgerGuestsLabel || (accepted ? 'Confirmed Guest(s)' : 'Invited Party');
  if (ledgerDeclinedLabelEl) ledgerDeclinedLabelEl.textContent = lockedCfg.ledgerDeclinedLabel || 'Not Attending';
  if (ledgerTimeLabelEl) ledgerTimeLabelEl.textContent = activeCfg.ledgerTimeLabel || 'Recorded On';
  if (confirmedStatusRow) confirmedStatusRow.hidden = Boolean(activeCfg.textBlocks?.ledgerStatus?.hidden);
  if (confirmedGuestsRow) confirmedGuestsRow.hidden = Boolean(activeCfg.textBlocks?.ledgerGuests?.hidden);

  confirmedStatusText.textContent = accepted
    ? `${acceptedDetail} (${confirmedNames.length} guest${confirmedNames.length === 1 ? '' : 's'} attending)`
    : declinedStatus;

  confirmedGuestsList.innerHTML = '';
  if (accepted) {
    confirmedNames.forEach(name => {
      const chip = document.createElement('span');
      chip.className = 'confirmed-guest-chip';
      chip.textContent = `✓ ${name}`;
      confirmedGuestsList.append(chip);
    });
  } else {
    const suffix = declinedCfg.declinedPartySuffix;
    const chip = document.createElement('span');
    chip.className = 'confirmed-guest-chip muted';
    chip.textContent = guestNames.length > 0
      ? `${guestNames.join(' & ')}${suffix ? ` — ${suffix}` : ''}`
      : (suffix || 'Unable to attend');
    confirmedGuestsList.append(chip);
  }

  if (accepted && notAttending.length > 0 && !lockedCfg.textBlocks?.ledgerDeclined?.hidden) {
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
  if (formattedTime && !activeCfg.textBlocks?.ledgerTime?.hidden) {
    confirmedTimeRow.hidden = false;
    confirmedTimeText.textContent = formattedTime;
  } else {
    confirmedTimeRow.hidden = true;
  }

  if (blobUrl) cachedPdfUrl = blobUrl;
  confirmedDownloadBtn.hidden = !accepted || Boolean(lockedCfg.textBlocks?.downloadBtn?.hidden);
  confirmedDownloadBtn.textContent = lockedCfg.downloadLabel;
  confirmedFootnote.textContent = activeCfg.footnoteText;
  applyBlockOverrides(activeCfg);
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
      signal: timeoutSignal(30000)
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
    confirmedDownloadBtn.textContent = lockedCfg.downloadLabel;
  }
});

if (/^[A-Za-z0-9_-]{43}$/.test(token) && /^\d{13}\.[a-f0-9]{64}$/.test(proof)) {
  try { history.replaceState(null, '', location.pathname); } catch {}
  const initialCfg = currentMode === 'declined' ? declinedCfg : currentMode === 'locked' ? lockedCfg : acceptanceCfg;
  applyVisualTheme(initialCfg);

  // Hydrate full custom design (including placed PNG cutouts, custom textboxes & block overrides)
  // Always bypass browser HTTP cache so every UI Save Changes appears immediately on load or refresh!
  fetch(`${API_BASE}${token}/design?proof=${encodeURIComponent(proof)}&_t=${Date.now()}`, {
    method: 'GET',
    cache: 'no-store',
    referrerPolicy: 'no-referrer',
    credentials: 'omit',
    redirect: 'error',
    signal: timeoutSignal(15000)
  })
    .then(r => (r.ok ? r.json() : null))
    .then(data => {
      if (!data) return;
      if (Number.isInteger(data.formalPageCount) && data.formalPageCount > 0) formalPageCount = data.formalPageCount;
      if (typeof data.title === 'string' && data.title.trim()) titleParam = data.title.trim();
      if (typeof data.meta === 'string' && data.meta.trim()) metaParam = data.meta.trim();
      if (data.rsvp === 'Yes' || data.rsvp === 'No' || data.rsvp === 'Pending') {
        savedRsvp = data.rsvp;
        currentMode = savedRsvp === 'No' ? 'declined' : savedRsvp === 'Yes' ? 'locked' : 'acceptance';
      }
      if (typeof data.responseAt === 'string') savedResponseAt = data.responseAt;
      const latestAttending = Array.isArray(data.attendingNames) ? data.attendingNames.map(String) : savedAttending;
      if (data.rsvpPage && typeof data.rsvpPage === 'object') {
        const next = buildSectionConfigs(data.rsvpPage);
        acceptanceCfg = next.acceptance;
        lockedCfg = next.locked;
        declinedCfg = next.declined;
      }
      if (currentMode === 'acceptance') {
        applyAcceptanceCopy();
        applyVisualTheme(acceptanceCfg);
      } else {
        showConfirmedState({
          rsvp: currentMode === 'locked' ? 'Yes' : 'No',
          attending: latestAttending,
          responseAt: savedResponseAt,
          fresh: false
        });
      }
    })
    .catch(() => {});

  function applyAcceptanceCopy() {
    btnAccept.textContent = acceptanceCfg.acceptLabel;
    btnReject.textContent = acceptanceCfg.rejectLabel;
    note.textContent = acceptanceCfg.noteText;
    const isMulti = guestNames.length > 1;
    const customPartyLbl = acceptanceCfg.partyLabel;
    partyLabel.textContent = customPartyLbl
      ? (isMulti ? `${customPartyLbl} (${guestNames.length} invited)` : customPartyLbl)
      : (isMulti ? `Select who will attend (${guestNames.length} invited)` : 'Invited Guest');
    partyHelp.textContent = acceptanceCfg.partyHelp || (isMulti
      ? 'Check 1 or both names above before tapping Accept. Tap Reject if neither guest can attend.'
      : 'Tap Accept to confirm your attendance and unlock your formal invitation with venue directions.');
    if (choiceHint === 'Yes') {
      message.textContent = acceptanceCfg.introText || (isMulti
        ? 'Confirm which guest(s) will attend below, then tap Accept.'
        : 'Tap Accept below to confirm and download your formal invitation.');
      btnAccept.classList.add('suggested');
    } else if (choiceHint === 'No') {
      message.textContent = acceptanceCfg.introText || 'Tap Reject below to confirm that you cannot attend.';
      btnReject.classList.add('suggested');
    } else {
      message.textContent = acceptanceCfg.introText || (isMulti
        ? 'Select who will attend from your party, then tap Accept or Reject.'
        : 'Please confirm your attendance below.');
    }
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
    applyAcceptanceCopy();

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
    applyBlockOverrides(acceptanceCfg);
  }
} else {
  // Opened directly (no guest token) — still fetch the latest public UI design live from Supabase
  // so every UI Save Changes immediately updates the landing page too!
  fetch(`${API_ROOT}latest-design?_t=${Date.now()}`, {
    method: 'GET',
    cache: 'no-store',
    referrerPolicy: 'no-referrer',
    credentials: 'omit',
    redirect: 'error',
    signal: timeoutSignal(12000)
  })
    .then(r => (r.ok ? r.json() : null))
    .then(data => {
      if (!data) return;
      if (Number.isInteger(data.formalPageCount) && data.formalPageCount > 0) formalPageCount = data.formalPageCount;
      if (typeof data.title === 'string' && data.title.trim()) titleParam = data.title.trim();
      if (typeof data.meta === 'string' && data.meta.trim()) metaParam = data.meta.trim();
      if (data.rsvpPage && typeof data.rsvpPage === 'object') {
        const next = buildSectionConfigs(data.rsvpPage);
        acceptanceCfg = next.acceptance;
        lockedCfg = next.locked;
        declinedCfg = next.declined;
      }
      applyVisualTheme(acceptanceCfg);
    })
    .catch(() => {});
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
      signal: timeoutSignal(30000)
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
    btnAccept.textContent = acceptanceCfg.acceptLabel;
    btnReject.textContent = acceptanceCfg.rejectLabel;
    inputs.forEach(el => { el.disabled = false; });
  }
});
