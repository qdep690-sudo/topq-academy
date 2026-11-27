/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * TopQ Academy - deferred work
 * Runs non-essential work (the 3D hero scene, smooth scrolling, route
 * prefetching) only after the page has loaded and the main thread is idle,
 * so it never competes with the first paint of the page's text.
 */

type Cancel = () => void;

/**
 * Calls `fn` once the window `load` event has fired and the browser is idle
 * (or after `timeout` ms of waiting for idle). Returns a cancel function.
 */
export const whenIdle = (fn: () => void, { timeout = 1500, afterLoad = true }: { timeout?: number; afterLoad?: boolean } = {}): Cancel => {
  let cancelled = false;
  let idleId = 0;
  let timerId = 0;

  const schedule = () => {
    if (cancelled) return;
    if (typeof window.requestIdleCallback === 'function') {
      idleId = window.requestIdleCallback(() => !cancelled && fn(), { timeout });
    } else {
      timerId = window.setTimeout(() => !cancelled && fn(), 200);
    }
  };

  const onLoad = () => schedule();
  if (!afterLoad || document.readyState === 'complete') schedule();
  else window.addEventListener('load', onLoad, { once: true });

  return () => {
    cancelled = true;
    window.removeEventListener('load', onLoad);
    if (idleId && typeof window.cancelIdleCallback === 'function') window.cancelIdleCallback(idleId);
    if (timerId) window.clearTimeout(timerId);
  };
};
