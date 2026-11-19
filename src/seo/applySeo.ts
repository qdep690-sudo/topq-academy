/**
 * TopQ Academy - client-side head manager
 *
 * Updates the tags already in index.html (or in the prerendered HTML) in
 * place on every route change, so the document never holds duplicate
 * <title>/<meta>/<link rel="canonical"> elements.
 */

import { absoluteUrl, type RouteSeo } from './routes';
import { JSON_LD_ID, serializeJsonLd, structuredDataFor } from './structuredData';

/** Keep the JSON-LD block in step with the current route (prerendered pages ship it already). */
function setStructuredData(seo: RouteSeo) {
  const data = structuredDataFor(seo);
  let el = document.getElementById(JSON_LD_ID) as HTMLScriptElement | null;
  if (!data) {
    el?.remove();
    return;
  }
  if (!el) {
    el = document.createElement('script');
    el.type = 'application/ld+json';
    el.id = JSON_LD_ID;
    document.head.appendChild(el);
  }
  const json = serializeJsonLd(data);
  if (el.textContent !== json) el.textContent = json;
}

function setMeta(attr: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function removeMeta(attr: 'name' | 'property', key: string) {
  document.head.querySelector(`meta[${attr}="${key}"]`)?.remove();
}

function setCanonical(href: string | null) {
  let el = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!href) {
    el?.remove();
    return;
  }
  if (!el) {
    el = document.createElement('link');
    el.rel = 'canonical';
    document.head.appendChild(el);
  }
  el.href = href;
}

export function applySeo(seo: RouteSeo) {
  if (typeof document === 'undefined') return;
  const indexable = seo.robots.startsWith('index') && Boolean(seo.path);
  const url = indexable ? absoluteUrl(seo.path) : null;

  document.title = seo.title;
  setMeta('name', 'description', seo.description);
  setMeta('name', 'robots', seo.robots);
  setCanonical(url);

  setMeta('property', 'og:title', seo.title);
  setMeta('property', 'og:description', seo.description);
  if (url) setMeta('property', 'og:url', url);
  else removeMeta('property', 'og:url');

  setMeta('name', 'twitter:title', seo.title);
  setMeta('name', 'twitter:description', seo.description);

  setStructuredData(seo);
}
