/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * TopQ Academy - device capability tier
 * Screen width alone says little about how fast a device is (a 1366px laptop
 * can be slower than a phone), so the tier also looks at CPU cores, memory,
 * Data Saver and the pointer. The 3D scene additionally adapts to its measured
 * frame rate (BrandRevealScene's PerformanceMonitor).
 *
 * <html class="perf-lite"> (set in main.tsx before the first render) lets CSS
 * pick cheaper versions of a few expensive effects, such as smaller
 * backdrop-blur radii on the fixed navbar and floating buttons, which are
 * re-blurred on every scroll frame.
 */

type NavigatorExtras = Navigator & {
  deviceMemory?: number;
  connection?: { saveData?: boolean };
};

/** Fewer than ~6 cores, ≤4 GB of memory or Data Saver: treat as a low-power device. */
export const isLowPowerDevice = (): boolean => {
  if (typeof window === 'undefined') return false;
  const nav = navigator as NavigatorExtras;
  const cores = nav.hardwareConcurrency ?? 8;
  const memory = nav.deviceMemory ?? 8;
  return cores <= 4 || memory <= 4 || nav.connection?.saveData === true;
};

/** Touch-first device (phones, most tablets). */
export const isCoarsePointer = (): boolean =>
  typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches;

/** Marks the document for the CSS fallbacks above. */
export const applyPerfClass = () => {
  if (typeof document === 'undefined') return;
  document.documentElement.classList.toggle('perf-lite', isLowPowerDevice() || isCoarsePointer());
};
