import { isKnownBlogOrigin } from '../data/contact'
import { GA4_MEASUREMENT_ID, SITE_ANALYTICS_ENABLED } from '../data/siteAnalytics'

const ORIGIN = 'https://techway.one'
export const CONSENT_KEY = 'techway.analytics.consent.v1'
const CHOICE_AGE_MS = 180 * 24 * 60 * 60 * 1000
type Consent = 'accepted' | 'rejected'
type AnalyticsMode = 'off' | 'production' | 'qa'
type PageContext = { page_location: string; page_referrer: string; page_title: string }

declare global {
  interface Window {
    dataLayer?: unknown[]
    gtag?: (...args: unknown[]) => void
  }
}

const PLAINS = new Set(['/', '/blog', '/atendimento-agendamentos-whatsapp', '/privacidade', '/termos'])
const CTAS = new Set(['hero','exemplo','early-access','final','rodape','flutuante','cabecalho','depoimentos','precos','solucao-hero','solucao-final','duvidas'])
const UTM_VALUES: Record<string, readonly string[]> = {
  utm_source: ['ig','instagram','facebook','fb','linkedin','google','whatsapp','email','newsletter','buffer'],
  utm_medium: ['social','organic','organic_social','paid_social','cpc','email','referral'],
  utm_campaign: ['organic','q1-2027','janeiro-2027','link_in_bio','blog'],
  utm_content: ['link_in_bio','story','stories','feed','reel','carousel','carrossel'],
}
const REFERRER_ORIGINS: Record<string, string> = {
  'google.com': 'https://www.google.com/',
  'www.google.com': 'https://www.google.com/',
  'google.com.br': 'https://www.google.com.br/',
  'www.google.com.br': 'https://www.google.com.br/',
  'instagram.com': 'https://www.instagram.com/',
  'www.instagram.com': 'https://www.instagram.com/',
  'l.instagram.com': 'https://l.instagram.com/',
  'facebook.com': 'https://www.facebook.com/',
  'www.facebook.com': 'https://www.facebook.com/',
  'm.facebook.com': 'https://m.facebook.com/',
  'l.facebook.com': 'https://l.facebook.com/',
  'lm.facebook.com': 'https://lm.facebook.com/',
  'linkedin.com': 'https://www.linkedin.com/',
  'www.linkedin.com': 'https://www.linkedin.com/',
  'bing.com': 'https://www.bing.com/',
  'www.bing.com': 'https://www.bing.com/',
  'duckduckgo.com': 'https://duckduckgo.com/',
  'youtube.com': 'https://www.youtube.com/',
  'www.youtube.com': 'https://www.youtube.com/',
}

export function analyticsMode(): AnalyticsMode {
  if (typeof window === 'undefined') return 'off'
  if (process.env.NEXT_PUBLIC_ANALYTICS_TEST === '1' && window.location.hostname === '127.0.0.1') return 'qa'
  return SITE_ANALYTICS_ENABLED && window.location.origin === ORIGIN ? 'production' : 'off'
}

export function storedConsent(): Consent | null {
  try {
    const raw = window.localStorage.getItem(CONSENT_KEY)
    if (!raw) return null
    const { choice, at } = JSON.parse(raw)
    if ((choice === 'accepted' || choice === 'rejected') && typeof at === 'number' && at <= Date.now() && Date.now() - at < CHOICE_AGE_MS) return choice
  } catch { /* Storage disabled: keep the current visit usable. */ }
  return null
}

export function storeConsent(choice: Consent) {
  try { window.localStorage.setItem(CONSENT_KEY, JSON.stringify({choice, at: Date.now()})) } catch {}
}

// Exact route allowlist: never forward arbitrary path or query values.
function canonicalPath(raw: string): string | null {
  try {
    const url = new URL(raw, ORIGIN)
    const path = url.pathname.replace(/\/+$/, '') || '/'
    return PLAINS.has(path) || isKnownBlogOrigin(path.slice(1)) ? path : null
  } catch { return null }
}

function safeLocation(raw: string): string | null {
  const path = canonicalPath(raw)
  if (!path) return null
  const source = new URL(raw, ORIGIN)
  const safe = new URL(path, ORIGIN)
  for (const key of Object.keys(UTM_VALUES)) {
    const value = source.searchParams.get(key)?.toLowerCase()
    if (value && UTM_VALUES[key].includes(value)) safe.searchParams.set(key, value)
  }
  return safe.href
}

