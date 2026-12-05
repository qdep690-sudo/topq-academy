/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * TopQ Academy - WebGL capability check
 * The cinematic 3D scenes only mount when WebGL is available; otherwise the
 * site falls back to its CSS/2D presentation.
 */

import { isCoarsePointer, isLowPowerDevice } from '../lib/device';

let cached: boolean | null = null;

/**
 * Cheap check for first render: does the browser ship WebGL at all? Creating a
 * real context (canUseWebGL) blocks the main thread for a few hundred ms while
 * the GPU process starts, so the hero no longer does that before its first
 * paint; if the scene's own context then fails, the hero falls back (see
 * HeroSection's SceneBoundary).
 */
export const mayHaveWebGL = (): boolean =>
  typeof window !== 'undefined' && ('WebGL2RenderingContext' in window || 'WebGLRenderingContext' in window);

/** Full check: actually creates (and releases) a context. Expensive; avoid on the critical path. */
export const canUseWebGL = (): boolean => {
  if (cached !== null) return cached;
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    cached = Boolean(window.WebGLRenderingContext && gl);
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
  } catch {
    cached = false;
  }
  return cached;
};

/** Lighter rendering (no post-processing, fewer particles) on small or low-power devices. */
export const isLowPower = (): boolean => window.innerWidth < 1024 || isLowPowerDevice() || isCoarsePointer();
