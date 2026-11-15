/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * TopQ Academy - NewsletterFan Component
 * "Rise in AI-related jobs" as a spread of miniature research newsletters.
 *
 * - Each item renders as a snippet of the outlet's own article page: site
 *   header with a typeset nameplate in that outlet's style, breadcrumb,
 *   headline, standfirst, date and a link to the real article.
 * - Desktop/tablet: cards start as a tight, slightly rotated stack and fan out
 *   into an arc, scrubbed to scroll (reverses smoothly on scroll-up). Spread
 *   and rotation scale down on narrower screens.
 * - Mobile: a swipeable snap row instead of the fan.
 * - Reduced motion: the fan is shown already open, no scrubbing.
 */

import React, { useLayoutEffect, useRef } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { gsap, prefersReducedMotion } from '../lib/anim';

/** Outlet whose article-page look the card reproduces (typeset, no logo files). */
export type NewsSite =
  | 'deccan-herald'
  | 'business-today'
  | 'free-press-journal'
  | 'outlook-business'
  | 'telangana-today'
  | 'storyboard18';

export interface NewsletterItem {
  site: NewsSite;
  /** Publication name (accessible label + nameplate text) */
  org: string;
  /** Breadcrumb trail as shown on the outlet's article page */
  section: string[];
  /** Exact published headline */
  title: string;
  /** Short standfirst */
  summary: string;
  /** Publication date as printed, if known */
  date?: string;
  /** Link to the published article */
  url?: string | null;
}

const CARD_W = 300;

/** Nameplate in the outlet's own header style. */
const Nameplate: React.FC<{ site: NewsSite; org: string }> = ({ site, org }) => {
  switch (site) {
    case 'deccan-herald':
      return (
        <span className="np-dh">
          <span className="np-dh-mark">DH</span>
          <span className="np-dh-name">DECCAN HERALD</span>
        </span>
      );
    case 'storyboard18':
      return (
        <span className="np-sb18">
          storyboard<span>18</span>
        </span>
      );
    case 'business-today':
      return <span className="np-bt">BUSINESS TODAY</span>;
    default:
      return <span className={`np-${site}`}>{org}</span>;
  }
};

const NewsletterCard: React.FC<{ item: NewsletterItem }> = ({ item }) => (
  <article tabIndex={0} aria-label={`${item.org}: ${item.title}`} className={`nl-card site-${item.site}`}>
    {/* Website header */}
    <header className="nl-site-head">
      <span className="nl-burger" aria-hidden="true">
        <i />
        <i />
        <i />
      </span>
      <Nameplate site={item.site} org={item.org} />
      <span className="nl-search" aria-hidden="true" />
    </header>

    {/* Breadcrumb */}
    <nav className="nl-crumbs" aria-label="Section">
      {item.section.map((c, i) => (
        <React.Fragment key={c + i}>
          {i > 0 && <span className="nl-crumb-sep">/</span>}
          <span>{c}</span>
        </React.Fragment>
      ))}
    </nav>

    <div className="nl-body">
      <h4 className="nl-headline">{item.title}</h4>
      <p className="nl-summary">{item.summary}</p>
    </div>

    <footer className="nl-foot">
      <span className="truncate">{item.date ?? item.org}</span>
      {item.url && (
        <a href={item.url} target="_blank" rel="noopener noreferrer" className="nl-read">
          Read article <ArrowUpRight className="w-3 h-3" />
        </a>
      )}
    </footer>
  </article>
);

export const NewsletterFan: React.FC<{ items: NewsletterItem[] }> = ({ items }) => {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const n = items.length;

  useLayoutEffect(() => {
    const stage = stageRef.current;
    if (!stage || n === 0) return;

    const mid = (n - 1) / 2;
    const reduced = prefersReducedMotion();
    const mm = gsap.matchMedia();

    // Fan only from 640px up; below that the CSS snap row takes over.
    mm.add('(min-width: 640px)', () => {
      const slots = gsap.utils.toArray<HTMLElement>(stage.querySelectorAll('.nl-slot'));
      const isTablet = () => window.innerWidth < 1024;

      /** Card scale: a little smaller on tablet so the fan stays readable. */
      const scale = () => (isTablet() ? 0.86 : 1);
      const maxRot = () => (isTablet() ? 9 : 15);

      /** Horizontal step between cards, bounded so the tilted outer cards stay on the page band. */
      const spread = () => {
        const max = isTablet() ? 150 : 228;
        const w = CARD_W * scale();
        const h = 330 * scale();
        const rad = (maxRot() * Math.PI) / 180;
        // half-width + how far the top corner swings out when rotated about the base
        const overhang = (w / 2) * Math.cos(rad) + h * 0.92 * Math.sin(rad);
        const room = Math.min(window.innerWidth, 1440) - 2 * (overhang + 36);
        return Math.max(40, Math.min(max, room / (2 * Math.max(1, (n - 1) / 2))));
      };

      // Open (fanned) pose for card i
      const open = (i: number) => {
        const d = i - mid;
        const t = mid === 0 ? 0 : d / mid; // -1 .. 1
        return {
          x: d * spread(),
          y: Math.abs(t) ** 2 * (isTablet() ? 26 : 44),
          rotation: t * maxRot(),
          rotationX: 0,
          scale: scale(),
        };
      };
      // Closed (stacked) pose: tight pile, each card nudged and tilted a little
      const closed = (i: number) => {
        const d = i - mid;
        return {
          x: d * 9,
          y: Math.abs(d) * -5,
          rotation: d * 4.5 - 3,
          rotationX: 12,
          scale: scale() * 0.96,
        };
      };

      if (reduced) {
        slots.forEach((s, i) => gsap.set(s, open(i)));
        return;
      }

      gsap.set(slots, { transformPerspective: 1400, transformOrigin: '50% 92%' });
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: stage,
          start: 'top 85%',
          end: 'center 50%',
          scrub: 0.9,
          invalidateOnRefresh: true,
        },
      });
      slots.forEach((s, i) => {
        // Outer cards travel furthest, so they start a touch earlier
        const order = Math.abs(i - mid);
        tl.fromTo(
          s,
          { x: () => closed(i).x, y: () => closed(i).y, rotation: () => closed(i).rotation, rotationX: () => closed(i).rotationX, scale: () => closed(i).scale },
          { x: () => open(i).x, y: () => open(i).y, rotation: () => open(i).rotation, rotationX: 0, scale: () => open(i).scale, ease: 'power2.inOut', duration: 1 },
          (mid - order) * 0.08
        );
      });
    });

    return () => mm.revert();
  }, [n]);

  const mid = (n - 1) / 2;

  return (
    <div ref={stageRef} className="nl-stage" role="list" aria-label="Research newsletters on AI and jobs">
      {items.map((item, i) => (
        <div
          key={`${item.org}-${i}`}
          role="listitem"
          className="nl-slot"
          // centre card on top, falling off towards the edges
          style={{ zIndex: 10 + Math.round(n - Math.abs(i - mid) * 2) }}
        >
          <NewsletterCard item={item} />
        </div>
      ))}
    </div>
  );
};

export default NewsletterFan;
