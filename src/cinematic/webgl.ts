/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * TopQ Academy - WebGL capability check
 * The cinematic 3D scenes only mount when WebGL is available; otherwise the
 * site falls back to its CSS/2D presentation.
 */

let cached: boolean | null = null;

export const canUseWebGL = (): boolean => {
  if (cached !== null) return cached;
  try {
    const canvas = document.createElement('canvas');
    cached = Boolean(window.WebGLRenderingContext && (canvas.getContext('webgl2') || canvas.getContext('webgl')));
  } catch {
    cached = false;
  }
  return cached;
};

/** Lighter rendering (no post-processing, fewer particles) on small or low-power devices. */
export const isLowPower = (): boolean =>
  window.innerWidth < 1024 || (navigator.hardwareConcurrency ?? 8) <= 4 || window.matchMedia('(pointer: coarse)').matches;
