/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * TopQ Academy - Google Analytics 4
 * Inert until GA4_MEASUREMENT_ID is set in src/data/analytics.ts: every call
 * below is then a no-op, nothing is loaded and no cookies are set.
 *
 * When enabled:
 *  - gtag.js loads after the page has loaded and the main thread is idle, so
 *    it never competes with the first paint. Calls made before that are queued
 *    in dataLayer and sent once it arrives.
 *  - page_view is sent by the app on every route change (SPA), not by gtag.
 *  - Conversion events (no personal data is ever sent):
 *      contact_click    method: phone | whatsapp | email | directions | instagram
 *      course_cta_click course: <slug>, link_location: current page
 *      enquiry_open     form: guidance | enroll, course
 *      generate_lead    form: guidance | lead | enroll, course   (form submitted)
 *    Mark generate_lead (and contact_click if wanted) as key events in GA4.
 */

import { GA4_MEASUREMENT_ID, analyticsEnabled } from '../data/analytics';
import { whenIdle } from './idle';

type Params = Record<string, string | number | boolean | undefined>;

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

let started = false;

/** Strips empty values so reports aren't filled with "(not set)" strings. */
const clean = (params: Params) =>
  Object.fromEntries(Object.entries(params).filter(([, v]) => v !== undefined && v !== ''));

/** Sends a GA4 event (queued until gtag.js has loaded). No-op while analytics is off. */
export const trackEvent = (name: string, params: Params = {}) => {
  if (!started || !window.gtag) return;
  window.gtag('event', name, clean(params));
};

/** SPA page view: call after the route's <title> has been applied. */
export const trackPageView = (path: string) => {
  trackEvent('page_view', { page_path: path, page_location: window.location.href, page_title: document.title });
};

/** One delegated listener turns contact and course links anywhere on the site into events. */
const onLinkClick = (e: MouseEvent) => {
  const a = (e.target as Element | null)?.closest?.('a[href]') as HTMLAnchorElement | null;
  if (!a) return;
  const href = a.getAttribute('href') ?? '';
  const from = window.location.pathname;
  if (href.startsWith('tel:')) trackEvent('contact_click', { method: 'phone', link_location: from });
  else if (href.startsWith('mailto:')) trackEvent('contact_click', { method: 'email', link_location: from });
  else if (/wa\.me|whatsapp\.com/.test(href)) trackEvent('contact_click', { method: 'whatsapp', link_location: from });
  else if (/google\.[a-z.]+\/maps|maps\.google|goo\.gl\/maps/.test(href)) trackEvent('contact_click', { method: 'directions', link_location: from });
  else if (/instagram\.com/.test(href)) trackEvent('contact_click', { method: 'instagram', link_location: from });
  else if (/^\/courses(\/|$)/.test(href)) {
    trackEvent('course_cta_click', { course: href.split('#')[0].replace(/^\/courses\/?/, '') || 'all', link_location: from });
  }
};

/** Call once at app start. */
export const initAnalytics = () => {
  if (started || typeof window === 'undefined' || !analyticsEnabled()) return;
  started = true;
  window.dataLayer = window.dataLayer || [];
  // gtag must push the `arguments` object itself (not an array copy)
  window.gtag = function gtag() {
    // eslint-disable-next-line prefer-rest-params
    window.dataLayer!.push(arguments);
  };
  window.gtag('js', new Date());
  // page views are sent by the router (trackPageView), so the automatic one is off
  window.gtag('config', GA4_MEASUREMENT_ID, { send_page_view: false });
  document.addEventListener('click', onLinkClick, { capture: true, passive: true });
  whenIdle(() => {
    const s = document.createElement('script');
    s.async = true;
    s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA4_MEASUREMENT_ID)}`;
    document.head.appendChild(s);
  }, { timeout: 3000 });
};
