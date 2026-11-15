/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * TopQ Academy - Certifications Component (#certifications)
 * "Industry-Recognized Certifications": third-party certification pathways
 * students can prepare for, shown as premium credential documents.
 *
 * Desktop (lg+, motion allowed): the section pins while the visitor scrolls.
 * Four credentials from four different providers fly in as a tilted stack,
 * then fan out in 3D. Fully scrubbed, so scrolling up reverses it.
 * Smaller screens / reduced motion: a swipeable row of credentials that
 * deal in on scroll.
 *
 * TopQ Academy does not issue these certifications; see the disclaimer.
 */

import React, { useLayoutEffect, useRef } from 'react';
import { Award } from 'lucide-react';
import { gsap, prefersReducedMotion } from '../lib/anim';
import { CERTIFICATIONS, PROVIDERS, ProviderLogo, type Certification, type Provider } from '../data/certifications';

const CARD_W = 290;

/** One certification per provider, shown together as a single set. */
const ITEMS = CERTIFICATIONS.map((cert) => ({
  cert,
  provider: PROVIDERS.find((p) => p.id === cert.provider)!,
})).filter((x) => Boolean(x.provider));

const CertDoc: React.FC<{ cert: Certification; provider: Provider }> = ({ cert, provider }) => (
  <article className="cert-doc" tabIndex={0} aria-label={`${cert.name}, ${cert.level}, by ${provider.name}`}>
    <div className="cert-frame">
      <header className="cert-head">
        <span className="cert-logo">
          <ProviderLogo provider={provider} height={22} />
        </span>
        <span className="cert-pathway">
          Preparation pathway
        </span>
      </header>

      <div className="cert-level">
        <span className="cert-level-rule" aria-hidden="true" />
        {cert.level}
      </div>
      <h4 className="cert-name">{cert.name}</h4>
      <p className="cert-desc">{cert.desc}</p>

      <footer className="cert-foot">
        <span className="cert-provider">{provider.name}</span>
        {cert.code && <span className="cert-code">{cert.code}</span>}
        <span className="cert-seal" aria-hidden="true">
          <Award className="w-4 h-4" />
        </span>
      </footer>
    </div>
    <span className="cert-sweep" aria-hidden="true" />
  </article>
);

export const Certifications: React.FC = () => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    const stage = stageRef.current;
    if (!section || !stage) return;
    const reduced = prefersReducedMotion();
    const mm = gsap.matchMedia();

    /* ---------- desktop: pinned, scrubbed credential sequence ---------- */
    mm.add('(min-width: 1024px)', () => {
      if (reduced) return;
      section.classList.add('is-pinned-mode');
      const slots = gsap.utils.toArray<HTMLElement>('.cert-slot', stage);
      const spread = () => Math.min(210, (stage.clientWidth - CARD_W) / 3);
      gsap.set(slots, { autoAlpha: 0, transformPerspective: 1400, transformOrigin: '50% 90%' });

      const tl = gsap.timeline({
        defaults: { ease: 'power3.inOut' },
        scrollTrigger: {
          trigger: section,
          start: 'center center', // section is shorter than the viewport: pin it centred
          end: () => `+=${window.innerHeight * 1.3}`,
          pin: true,
          scrub: 0.8,
          invalidateOnRefresh: true,
        },
      });

      const mid = (slots.length - 1) / 2;
      slots.forEach((s, j) => {
        const d = j - mid; // -1.5 .. 1.5
        // fly in to a tilted stack
        tl.fromTo(
          s,
          { x: d * 30, y: 460, rotation: d * 14 - 6, rotationX: 48, scale: 0.86, autoAlpha: 0 },
          { x: d * 8, y: -j * 7, rotation: d * 3.5 - 2, rotationX: 14, rotationY: 0, scale: 1, autoAlpha: 1, duration: 1, ease: 'power3.out' },
          j * 0.14
        );
        // fan out
        tl.to(
          s,
          { x: () => d * spread(), y: d * d * 16, rotation: d * 5.5, rotationY: d * -10, rotationX: 0, duration: 1 },
          1.2
        );
      });
      tl.to({}, { duration: 0.6 }); // hold the fan briefly before unpinning

      return () => section.classList.remove('is-pinned-mode');
    });

    /* ---------- smaller screens / reduced motion: deal in per group ---------- */
    mm.add('(max-width: 1023px)', () => {
      if (reduced) return;
      gsap.fromTo(
        gsap.utils.toArray<HTMLElement>('.cert-slot', stage),
        { autoAlpha: 0, y: 50, rotation: (i: number) => (i % 2 ? 4 : -4) },
        {
          autoAlpha: 1,
          y: 0,
          rotation: 0,
          duration: 0.8,
          ease: 'back.out(1.4)',
          stagger: 0.12,
          scrollTrigger: { trigger: stage, start: 'top 82%', toggleActions: 'play none none reverse' },
        }
      );
    });

    return () => mm.revert();
  }, []);

  return (
    <section ref={sectionRef} id="certifications" className="cert-section relative" aria-labelledby="cert-title">
      <div className="cert-inner max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Copy column */}
        <div className="cert-copy">
          <div className="font-mono text-[11px] font-semibold uppercase tracking-[0.24em] text-accent">Certifications</div>
          <h2 id="cert-title" className="mt-4 font-display text-4xl sm:text-5xl lg:text-[3.3rem] font-bold leading-[1.02] tracking-[-0.035em] text-ink">
            Industry-Recognized <span className="text-aurora">Certifications</span>
          </h2>
          <p className="mt-5 text-base sm:text-lg text-ink-muted font-medium leading-relaxed max-w-md">
            Build expertise. Validate your skills. Stand out in the AI industry.
          </p>
        </div>

        {/* Credential stage */}
        <div ref={stageRef} className="cert-stage" role="list" aria-label="Certification pathways from four providers">
          <div className="cert-group">
            <div className="cert-row">
              {ITEMS.map(({ provider, cert }, i) => (
                <div
                  key={cert.name}
                  className="cert-slot"
                  role="listitem"
                  style={{ zIndex: 10 - Math.round(Math.abs(i - (ITEMS.length - 1) / 2) * 2) }}
                >
                  <CertDoc cert={cert} provider={provider} />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Certifications;
