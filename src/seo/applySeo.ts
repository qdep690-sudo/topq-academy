/**
 * TopQ Academy - client-side head manager
 *
 * Updates the tags already in index.html (or in the prerendered HTML) in
 * place on every route change, so the document never holds duplicate
 * <title>/<meta>/<link rel="canonical"> elements.
 */

import { DEFAULT_OG_IMAGE, absoluteUrl, type RouteSeo } from './routes';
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

  // Page type and article dates (blog posts); other pages drop the article tags.
  setMeta('property', 'og:type', seo.article ? 'article' : 'website');
  const article = seo.article && indexable ? seo.article : null;
  if (article) {
    setMeta('property', 'article:published_time', article.publishedTime);
    setMeta('property', 'article:modified_time', article.modifiedTime);
    setMeta('property', 'article:section', article.section);
  } else {
    for (const key of ['article:published_time', 'article:modified_time', 'article:section']) removeMeta('property', key);
  }

  // Social preview image: the page's own, or the site default.
  const image = seo.ogImage ?? DEFAULT_OG_IMAGE;
  const imageUrl = absoluteUrl(image.src);
  setMeta('property', 'og:image', imageUrl);
  setMeta('property', 'og:image:width', String(image.width));
  setMeta('property', 'og:image:height', String(image.height));
  setMeta('property', 'og:image:alt', image.alt);
  setMeta('name', 'twitter:image', imageUrl);

  setStructuredData(seo);
}
