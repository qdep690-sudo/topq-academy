/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * TopQ Academy - Footer Component
 * Inverted editorial footer: brand + tappable contact details (maps, dialer,
 * mail), link columns for what is on the site today, legal links, and a
 * giant TOPqAcademy wordmark whose letters rise into place, scrubbed to scroll.
 */

import React, { useLayoutEffect, useRef } from 'react';
import { MapPin, Phone, Mail, Instagram, Facebook } from 'lucide-react';
import { gsap, prefersReducedMotion } from '../lib/anim';
import { BrandLogo, BRAND_ORANGE, LOGO_FULL_PNG, LOGO_FULL_SVG, LOGO_FULL_LIGHT_PNG } from './BrandLogo';
import { useGoHome, useGoToSection } from '../lib/sectionNav';
import { useRouter } from '../lib/router';
import { ACADEMY_SUMMARY, ADDRESS, PHONE_DISPLAY, EMAIL, INSTAGRAM_URL, FACEBOOK_URL, WHATSAPP_URL } from '../data/contact';
import { WhatsAppGlyph } from './WhatsAppButton';
import { publishedCourseHref } from './CourseTracks';
import { findLegalPage } from '../data/legal';
import { ADMISSIONS, TRAINERS_PAGE } from '../data/sitePages';

/** A legal page's link once it is published (drafts on the dev server only), else '#' (plain text). */
const legalHref = (path: string) => {
  const page = findLegalPage(path);
  return page && (page.published || import.meta.env.DEV) ? page.path : '#';
};

interface FooterProps {
  onOpenGuidance: () => void;
  onExploreTracks: () => void;
}

/** Contact details, each opening the right app: maps, dialer, mail. */
const CONTACTS = [
  {
    icon: MapPin,
    label: ADDRESS,
    href: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`TopQ Academy, ${ADDRESS}`)}`,
    external: true,
  },
  { icon: Phone, label: PHONE_DISPLAY, href: `tel:${PHONE_DISPLAY.replace(/\s+/g, '')}`, external: false },
  { icon: Mail, label: EMAIL, href: `mailto:${EMAIL}`, external: false },
];

/** Social profiles; an entry with an empty URL (not set yet) is not shown. */
const SOCIALS: { label: string; href: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { label: 'Instagram', href: INSTAGRAM_URL, icon: Instagram },
  { label: 'WhatsApp', href: WHATSAPP_URL, icon: WhatsAppGlyph },
  { label: 'Facebook', href: FACEBOOK_URL, icon: Facebook },
].filter((s) => s.href);

/**
 * Links: `#id` = homepage section, `/path#id` = section on another page,
 * `/path` = page. '#' alone = no page yet (shown as plain text).
 */
const LINK_COLUMNS: { title: string; links: { label: string; href: string }[] }[] = [
  {
    // the learning pathways on the site today: each links to its course page
    // as soon as that course is published (src/data/courses.ts)
    title: 'Programs',
    links: [
      { label: 'GenAI & Agents', href: publishedCourseHref('GenAI & Agents') ?? '/genai' },
      { label: 'AI & ML Engineer', href: publishedCourseHref('AI & ML Engineer') ?? '#tracks' },
      { label: 'Data Science & Data Engineer', href: publishedCourseHref('Data Science & Data Engineer') ?? '#tracks' },
      { label: 'All Courses', href: '/courses' },
      // drafts until the academy supplies the details (src/data/sitePages.ts)
      ...(ADMISSIONS.published ? [{ label: 'Fees & Admissions', href: ADMISSIONS.path }] : []),
    ],
  },
  {
    title: 'Academy',
    links: [
      { label: 'About TopQ Academy', href: '/about' },
      ...(TRAINERS_PAGE.published ? [{ label: 'Trainers & Mentors', href: TRAINERS_PAGE.path }] : []),
      { label: 'Placement Desk', href: '/placementdesk' },
      { label: 'Contact Us', href: '/contact' },
    ],
  },
  {
    title: 'Resources',
    links: [
      { label: 'Gen AI Systems & Agent Pipelines', href: '#gen-ai' },
      { label: 'The TopQ Advantage', href: '#placement' },
      { label: 'Certifications', href: '#certifications' },
      { label: 'AI Job Market Research', href: '/aiimpact' }, // dedicated page (crawlable link)
      { label: 'Blog & Career Guides', href: '/blog' },
      { label: 'Alumni Network', href: '#alumni' },
      { label: 'Student FAQs', href: '/placementdesk#faq' },
    ],
  },
  {
    title: 'Legal & Policy',
    links: [
      // Linked once reviewed and published (src/data/legal.ts)
      { label: 'Privacy Policy', href: legalHref('/privacy-policy') },
      { label: 'Terms & Conditions', href: legalHref('/terms') },
    ],
  },
];

