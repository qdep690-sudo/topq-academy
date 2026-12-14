/**
 * TOPq Academy - JSON-LD structured data (schema.org)
 *
 * Built only from facts the site itself publishes (src/data/contact.ts,
 * src/seo/routes.ts). Deliberately omitted until verified: ratings, reviews,
 * student counts, placement figures, accreditation, opening hours and geo
 * coordinates. sameAs lists only the official social profiles in contact.ts.
 *
 * Plain data, no React: imported by the client head manager and by the
 * build-time prerender script.
 */

import { ACADEMY_SUMMARY, ADDRESS_PARTS, EMAIL, FACEBOOK_URL, INSTAGRAM_URL, PHONE_E164 } from '../data/contact.ts';
import { COURSES, DURATION_ISO, coursePath } from '../data/courses.ts';
import { FAQS } from '../data/faqs.ts';
import { CONTACT, COURSES_HUB } from '../data/sitePages.ts';
import { MASTERCLASS_META, MASTERCLASS_PATH, MASTERCLASS_SCHEDULE } from '../data/masterclass.ts';
import { BLOG_INDEX } from '../data/blog.ts';
import { SITE_NAME, SITE_URL, TAGLINE, absoluteUrl, breadcrumbTrail, type RouteSeo } from './routes.ts';

const ORG_ID = `${SITE_URL}/#organization`;
const WEBSITE_ID = `${SITE_URL}/#website`;

type JsonLd = Record<string, unknown>;

/**
 * The academy. Typed as both EducationalOrganization and LocalBusiness so
 * search engines can use it for local results; only published facts are given
 * (no opening hours, geo coordinates or price range until the academy confirms them).
 */
function organization(): JsonLd {
  return {
    '@type': ['EducationalOrganization', 'LocalBusiness'],
    '@id': ORG_ID,
    name: SITE_NAME,
    alternateName: ['TopQ Academy', 'TOPQ Academy', 'TOPq Academy Mysore', 'TOPq Academy Mysuru'],
    description: ACADEMY_SUMMARY,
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
    areaServed: [
      { '@type': 'City', name: 'Mysore', alternateName: 'Mysuru' },
      { '@type': 'AdministrativeArea', name: 'Mysuru District' },
      { '@type': 'State', name: 'Karnataka' },
      { '@type': 'Country', name: 'India' },
    ],
    hasMap: CONTACT.mapsUrl,
    contactPoint: [
      {
        '@type': 'ContactPoint',
        contactType: 'admissions',
        telephone: PHONE_E164,
        email: EMAIL,
        areaServed: 'IN',
      },
    ],
    knowsAbout: [
      'Artificial Intelligence',
      'Generative AI',
      'Agentic AI',
      'AI agents',
      'Large Language Models',
      'Retrieval-Augmented Generation (RAG)',
      'Prompt Engineering',
      'Machine learning',
      'MLOps',
      'Data science',
      'Data engineering',
    ],
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: 'AI, Machine Learning & Data Science Training Programs',
      itemListElement: COURSES.filter((c) => c.published).map((c) => ({
        '@type': 'Course',
        name: `${c.titleLine1} ${c.titleLine2}`,
        description: c.seoDescription,
        url: absoluteUrl(coursePath(c)),
        provider: { '@id': ORG_ID },
      })),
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
    alternateName: ['TopQ Academy', 'TopQ'],
    inLanguage: 'en-IN',
    publisher: { '@id': ORG_ID },
  };
}

/** Same trail as the visible breadcrumbs (routes.ts breadcrumbTrail). */
function breadcrumb(route: RouteSeo): JsonLd {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: breadcrumbTrail(route).map((t, i) => ({ '@type': 'ListItem', position: i + 1, name: t.name, item: absoluteUrl(t.path) })),
  };
}

const publisher = () => ({ '@type': 'EducationalOrganization', '@id': ORG_ID, name: SITE_NAME, url: `${SITE_URL}/`, logo: `${SITE_URL}/logo-512.png` });

/**
 * schema.org BlogPosting, from the same data as the visible article
 * (src/seo/blogRoutes.ts). Author is the academy unless the post names a
 * person in the admin.
 */