function safeReferrer(raw: string): string {
  if (!raw) return ''
  try {
    const url = new URL(raw)
    if (url.origin === ORIGIN || url.origin === window.location.origin) {
      const path = canonicalPath(url.href)
      return path ? new URL(path, ORIGIN).href : ''
    }
    return url.protocol === 'https:' && Object.prototype.hasOwnProperty.call(REFERRER_ORIGINS, url.hostname) ? REFERRER_ORIGINS[url.hostname] : ''
  } catch { return '' }
}

let configured = false
let trackingAllowed = false
let previousPath: string | null = null
let pageContext: PageContext | null = null
function disableFlag(value: boolean) {
  // Official GA opt-out flag. Called synchronously before any further interaction.
  ;(window as unknown as Record<string, unknown>)['ga-disable-' + GA4_MEASUREMENT_ID] = value
}

function configAnalytics(context: PageContext) {
  const mode = analyticsMode()
  if (configured || mode === 'off') return
  configured = true
  window.dataLayer = window.dataLayer || []
  window.gtag = function (..._args: unknown[]) { window.dataLayer!.push(arguments) }
  const gtag = window.gtag
  // Basic consent mode: no library, storage, or measurement before the visitor opts in.
  gtag('consent', 'default', { analytics_storage:'denied', ad_storage:'denied', ad_user_data:'denied', ad_personalization:'denied' })
  gtag('consent', 'update', { analytics_storage:'granted', ad_storage:'denied', ad_user_data:'denied', ad_personalization:'denied' })
  gtag('set', 'ads_data_redaction', true)
  gtag('set', 'url_passthrough', false)
  gtag('js', new Date())
  gtag('set', context)
  gtag('config', GA4_MEASUREMENT_ID, {
    ...context,
    send_page_view:false,
    allow_google_signals:false,
    allow_ad_personalization_signals:false,
    cookie_domain:'none',
    cookie_expires:90 * 24 * 60 * 60,
    cookie_update:false,
    linker:{ accept_incoming:false },
  })
  // Local QA exercises the real dataLayer code but never downloads a tag or contacts Google.
  if (mode === 'production') {
    const script = document.createElement('script')
    script.id = 'techway-ga4'
    script.async = true
    script.referrerPolicy = 'no-referrer'
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA4_MEASUREMENT_ID
    document.head.appendChild(script)
  }
}

export function recordPageView(asPath: string) {
  if (analyticsMode() === 'off') return
  const path = canonicalPath(asPath)
  const location = safeLocation(asPath)
  if (!path || !location) {
    trackingAllowed = false
    if (configured) disableFlag(true)
    previousPath = null
    pageContext = null
    return
  }
  if (trackingAllowed && previousPath === path) return // Same-route query/hash updates are not new views.
  const referrer = previousPath ? new URL(previousPath, ORIGIN).href : safeReferrer(document.referrer)
  pageContext = {
    page_location: location,
    page_referrer: referrer,
    page_title: path === '/' ? 'Techway' : 'Techway | ' + path.slice(1),
  }
  trackingAllowed = true
  disableFlag(false)
  configAnalytics(pageContext)
  previousPath = path
  // Update the common context, including auto session/engagement measurements.
  window.gtag?.('set', pageContext)
  window.gtag?.('event', 'page_view', { ...pageContext, send_to:GA4_MEASUREMENT_ID })
}

export function recordWhatsAppClick(page: string, cta: string) {
  if (!trackingAllowed || !pageContext || analyticsMode() === 'off') return
  if (!(page === 'home' || PLAINS.has('/' + page) || isKnownBlogOrigin(page)) || !CTAS.has(cta)) return
  // Only the centralized internal attribution codes. No href, number, copy, contact identifiers or lead claim.
  window.gtag?.('event', 'whatsapp_click', {
    ...pageContext,
    contact_page:page,
    contact_cta:cta,
    send_to:GA4_MEASUREMENT_ID,
  })
}

export function stopAnalytics(): boolean {
  trackingAllowed = false
  previousPath = null
  pageContext = null
  if (!configured) return false
  disableFlag(true)
  document.getElementById('techway-ga4')?.remove()
  // Delete only Analytics cookies for this site/property, for host-only and parent-domain variants.
  for (const name of ['_ga', '_ga_D8F9XL2VK2']) {
    for (const domain of ['', '; Domain=techway.one', '; Domain=.techway.one']) {
      document.cookie = name + '=; Max-Age=0; Path=/' + domain + '; SameSite=Lax'
    }
  }
  // Reload the current route after persisting rejection: removes library listeners already installed.
  // No consent-denied ping is sent to Google in basic mode.
  return true
}