/**
 * Wordmark set entirely in the logo's bold brand sans (Poppins Bold),
 * spelled like the logo, with the q in brand orange.
 */
const WORDMARK = 'TOPqAcademy'.split('').map((ch) => ({
  ch,
  color: ch === 'q' ? BRAND_ORANGE : 'currentColor',
  className: 'wm-sans',
}));

/** Oversized wordmark sized to span its container exactly. */
const Wordmark: React.FC = () => {
  const boxRef = useRef<HTMLDivElement | null>(null);
  const textRef = useRef<HTMLDivElement | null>(null);

  // Fit: font-size so the word's width equals the container width.
  useLayoutEffect(() => {
    const box = boxRef.current;
    const text = textRef.current;
    if (!box || !text) return;

    const fit = () => {
      text.style.fontSize = '100px';
      const w = text.scrollWidth;
      if (w > 0) text.style.fontSize = `${(box.clientWidth / w) * 100}px`;
    };
    fit();
    document.fonts?.ready.then(fit);
    // Refit only on width changes: fit() itself changes the box's height, and
    // reacting to that re-triggers the observer ("ResizeObserver loop" error).
    let lastWidth = box.clientWidth;
    const ro = new ResizeObserver(() => {
      const width = box.clientWidth;
      if (width === lastWidth) return;
      lastWidth = width;
      fit();
    });
    ro.observe(box);
    return () => ro.disconnect();
  }, []);

  // Scroll-scrubbed rise: each letter slides up out of the baseline mask.
  useLayoutEffect(() => {
    const box = boxRef.current;
    if (!box || prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        box.querySelectorAll('[data-letter]'),
        { yPercent: 135 },
        {
          yPercent: 0,
          ease: 'none',
          stagger: 0.06,
          scrollTrigger: {
            trigger: box,
            start: 'top bottom',
            end: 'bottom bottom',
            scrub: 0.8,
          },
        }
      );
    }, box);
    return () => ctx.revert();
  }, []);

  return (
    <div ref={boxRef} aria-hidden="true" className="select-none pointer-events-none">
      <div
        ref={textRef}
        className="footer-wordmark whitespace-nowrap inline-flex items-baseline overflow-hidden"
      >
        {WORDMARK.map(({ ch, color, className }, i) => (
          <span key={i} data-letter className={`inline-block ${className}`} style={{ color }}>
            {ch}
          </span>
        ))}
      </div>
    </div>
  );
};