function blogPosting(route: RouteSeo): JsonLd | null {
  const p = route.blogPosting;
  if (!p) return null;
  const url = absoluteUrl(route.path);
  return {
    '@type': 'BlogPosting',
    '@id': `${url}#article`,
    headline: p.headline.length > 110 ? `${p.headline.slice(0, 107)}...` : p.headline,
    description: p.description,
    url,
    mainEntityOfPage: { '@type': 'WebPage', '@id': url },
    image: [absoluteUrl(p.image)],
    datePublished: p.datePublished,
    dateModified: p.dateModified,
    inLanguage: 'en-IN',
    articleSection: p.section,
    ...(p.keywords.length ? { keywords: p.keywords.join(', ') } : {}),
    ...(p.wordCount ? { wordCount: p.wordCount } : {}),
    author: p.author
      ? { '@type': 'Person', name: p.author.name, ...(p.author.url ? { url: p.author.url } : {}), ...(p.author.jobTitle ? { jobTitle: p.author.jobTitle } : {}) }
      : publisher(),
    publisher: publisher(),
    isPartOf: { '@type': 'Blog', '@id': `${absoluteUrl(BLOG_INDEX.path)}#blog` },
  };
}

const listPosting = (i: NonNullable<RouteSeo['blogList']>[number]) => ({
  '@type': 'BlogPosting',
  headline: i.headline,
  url: absoluteUrl(i.path),
  datePublished: i.datePublished,
  dateModified: i.dateModified,
});

/** schema.org Blog listing the published posts. */
function blog(route: RouteSeo): JsonLd {
  return {
    '@type': 'Blog',
    '@id': `${absoluteUrl(BLOG_INDEX.path)}#blog`,
    name: `${SITE_NAME} Blog`,
    description: BLOG_INDEX.seoDescription,
    url: absoluteUrl(BLOG_INDEX.path),
    inLanguage: 'en-IN',
    publisher: publisher(),
    blogPost: (route.blogList ?? []).map(listPosting),
  };
}

/** Category page: a CollectionPage whose main entity is the list of its posts. */
function blogCategoryPage(route: RouteSeo): JsonLd {
  const list = route.blogList ?? [];
  return webPage('CollectionPage', route, route.breadcrumb ?? route.title, {
    isPartOf: { '@type': 'Blog', '@id': `${absoluteUrl(BLOG_INDEX.path)}#blog` },
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: list.length,
      itemListElement: list.map((i, n) => ({ '@type': 'ListItem', position: n + 1, url: absoluteUrl(i.path), name: i.headline })),
    },
  });
}

/**
 * schema.org Course with its two delivery modes (online and Mysore campus) and
 * the confirmed 12-week duration. Price (`offers`), weekly workload and
 * ratings are left out until the academy publishes them; Google's Course
 * rich result also needs `offers`, so add it here once fees are public.
 */
