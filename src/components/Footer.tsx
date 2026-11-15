/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * TopQ Academy - Footer Component
 * Inverted editorial footer: CTA banner, four link columns, preserved
 * contact details and legal links, and a giant TopQacademY wordmark whose
 * letters rise into place, scrubbed to scroll.
 */

import React, { useLayoutEffect, useRef } from 'react';
import { ArrowRight, MapPin, Phone, Mail } from 'lucide-react';
import { Reveal, gsap, prefersReducedMotion } from '../lib/anim';
import { BrandLogo, BRAND_ORANGE } from './BrandLogo';
import { useGoToSection } from '../lib/sectionNav';

interface FooterProps {
  onOpenGuidance: () => void;
  onExploreTracks: () => void;
}

const LINK_COLUMNS: { title: string; links: { label: string; href: string }[] }[] = [
  {
    title: 'Programs',
    links: [
      { label: 'Gen AI & Large Language Models', href: '#tracks' },
      { label: 'Autonomous Multi-Agent Systems', href: '#tracks' },
      { label: 'Enterprise RAG & Vector Databases', href: '#tracks' },
      { label: 'Full-Stack Cloud Engineering', href: '#tracks' },
      { label: 'Applied Data Science & ML', href: '#tracks' },
    ],
  },
  {
    title: 'Resources',
    links: [
      { label: 'Placement Desk & Salaried Roles', href: '#placement' },
      { label: 'AI Research Reports & Surveys', href: '#ai-impact' },
      { label: 'Mysore Campus Tour', href: '#contact' },
      { label: 'Student FAQs', href: '#faq' },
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

export const Footer: React.FC<FooterProps> = ({ onOpenGuidance, onExploreTracks }) => {
  const goToSection = useGoToSection();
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
        {/* CTA banner */}
        <Reveal className="flex flex-col lg:flex-row items-start lg:items-end justify-between gap-8 border-b border-white/10 pb-14">
          <div className="space-y-3 text-left max-w-xl">
            <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.22em] opacity-60">
              Next Cohort · Mysore &amp; Online
            </span>
            <h3 className="font-display text-3xl sm:text-5xl font-bold leading-[1.08] tracking-tight">
              Elevate Your Career with{' '}
              <span className="text-aurora">TopQ Academy</span>
            </h3>
            <p className="text-[0.8125rem] sm:text-sm opacity-70 leading-relaxed">
              Join the next cohort in Mysore or Online. Scholarships and
              corporate fee waivers open now.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              onClick={onExploreTracks}
              className="btn border border-white/25 text-[color:inherit] hover:border-white/60 hover:-translate-y-0.5"
            >
              Explore All Tracks
            </button>
            <button onClick={onOpenGuidance} className="btn btn-accent">
              <span>Get Guidance</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </Reveal>

        {/* Columns */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 text-left text-xs">
          {/* Brand info */}
          <div className="space-y-4">
            <BrandLogo size={38} />
            <p className="leading-relaxed opacity-65">
              Building production-grade Generative AI, autonomous agents, and
              modern software skills.
            </p>
            <div className="space-y-2 pt-1 text-[11px]">
              <div className="flex items-center gap-2 opacity-80">
                <MapPin className="w-3.5 h-3.5 text-[var(--accent-2)] shrink-0" />
                <span>1st main, Saraswathipuram, Mysore, KA 570009</span>
              </div>
              <div className="flex items-center gap-2 opacity-80">
                <Phone className="w-3.5 h-3.5 text-[var(--accent-2)] shrink-0" />
                <span>+91 99845042209</span>
              </div>
              <div className="flex items-center gap-2 opacity-80">
                <Mail className="w-3.5 h-3.5 text-[var(--accent-2)] shrink-0" />
                <span>topqacademy@gmail.com</span>
              </div>
            </div>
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
                        href={`/${link.href}`}
                        onClick={(e) => {
                          e.preventDefault();
                          goToSection(link.href.slice(1));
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
