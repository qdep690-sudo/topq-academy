/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * TopQ Academy - Footer Component
 * Inverted editorial footer: brand + tappable contact details (maps, dialer,
 * mail), link columns for what is on the site today, legal links, and a
 * giant TopQacademY wordmark whose letters rise into place, scrubbed to scroll.
 */

import React, { useLayoutEffect, useRef } from 'react';
import { MapPin, Phone, Mail } from 'lucide-react';
import { gsap, prefersReducedMotion } from '../lib/anim';
import { BrandLogo, BRAND_ORANGE } from './BrandLogo';
import { useGoHome, useGoToSection } from '../lib/sectionNav';
import { useRouter } from '../lib/router';

interface FooterProps {
  onOpenGuidance: () => void;
  onExploreTracks: () => void;
}

/** Contact details, each opening the right app: maps, dialer, mail. */
const ADDRESS = '1st main, Saraswathipuram, Mysore, KA 570009';
const PHONE_DISPLAY = '+91 99845042209';
const EMAIL = 'topqacademy@gmail.com';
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

/**
 * Links: `#id` = homepage section, `/path#id` = section on another page,
 * `/path` = page. '#' alone = no page yet (shown as plain text).
 */
const LINK_COLUMNS: { title: string; links: { label: string; href: string }[] }[] = [
  {
    // the learning pathways on the site today
    title: 'Programs',
    links: [
      { label: 'GenAI & Agents', href: '#tracks' },
      { label: 'AI & ML Engineer', href: '#tracks' },
      { label: 'Data Science & Data Engineer', href: '#tracks' },
    ],
  },
  {
    title: 'Resources',
    links: [
      { label: 'Gen AI Systems & Agent Pipelines', href: '#gen-ai' },
      { label: 'The TopQ Advantage', href: '#placement' },
      { label: 'Certifications', href: '#certifications' },
      { label: 'AI Job Market Research', href: '#ai-impact' },
      { label: 'Alumni Network', href: '#alumni' },
      { label: 'Placement Desk', href: '/placementdesk' },
      { label: 'Student FAQs', href: '/placementdesk#faq' },
    ],
  },
  {
    title: 'Legal & Policy',
    links: [
      { label: 'Privacy Policy', href: '#' },
      { label: 'Terms of Enrollment', href: '#' },
      { label: 'Placement Guarantee Terms', href: '#' },
      { label: 'Student Code of Conduct', href: '#' },
      { label: 'Refund & Deferral Policy', href: '#' },
    ],
  },
];

/**
 * Mixed-type wordmark: the lowercase run is set in the bold brand sans,
 * the two capitals (Q, Y) switch to an italic display serif — font, case
 * and colour all change together on the accent letters.
 */
const WORDMARK = 'TopQacademY'.split('').map((ch, i) => {
  const accent = ch === 'Q' || ch === 'Y';
  return {
    ch,
    color: ch === 'Q' ? BRAND_ORANGE : 'currentColor',
    className: i === 0 ? 'wm-sans' : accent ? 'wm-serif' : 'wm-sans',
  };
});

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
    const ro = new ResizeObserver(fit);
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
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 text-left text-xs">
          {/* Brand info */}
          <div className="space-y-4">
            <a
              href="/"
              aria-label="TopQ Academy home"
              onClick={(e) => {
                e.preventDefault();
                goHome();
              }}
              className="inline-block rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-2)]"
            >
              <BrandLogo size={38} />
            </a>
            <p className="leading-relaxed opacity-65">
              Building production-grade Generative AI, autonomous agents, and
              modern software skills.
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

        {/* Giant TopQacademY wordmark — rises into place on scroll */}
        <Wordmark />

        {/* Bottom line */}
        <div className="pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] opacity-55 sm:pr-48">
          <div>© {new Date().getFullYear()} TopQ Academy. All rights reserved.</div>
          <div>Built with precision for modern AI engineers.</div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