function course(route: RouteSeo): JsonLd[] {
  const c = COURSES.find((x) => x.slug === route.course);
  if (!c) return [];
  const fullName = `${c.titleLine1} ${c.titleLine2}`;
  const courseNode: JsonLd = {
    '@type': 'Course',
    '@id': `${absoluteUrl(route.path)}#course`,
    name: fullName,
    alternateName: c.shortName,
    courseCode: c.slug,
    description: c.seoDescription,
    url: absoluteUrl(route.path),
    inLanguage: 'en-IN',
    timeRequired: DURATION_ISO,
    educationalCredentialAwarded: 'TOPq Academy Professional Certificate',
    ...(c.technologies.length ? { about: c.technologies } : {}),
    ...(c.careers.length ? { occupationalCategory: c.careers } : {}),
    // module titles supplied by the academy (src/data/courses.ts)
    ...(c.curriculum.length ? { teaches: c.curriculum.map((m) => m.title) } : {}),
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
  const pageNode = webPage('WebPage', route, fullName, {
    about: { '@id': ORG_ID },
    mainEntity: { '@id': `${absoluteUrl(route.path)}#course` },
  });
  const faq = faqPage(c.faqs);
  return [pageNode, courseNode, ...(faq ? [faq] : [])];
}

function faqPage(items: { q: string; a: string }[]): JsonLd | null {
  if (!items.length) return null;
  return {
    '@type': 'FAQPage',
    mainEntity: items.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  };
}

const webPage = (type: string, route: RouteSeo, name: string, extra: JsonLd = {}): JsonLd => ({
  '@type': type,
  '@id': `${absoluteUrl(route.path)}#webpage`,
  url: absoluteUrl(route.path),
  name,
  description: route.description,
  inLanguage: 'en-IN',
  isPartOf: { '@id': WEBSITE_ID },
  ...extra,
});

function masterclassEvent(): JsonLd | null {
  if (!MASTERCLASS_SCHEDULE.startDateIso) return null;
  const url = absoluteUrl(MASTERCLASS_PATH);
  return {
    '@type': 'EducationEvent',
    '@id': `${url}#event`,
    name: `${MASTERCLASS_META.heroHeadlineLine1} ${MASTERCLASS_META.heroHeadlineLine2}`,
    description: MASTERCLASS_META.seoDescription,
    url,
    startDate: MASTERCLASS_SCHEDULE.startDateIso,
    ...(MASTERCLASS_SCHEDULE.endDateIso ? { endDate: MASTERCLASS_SCHEDULE.endDateIso } : {}),
    eventAttendanceMode: 'https://schema.org/MixedEventAttendanceMode',
    eventStatus: 'https://schema.org/EventScheduled',
    organizer: { '@id': ORG_ID },
    location: [
      {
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
      { '@type': 'VirtualLocation', url },
    ],
    ...(MASTERCLASS_SCHEDULE.feeInr
      ? {
          offers: {
            '@type': 'Offer',
            price: MASTERCLASS_SCHEDULE.feeInr,
            priceCurrency: 'INR',
            url,
          },
        }
      : {}),
  };
}

/** Static marketing routes (/genai, /weekend-masterclass, /aiimpact, /placementdesk) and About / Contact / Courses hub. */
function sitePage(route: RouteSeo): JsonLd[] {
  switch (route.path) {
    case MASTERCLASS_PATH: {
      const event = masterclassEvent();
      return [
        webPage('WebPage', route, MASTERCLASS_META.seoTitle, { about: { '@id': ORG_ID } }),
        ...(event ? [event] : []),
        organization(),
      ];
    }
    case '/genai': {
      const listed = COURSES.filter((c) => c.published);
      return [
        webPage('WebPage', route, route.title, {
          about: { '@id': ORG_ID },
          mainEntity: {
            '@type': 'ItemList',
            numberOfItems: listed.length,
            itemListElement: listed.map((c, i) => ({ '@type': 'ListItem', position: i + 1, url: absoluteUrl(coursePath(c)), name: `${c.titleLine1} ${c.titleLine2}` })),
          },
        }),
        organization(),
      ];
    }
    case '/aiimpact':
      return [webPage('WebPage', route, route.title, { about: { '@id': ORG_ID } }), organization()];
    case '/placementdesk': {
      const faq = faqPage(FAQS);
      return [webPage('WebPage', route, route.title, { about: { '@id': ORG_ID } }), ...(faq ? [faq] : []), organization()];
    }
  }
  switch (route.page) {
    case 'about':
      return [webPage('AboutPage', route, `About ${SITE_NAME}`, { about: { '@id': ORG_ID }, mainEntity: { '@id': ORG_ID } }), organization()];
    case 'contact':
      return [webPage('ContactPage', route, `Contact ${SITE_NAME}`, { about: { '@id': ORG_ID }, mainEntity: { '@id': ORG_ID } }), organization()];
    case 'coursesHub': {
      const listed = COURSES.filter((c) => c.published);
      return [
        webPage('CollectionPage', route, `${COURSES_HUB.titleLine1} ${COURSES_HUB.titleLine2}`, {
          about: { '@id': ORG_ID },
          mainEntity: {
            '@type': 'ItemList',
            numberOfItems: listed.length,
            itemListElement: listed.map((c, i) => ({ '@type': 'ListItem', position: i + 1, url: absoluteUrl(coursePath(c)), name: `${c.titleLine1} ${c.titleLine2}` })),
          },
        }),
        organization(),
      ];
    }
    default:
      return [];
  }
}

/** JSON-LD document for a route, or null for non-indexable routes. */
export function structuredDataFor(route: RouteSeo): JsonLd | null {
  if (!route.public || !route.robots.startsWith('index')) return null;
  if (route.path === '/') return { '@context': 'https://schema.org', '@graph': [organization(), website()] };
  const extra: JsonLd[] = route.course
    ? course(route)
    : route.post
      ? [blogPosting(route)].filter((x): x is JsonLd => x !== null)
      : route.blogIndex
        ? [blog(route)]
        : route.blogCategoryPage
          ? [blogCategoryPage(route)]
          : [];
  const graph = [breadcrumb(route), ...extra, ...sitePage(route)];
  return { '@context': 'https://schema.org', '@graph': graph };
}

/** Serialise for embedding in <script type="application/ld+json"> (escapes '<'). */
export const serializeJsonLd = (data: JsonLd) => JSON.stringify(data).replace(/</g, '\\u003c');

export const JSON_LD_ID = 'structured-data';
