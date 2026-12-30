// ── Brain-version what's-new line (T-0101.8.4, TR-3) ──────────────────────
//
// Shown for 14 days from upgraded_at, which the Worker only reports on an
// install that was upgraded to 4.0: "new in 4.0" means nothing to someone who
// started there. Shown to every reader — owners and teammates alike (Q8). Dismissing it is
// permanent for that browser; nothing else nags about it again.
//
// There is no static container for this in index.html (5.3: this lane's
// only index.html regions are the Memories foot, the menu groups and the
// two new sheets), so the line builds and inserts its own element, once,
// directly above the board tiles.

const WHATS_NEW_DISMISS_KEY = 'sb-whats-new-4';
const WHATS_NEW_WINDOW_MS = 14 * 24 * 60 * 60 * 1000;

function whatsNewMajor(version) {
  const m = String(version || '').match(/^(\d+)\./);
  return m ? Number(m[1]) : null;
}

function whatsNewIsDismissed() {
  try {
    return localStorage.getItem(WHATS_NEW_DISMISS_KEY) === '1';
  } catch {
    return false;
  }
}

function dismissWhatsNew() {
  try {
    localStorage.setItem(WHATS_NEW_DISMISS_KEY, '1');
  } catch {}
  const el = document.getElementById('whats-new-line');
  if (el) el.hidden = true;
}

function hideWhatsNewLine() {
  const el = document.getElementById('whats-new-line');
  if (el) el.hidden = true;
}

function ensureWhatsNewLine() {
  let el = document.getElementById('whats-new-line');
  if (el) return el;
  el = document.createElement('div');
  el.id = 'whats-new-line';
  el.className = 'whats-new-line';
  if (typeof el.setAttribute === 'function') el.setAttribute('role', 'status');
  const tiles = document.getElementById('board-tiles');
  if (tiles && tiles.parentNode) tiles.parentNode.insertBefore(el, tiles);
  else if (document.body) document.body.appendChild(el);
  return el;
}

/**
 * @param {{version?: string, upgraded_at?: number}|null|undefined} health
 *   the /health body renderRailNote already fetched, passed through rather
 *   than fetched a second time.
 */
async function renderWhatsNewLine(health) {
  const major = whatsNewMajor(health && health.version);
  const upgradedAt = health && health.upgraded_at;
  if (major == null || major < 4 || typeof upgradedAt !== 'number' || whatsNewIsDismissed()) {
    hideWhatsNewLine();
    return;
  }

  if (Date.now() >= upgradedAt + WHATS_NEW_WINDOW_MS) {
    hideWhatsNewLine();
    return;
  }

  // Best-effort: readTeamConfig() is the same coalesced GET /config the
  // settings panel uses. A failed read still shows the line, with the
  // shipped default rather than blocking on it.
  let retentionDays = 14;
  try {
    const data = await readTeamConfig();
    if (typeof data?.config?.TRASH_RETENTION_DAYS === 'number') retentionDays = data.config.TRASH_RETENTION_DAYS;
  } catch {}

  const el = ensureWhatsNewLine();
  el.innerHTML = `
    <span class="whats-new-text">${escHtml(tPlural('whatsNew.line', retentionDays))}</span>
    <button type="button" class="whats-new-see" onclick="openTrashSheet()">${escHtml(t('whatsNew.seeTrash'))}</button>
    <button type="button" class="whats-new-dismiss" onclick="dismissWhatsNew()" aria-label="${escAttr(t('whatsNew.dismissLabel'))}" title="${escAttr(t('whatsNew.dismiss'))}"><i class="ti ti-x"></i></button>`;
  el.hidden = false;
}
