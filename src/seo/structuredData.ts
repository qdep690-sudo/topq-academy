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
import { COURSES, DURATION_ISO } from '../data/courses.ts';
import { BLOG_INDEX, BLOG_POSTS, blogPath, publishedPosts } from '../data/blog.ts';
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
  const trail: { name: string; path: string }[] = [{ name: 'Home', path: '/' }];
  if (route.post) trail.push({ name: BLOG_INDEX.shortName, path: BLOG_INDEX.path });
  trail.push({ name: route.breadcrumb ?? route.title, path: route.path });
  return {
    '@type': 'BreadcrumbList',
    itemListElement: trail.map((t, i) => ({ '@type': 'ListItem', position: i + 1, name: t.name, item: absoluteUrl(t.path) })),
  };
}

const publisher = () => ({ '@type': 'EducationalOrganization', '@id': ORG_ID, name: SITE_NAME, url: `${SITE_URL}/`, logo: `${SITE_URL}/logo-512.png` });

/** schema.org BlogPosting; author is the academy (posts carry no personal byline). */
function blogPosting(route: RouteSeo): JsonLd | null {
  const p = BLOG_POSTS.find((x) => x.slug === route.post);
  if (!p) return null;
  return {
    '@type': 'BlogPosting',
    headline: p.title,
    description: p.seoDescription,
    url: absoluteUrl(route.path),
    mainEntityOfPage: absoluteUrl(route.path),
    image: `${SITE_URL}/og-image.png`,
    datePublished: p.datePublished,
    dateModified: p.dateModified,
    inLanguage: 'en-IN',
    articleSection: p.category,
    author: publisher(),
    publisher: publisher(),
  };
}

/** schema.org Blog listing the published posts. */
function blog(): JsonLd {
  return {
    '@type': 'Blog',
    name: `${SITE_NAME} Blog`,
    description: BLOG_INDEX.seoDescription,
    url: absoluteUrl(BLOG_INDEX.path),
    inLanguage: 'en-IN',
    publisher: publisher(),
    blogPost: publishedPosts().map((p) => ({
      '@type': 'BlogPosting',
      headline: p.title,
      url: absoluteUrl(blogPath(p)),
      datePublished: p.datePublished,
      dateModified: p.dateModified,
    })),
  };
}

/**
 * schema.org Course with its two delivery modes (online and Mysore campus) and
 * the confirmed 12-week duration. Price (`offers`), weekly workload and
 * ratings are left out until the academy publishes them; Google's Course
 * rich result also needs `offers`, so add it here once fees are public.
 */
function course(route: RouteSeo): JsonLd | null {
  const c = COURSES.find((x) => x.slug === route.course);
  if (!c) return null;
  return {
    '@type': 'Course',
    name: c.shortName,
    description: c.seoDescription,
    url: absoluteUrl(route.path),
    inLanguage: 'en-IN',
    timeRequired: DURATION_ISO,
    provider: { '@type': 'EducationalOrganization', '@id': ORG_ID, name: SITE_NAME, url: `${SITE_URL}/` },
    hasCourseInstance: [
      { '@type': 'CourseInstance', courseMode: 'Online' },
      {
        '@type': 'CourseInstance',
        courseMode: 'Onsite',
        location: {
          '@type': 'Place',
          name: `${SITE_NAME} campus`,
          address: {
            '@type': 'PostalAddress',
            streetAddress: ADDRESS_PARTS.street,
            addressLocality: ADDRESS_PARTS.locality,
            addressRegion: ADDRESS_PARTS.region,
            postalCode: ADDRESS_PARTS.postalCode,
            addressCountry: ADDRESS_PARTS.country,
          },
        },
      },
    ],
  };
}

/** JSON-LD document for a route, or null for non-indexable routes. */
export function structuredDataFor(route: RouteSeo): JsonLd | null {
  if (!route.public || !route.robots.startsWith('index')) return null;
  if (route.path === '/') return { '@context': 'https://schema.org', '@graph': [organization(), website()] };
  const extra = route.course ? course(route) : route.post ? blogPosting(route) : route.blogIndex ? blog() : null;
  const graph = extra ? [breadcrumb(route), extra] : [breadcrumb(route)];
  return { '@context': 'https://schema.org', '@graph': graph };
}

/** Serialise for embedding in <script type="application/ld+json"> (escapes '<'). */
export const serializeJsonLd = (data: JsonLd) => JSON.stringify(data).replace(/</g, '\\u003c');

export const JSON_LD_ID = 'structured-data';
