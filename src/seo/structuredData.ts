/**
 * TopQ Academy - JSON-LD structured data (schema.org)
 *
 * Built only from facts the site itself publishes (src/data/contact.ts,
 * src/seo/routes.ts). Deliberately omitted until verified: ratings, reviews,
 * student counts, placement figures, accreditation, opening hours and geo
 * coordinates. sameAs lists only the official social profiles in contact.ts.
 *
 * Plain data, no React: imported by the client head manager and by the
 * build-time prerender script.
 */

import { ADDRESS_PARTS, EMAIL, FACEBOOK_URL, INSTAGRAM_URL, PHONE_E164 } from '../data/contact.ts';
import { COURSES } from '../data/courses.ts';
import { SITE_NAME, SITE_URL, TAGLINE, absoluteUrl, type RouteSeo } from './routes.ts';

const ORG_ID = `${SITE_URL}/#organization`;
const WEBSITE_ID = `${SITE_URL}/#website`;

type JsonLd = Record<string, unknown>;

function organization(): JsonLd {
  return {
    '@type': 'EducationalOrganization',
    '@id': ORG_ID,
    name: SITE_NAME,
    alternateName: 'TOPq Academy',
    url: `${SITE_URL}/`,
    logo: `${SITE_URL}/logo-512.png`,
    image: `${SITE_URL}/og-image.png`,
    slogan: TAGLINE,
    email: EMAIL,
    telephone: PHONE_E164,
    address: {
      '@type': 'PostalAddress',
      streetAddress: ADDRESS_PARTS.street,
      addressLocality: ADDRESS_PARTS.locality,
      addressRegion: ADDRESS_PARTS.region,
      postalCode: ADDRESS_PARTS.postalCode,
      addressCountry: ADDRESS_PARTS.country,
    },
    sameAs: [INSTAGRAM_URL, FACEBOOK_URL].filter(Boolean),
  };
}

function website(): JsonLd {
  return {
    '@type': 'WebSite',
    '@id': WEBSITE_ID,
    url: `${SITE_URL}/`,
    name: SITE_NAME,
    inLanguage: 'en-IN',
    publisher: { '@id': ORG_ID },
  };
}

function breadcrumb(route: RouteSeo): JsonLd {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
      { '@type': 'ListItem', position: 2, name: route.breadcrumb ?? route.title, item: absoluteUrl(route.path) },
    ],
  };
}

/** Basic schema.org Course (no price/schedule/ratings: not published by the academy yet). */
function course(route: RouteSeo): JsonLd | null {
  const c = COURSES.find((x) => x.slug === route.course);
  if (!c) return null;
  return {
    '@type': 'Course',
    name: c.shortName,
    description: c.seoDescription,
    url: absoluteUrl(route.path),
    inLanguage: 'en-IN',
    provider: { '@type': 'EducationalOrganization', '@id': ORG_ID, name: SITE_NAME, url: `${SITE_URL}/` },
  };
}

/** JSON-LD document for a route, or null for non-indexable routes. */
export function structuredDataFor(route: RouteSeo): JsonLd | null {
  if (!route.public || !route.robots.startsWith('index')) return null;
  const courseNode = route.course ? course(route) : null;
  const graph =
    route.path === '/' ? [organization(), website()] : courseNode ? [breadcrumb(route), courseNode] : [breadcrumb(route)];
  return { '@context': 'https://schema.org', '@graph': graph };
}

/** Serialise for embedding in <script type="application/ld+json"> (escapes '<'). */
export const serializeJsonLd = (data: JsonLd) => JSON.stringify(data).replace(/</g, '\\u003c');

export const JSON_LD_ID = 'structured-data';
