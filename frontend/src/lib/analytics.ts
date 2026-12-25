// GA4, Tag Manager and the Meta Pixel, plus the lead events sent to them.
// GA4 loads from here when a Measurement ID is set (CMS: Site settings → Google Analytics ID).
// Do not also add a GA4 tag for the same ID in Tag Manager: every visit would be counted twice.
import { SETTINGS } from '@/lib/settings';

const GTM_ID = 'GTM-T88B527H';
const META_PIXEL_ID = '1364676875854205';
const ga4Setting = (SETTINGS.ga4MeasurementId ?? '').trim();
const GA4_ID = /^G-[A-Z0-9]+$/.test(ga4Setting) ? ga4Setting : '';

type Fbq = ((...args: unknown[]) => void) & { callMethod?: (...args: unknown[]) => void; queue: unknown[]; push: Fbq; loaded: boolean; version: string };
type TrackingWindow = { dataLayer: unknown[]; gtag?: (...args: unknown[]) => void; fbq?: Fbq; _fbq?: Fbq };
const trackingWindow = () => window as unknown as TrackingWindow;

let loaded = false;

/** Loads every tracker once; later calls do nothing. */
export function loadTracking() {
  if (loaded) return;
  loaded = true;
  loadGtm();
  loadGa4();
  loadMetaPixel();
}

// GA4 event name and Meta standard event for each way a visitor can become a lead
const LEAD_EVENTS = {
  form: { ga4: 'generate_lead', meta: 'Lead' },
  whatsapp: { ga4: 'whatsapp_click', meta: 'Contact' },
  phone: { ga4: 'phone_click', meta: 'Contact' },
  email: { ga4: 'email_click', meta: 'Contact' },
} as const;

export type LeadMethod = keyof typeof LEAD_EVENTS;

/** Records a lead. Never pass names, emails, phone numbers or message text: GA4 forbids personal data. */
export function trackLead(method: LeadMethod, params: { service?: string } = {}) {
  loadTracking();
  const { ga4, meta } = LEAD_EVENTS[method];
  const w = trackingWindow();
  w.gtag?.('event', ga4, { method, ...params });
  w.fbq?.('track', meta, { content_category: params.service ?? method });
}

/** Which kind of contact link this is, or null for any other link */
export function contactMethod(href: string): LeadMethod | null {
  if (href.startsWith('https://wa.me/')) return 'whatsapp';
  if (href.startsWith('tel:')) return 'phone';
  if (href.startsWith('mailto:')) return 'email';
  return null;
}

function addScript(src: string) {
  const s = document.createElement('script');
  s.async = true;
  s.src = src;
  document.head.appendChild(s);
}

// Standard GTM snippet
function loadGtm() {
  const w = trackingWindow();
  w.dataLayer = w.dataLayer || [];
  w.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
  addScript(`https://www.googletagmanager.com/gtm.js?id=${GTM_ID}`);
}

// Standard Google tag snippet. Events queue in dataLayer until gtag.js arrives.
function loadGa4() {
  if (!GA4_ID) return;
  const w = trackingWindow();
  w.gtag = function () {
    // gtag.js only recognises the arguments object, not an array
    // eslint-disable-next-line prefer-rest-params
    w.dataLayer.push(arguments);
  };
  w.gtag('js', new Date());
  w.gtag('config', GA4_ID);
  addScript(`https://www.googletagmanager.com/gtag/js?id=${GA4_ID}`);
}

// Standard Meta Pixel snippet (fbq queues calls until fbevents.js arrives)
function loadMetaPixel() {
  const w = trackingWindow();
  if (w.fbq) return;
  const fbq = function (...args: unknown[]) {
    if (fbq.callMethod) fbq.callMethod(...args);
    else fbq.queue.push(args);
  } as Fbq;
  fbq.queue = [];
  fbq.push = fbq;
  fbq.loaded = true;
  fbq.version = '2.0';
  w.fbq = fbq;
  if (!w._fbq) w._fbq = fbq;
  addScript('https://connect.facebook.net/en_US/fbevents.js');
  fbq('init', META_PIXEL_ID);
  fbq('track', 'PageView');
}
