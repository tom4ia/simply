// Hosted mode: this same dashboard served from heysimply.ai/panel/ instead of
// the user's own Worker. scripts/build-panel.mjs marks the page with
// data-hosted; without that mark nothing in this file runs.
//
// The browser still talks straight to the user's Worker. The page's origin just
// stops being the address, so it has to come from somewhere else: the installer
// passes it in the URL fragment (never sent to a server), or the user types it.
//
// Whoever controls the address receives the password, so:
//   - only https://(simply|mempal).<label>.workers.dev is ever accepted;
//   - a saved password is only used with the address it was saved with;
//   - a link carrying another address shows it and asks for the password.

/** Same rule as installer/src/web/panel.ts; test/ui/hosted-panel.test.ts compares them. */
const HOSTED_ADDRESS = /^https:\/\/(?:simply|mempal)\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.workers\.dev$/

/** The address the login is for; '' while it has to be typed. */
let hostedAddress = ''
/** True when a link brought an address other than the remembered one. */
let hostedChanged = false

function isHostedPanel() {
  const root = document.documentElement
  return !!root && typeof root.getAttribute === 'function' && root.getAttribute('data-hosted') === 'true'
}

function isHostedAddress(value) {
  return typeof value === 'string' && HOSTED_ADDRESS.test(value)
}

/** What a person types or pastes: no scheme, a slash at the end or the connection link are all fine. */
function parseTypedAddress(text) {
  let value = String(text || '').trim().toLowerCase()
  if (value && !value.includes('://')) value = `https://${value}`
  value = value.replace(/\/+$/, '').replace(/\/mcp$/, '')
  return isHostedAddress(value) ? value : ''
}

const hostOf = (address) => address.replace('https://', '')

/** Reads `#address=` and takes it out of the address bar. null when there is none, '' when it is not valid. */
function takeLinkAddress() {
  const match = String(window.location.hash || '').match(/^#address=(.*)$/)
  if (!match) return null
  history.replaceState(null, '', window.location.pathname + window.location.search)
  let value = ''
  try { value = decodeURIComponent(match[1]) } catch {}
  return isHostedAddress(value) ? value : ''
}

function rememberedAddress() {
  const saved = localStorage.getItem('sb_url')
  return isHostedAddress(saved) ? saved : ''
}

/** Boot, in place of the origin-based start in app.js. */
function startHosted() {
  const link = takeLinkAddress()
  const remembered = rememberedAddress()
  // A password with no valid address beside it belongs to nothing.
  if (!remembered) localStorage.removeItem('sb_token')

  if (link && remembered && link !== remembered) {
    // Not remembered until its password is typed, so a reload drops it.
    hostedChanged = true
    renderHostedLogin(link)
    return
  }
  if (link && !remembered) localStorage.setItem('sb_url', link)
  if (resumeHosted()) return
  renderHostedLogin()
  if (link === '') document.getElementById('auth-error').textContent = t('auth.hostedBadLink')
}

/** Opens the dashboard with the remembered address and the password saved with it. */
function resumeHosted() {
  const address = rememberedAddress()
  const password = localStorage.getItem('sb_token')
  if (!address || !password) return false
  WORKER_URL = address
  AUTH_TOKEN = password
  showApp()
  return true
}

/** The hosted login: one password field, plus the address field while no address is known. */
function renderHostedLogin(address = rememberedAddress()) {
  hostedAddress = address
  const el = (id) => document.getElementById(id)
  el('auth-subtitle').hidden = true
  el('auth-invite-toggle').hidden = true
  el('auth-invite-help').hidden = true

  const note = el('auth-hosted-note')
  note.hidden = false
  note.textContent = hostedChanged
    ? t('auth.hostedChanged', { host: hostOf(address) })
    : address
      ? t('auth.hostedAddress', { host: hostOf(address) })
      : `${t('auth.hostedAsk')} ${t('auth.hostedWhere')}`

  const url = el('auth-url')
  // Not type=url: the browser would refuse an address typed without https://.
  url.type = 'text'
  url.inputMode = 'url'
  url.hidden = !!address
  url.value = ''
  url.placeholder = t('auth.hostedPlaceholder')
  url.setAttribute('aria-label', t('auth.hostedPlaceholder'))

  el('auth-token').value = ''
  el('auth-error').textContent = ''
  const button = el('auth-connect')
  button.disabled = false
  button.textContent = t('auth.connect')

  const other = el('auth-hosted-other')
  const remembered = rememberedAddress()
  other.hidden = address ? false : !remembered
  other.textContent = address && !hostedChanged ? t('auth.hostedOther') : t('auth.hostedKeep', { host: hostOf(remembered) })
}

/** The link under the login: to another address, or back to the remembered one. */
function switchHostedAddress() {
  const leaving = hostedAddress && !hostedChanged
  hostedChanged = false
  if (leaving) renderHostedLogin('')
  else if (!resumeHosted()) renderHostedLogin()
}

/** The address connect() may send the password to, or ''. */
function hostedConnectAddress() {
  return hostedAddress || parseTypedAddress(document.getElementById('auth-url').value)
}

/** After a successful sign-in, before the new address is saved. */
function leavePreviousHosted(address) {
  hostedChanged = false
  hostedAddress = address
  const previous = rememberedAddress()
  if (!previous || previous === address) return
  // This device's notifications were signed with the previous Worker's key.
  if (typeof currentPushSubscription !== 'function') return
  currentPushSubscription().then((sub) => sub && sub.unsubscribe()).catch(() => {})
}

if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
  // A link opened in a tab already on the panel only changes the fragment.
  window.addEventListener('hashchange', () => {
    if (isHostedPanel() && /^#address=/.test(window.location.hash)) window.location.reload()
  })
}
