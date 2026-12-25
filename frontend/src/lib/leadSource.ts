// Remembers where a visitor came from (ad, campaign, search, referring site) so an enquiry can carry it.
// Kept in the visitor's own browser for 90 days, and sent to us only if they submit the form.
// 90 days matches the longest click age Google Ads accepts when a lead is sent back to it.

const KEY = 'helix24_lead_source';
const MAX_AGE_MS = 90 * 24 * 60 * 60 * 1000;
const PARAMS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'gclid', 'gbraid', 'wbraid', 'fbclid'] as const;

type Param = (typeof PARAMS)[number];
type Visit = { source: string; params: Partial<Record<Param, string>>; landingPage: string; referrer: string; at: number };
type Stored = { first: Visit; latest: Visit };

let captured = false;
let memory: Stored | null = null; // used when the browser blocks storage

function read(): Stored | null {
  try {
    const raw = window.localStorage.getItem(KEY);
    const stored = raw ? (JSON.parse(raw) as Stored) : memory;
    if (!stored?.first?.source || !stored.latest?.source) return null;
    if (Date.now() - stored.latest.at > MAX_AGE_MS) {
      window.localStorage.removeItem(KEY);
      return null;
    }
    // An old first visit no longer counts, but a recent one still does
    return Date.now() - stored.first.at > MAX_AGE_MS ? { first: stored.latest, latest: stored.latest } : stored;
  } catch {
    return memory;
  }
}

function write(stored: Stored) {
  memory = stored;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(stored));
  } catch {
    // Storage blocked or full: memory still covers this visit
  }
}

function readParams(search: string): Visit['params'] {
  const query = new URLSearchParams(search);
  const params: Visit['params'] = {};
  for (const name of PARAMS) {
    const value = (query.get(name) ?? '').trim();
    const limit = name.startsWith('utm_') ? 150 : 500;
    // Skip anything with an @: links sometimes carry an email address by mistake.
    // A cut-off click ID is useless, so an over-long one is dropped rather than shortened.
    if (!value || value.includes('@') || (limit === 500 && value.length > limit)) continue;
    params[name] = value.slice(0, limit);
  }
  return params;
}

function externalReferrer(): string {
  try {
    const host = new URL(document.referrer).hostname.replace(/^www\./, '');
    return host === window.location.hostname.replace(/^www\./, '') ? '' : host;
  } catch {
    return '';
  }
}

/** A plain name for the source, e.g. "Google Ads" or "Instagram" */
function nameSource(p: Visit['params'], referrer: string): string {
  if (p.gclid || p.gbraid || p.wbraid) return 'Google Ads';
  if (p.utm_source) {
    const source = p.utm_source.toLowerCase();
    const paid = /^(cpc|ppc|paid.*|ads?)$/i.test(p.utm_medium ?? '');
    if (paid && /^(facebook|instagram|meta|fb|ig)$/.test(source)) return 'Meta Ads';
    if (paid && source === 'google') return 'Google Ads';
    return p.utm_medium ? `${p.utm_source} / ${p.utm_medium}` : p.utm_source;
  }
  if (/(^|\.)instagram\.com$/.test(referrer)) return 'Instagram';
  if (/(^|\.)facebook\.com$/.test(referrer)) return 'Facebook';
  // Facebook adds fbclid to ordinary posts as well as ads, so it does not prove an ad
  if (p.fbclid) return 'Facebook or Instagram';
  if (/(^|\.)google\.[a-z.]+$/.test(referrer)) return 'Google search';
  if (/(^|\.)bing\.com$/.test(referrer)) return 'Bing search';
  return referrer ? `Website: ${referrer}` : 'Direct or unknown';
}

/** Call once when the site opens, before the visitor moves to a page without the ad details in its address. */
export function captureLeadSource() {
  if (captured) return;
  captured = true;

  const stored = read();
  // Reloading or going back repeats the old referrer, which would replace an ad visit with "Google search"
  const nav = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined;
  if (stored && nav && nav.type !== 'navigate') return;

  const params = readParams(window.location.search);
  const referrer = externalReferrer();
  const isDirect = !referrer && Object.keys(params).length === 0;
  // Typing the address later does not erase the ad or search that brought them here
  if (stored && isDirect) return;

  const visit: Visit = { source: nameSource(params, referrer), params, landingPage: window.location.pathname, referrer, at: Date.now() };
  write({ first: stored?.first ?? visit, latest: visit });
}

/** The source details to send with an enquiry. Every name here must also be in public/__forms.html. */
export function leadSourceFields(): Record<string, string> {
  captureLeadSource();
  const stored = read();
  const latest = stored?.latest;
  const fields: Record<string, string> = {
    lead_source: latest?.source ?? 'Direct or unknown',
    first_source: stored?.first.source ?? 'Direct or unknown',
    landing_page: latest?.landingPage ?? '',
    form_page: window.location.pathname,
    referring_site: latest?.referrer ?? '', // not "referrer": Netlify overwrites that name with its own value
  };
  for (const name of PARAMS) fields[name] = latest?.params[name] ?? '';
  return fields;
}

// Short names for the WhatsApp code. Tagged links from anywhere else use their own utm_source.
const CODES: Record<string, string> = {
  'Google Ads': 'GoogleAds',
  'Meta Ads': 'MetaAds',
  'Google search': 'Google',
  'Bing search': 'Bing',
  Instagram: 'Instagram',
  Facebook: 'Facebook',
  'Facebook or Instagram': 'Meta',
};

const slug = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 30).replace(/^-+|-+$/g, '');

/** e.g. "GoogleAds-kochi-apps", or "Google-kochi" when there is no campaign. Empty for a direct visit. */
export function leadSourceCode(): string {
  captureLeadSource();
  const visit = read()?.latest;
  if (!visit || visit.source === 'Direct or unknown') return '';
  const source = CODES[visit.source] ?? slug(visit.params.utm_source || visit.referrer);
  const page = visit.landingPage.split('/').filter(Boolean).pop() ?? 'home';
  return [source, slug(visit.params.utm_campaign ?? '') || slug(page)].filter(Boolean).join('-');
}

/** Adds "Ref: <code>" to the message in a WhatsApp link. Safe to call again on the same link. */
export function withSourceCode(href: string): string {
  const [base, query = ''] = href.split('?');
  const message = (new URLSearchParams(query).get('text') ?? '').replace(/\n\nRef: \S+$/, '');
  const code = leadSourceCode();
  if (!message) return href;
  return `${base}?text=${encodeURIComponent(code ? `${message}\n\nRef: ${code}` : message)}`;
}