export const Footer: React.FC<FooterProps> = () => {
  const goToSection = useGoToSection();
  const goHome = useGoHome();
  const { navigate } = useRouter();
  return (
    <footer
      className="relative z-10 panel-invert grain overflow-hidden mt-20"
      style={{ background: 'color-mix(in srgb, var(--invert-bg) 88%, transparent)' }}
    >
      {/* Aurora ornaments */}
      <div
        aria-hidden="true"
        className="absolute -top-40 right-0 w-[32rem] h-[32rem] rounded-full opacity-15 blur-3xl pointer-events-none"
        style={{ background: 'radial-gradient(circle, var(--accent) 0%, transparent 60%)' }}
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 sm:pt-20 pb-28 sm:pb-10 space-y-14">
        {/* Columns */}
        <div className="grid grid-cols-1 md:grid-cols-4 lg:grid-cols-5 gap-10 text-left text-xs">
          {/* Brand info (full width on tablets, first column on desktop) */}
          <div className="space-y-4 md:col-span-4 lg:col-span-1">
            <a
              href="/"
              aria-label="TopQ Academy home"
              onClick={(e) => {
                e.preventDefault();
                goHome();
              }}
              className="inline-block rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-2)]"
            >
              <BrandLogo size={38} tone="light" />
            </a>
            <p className="text-[11px] opacity-65">
              Download logo:{' '}
              <a href={LOGO_FULL_PNG} download="topq-academy-logo.png" className="underline underline-offset-2 hover:text-[var(--accent-2)]">PNG</a>
              {' · '}
              <a href={LOGO_FULL_SVG} download="topq-academy-logo.svg" className="underline underline-offset-2 hover:text-[var(--accent-2)]">SVG</a>
              {' · '}
              <a href={LOGO_FULL_LIGHT_PNG} download="topq-academy-logo-white-text.png" className="underline underline-offset-2 hover:text-[var(--accent-2)]">White text</a>
            </p>
            <p className="leading-relaxed opacity-65">
              {ACADEMY_SUMMARY}
            </p>
            <ul className="space-y-2 pt-1 text-[11px]">
              {CONTACTS.map(({ icon: Icon, label, href, external }) => (
                <li key={href}>
                  <a
                    href={href}
                    {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                    className="group inline-flex items-start gap-2 opacity-80 hover:opacity-100 hover:text-[var(--accent-2)] transition-all"
                  >
                    <Icon className="w-3.5 h-3.5 mt-px text-[var(--accent-2)] shrink-0" />
                    <span className="underline-offset-2 group-hover:underline">{label}</span>
                  </a>
                </li>
              ))}
            </ul>
            <ul className="flex items-center gap-2.5 pt-1" aria-label="TopQ Academy on social media">
              {SOCIALS.map(({ label, href, icon: Icon }) => (
                <li key={label}>
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`TopQ Academy on ${label}`}
                    title={label}
                    className="grid place-items-center w-9 h-9 rounded-full border border-white/15 opacity-80 hover:opacity-100 hover:text-[var(--accent-2)] hover:border-[var(--accent-2)] transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-2)]"
                  >
                    <Icon className="w-4 h-4" />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {LINK_COLUMNS.map((col) => (
            <div key={col.title} className="space-y-3">
              <h4 className="font-mono text-[10px] font-bold uppercase tracking-[0.22em] opacity-50">
                {col.title}
              </h4>
              <ul className="space-y-2">
                {col.links.map((link) => (
                  <li key={link.label}>
                    {link.href.length > 1 ? (
                      <a
                        href={link.href.startsWith('/') ? link.href : `/${link.href}`}
                        onClick={(e) => {
                          e.preventDefault();
                          const [path, id] = link.href.split('#');
                          if (id) goToSection(id, path || '/');
                          else navigate(path);
                        }}
                        className="opacity-75 hover:opacity-100 hover:text-[var(--accent-2)] transition-all"
                      >
                        {link.label}
                      </a>
                    ) : (
                      // Policy pages don't exist yet: shown as text, not a dead link
                      <span className="opacity-60">{link.label}</span>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Giant TOPqAcademy wordmark — rises into place on scroll */}
        <Wordmark />

        {/* Bottom line */}
        <div className="pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] opacity-55 sm:pr-48">
          <div>© {new Date().getFullYear()} TOPq Academy. All rights reserved.</div>
          <div>Built with precision for modern AI engineers.</div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
