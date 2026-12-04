/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * TopQ Academy - pause decorative animation in sections that are off screen
 *
 * The homepage runs many endless CSS animations (pings, shimmers, node pulses,
 * card sweeps, flowing wires) and SVG SMIL motion. The browser keeps ticking
 * them while they are scrolled away, which cost a style recalculation and a
 * repaint every frame. One shared IntersectionObserver marks each registered
 * section with [data-offscreen] while it is far from the viewport: CSS
 * (index.css) pauses its animations and SMIL time is paused on its SVGs.
 * Nothing is hidden or removed; animations resume where they were, ~200px
 * before the section scrolls back into view.
 */

let observer: IntersectionObserver | null = null;

const setOffscreen = (el: Element, off: boolean) => {
  if (off) el.setAttribute('data-offscreen', '');
  else el.removeAttribute('data-offscreen');
  el.querySelectorAll('svg').forEach((svg) => {
    // only the outermost <svg> is a SMIL time container; nested ones follow it
    if (svg.ownerSVGElement) return;
    if (off) svg.pauseAnimations();
    else svg.unpauseAnimations();
  });
};

const getObserver = () =>
  (observer ??= new IntersectionObserver(
    (entries) => entries.forEach((e) => setOffscreen(e.target, !e.isIntersecting)),
    { rootMargin: '200px 0px' }
  ));

/** Starts watching `el`; returns the cleanup. */
export const pauseWhenOffscreen = (el: Element): (() => void) => {
  if (typeof IntersectionObserver === 'undefined') return () => {};
  const io = getObserver();
  io.observe(el);
  return () => {
    io.unobserve(el);
    el.removeAttribute('data-offscreen');
  };
};
