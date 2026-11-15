/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * TopQ Academy - shared state for Scene 01 (the brand reveal)
 * GSAP timelines (intro + scroll) write plain numbers here; the 3D scene reads
 * them every frame in useFrame. Mutating this object never re-renders React.
 */

export interface ScreenAnchor {
  /** centre, in canvas pixels */
  x: number;
  y: number;
  /** width in canvas pixels */
  w: number;
}

export const brandState = {
  /** 0..1 progress of each intro beat, tweened by the hero's GSAP timeline */
  intro: {
    camera: 0, // opening dolly
    trail: 0, // orange light trail sweeping through the scene
    tile: 0, // the dark tile turns in from edge-on
    bowl: 0, // the trail draws the q's bowl
    stem: 0, // stem rises
    arrow: 0, // arrow fires up out of the stem
    burst: 0, // shock ring when the arrow lands
    welcome: 0, // "WELCOME TO TOPQ ACADEMY" letters flip up (then hold)
    welcomeOut: 0, // ...then recede into depth
    settle: 0, // the mark glides from centre stage up to its place above the headline
  },
  /** 0..1 scroll through the hero (desktop cinematic mode only) */
  scroll: 0,
  /** -1..1 pointer position over the hero */
  pointer: { x: 0, y: 0 },
  /**
   * Where things sit, in canvas pixels: `introLogo` + `title` frame the welcome
   * moment (centre stage); `logo` is the mark's resting place above the headline.
   */
  anchors: {
    introLogo: null as ScreenAnchor | null,
    logo: null as ScreenAnchor | null,
    title: null as ScreenAnchor | null,
  },
  /** canvas size in CSS pixels */
  canvas: { w: 1, h: 1 },
  /** true once the scene (incl. its font) has rendered its first frames */
  ready: false,
  /** called by the scene when it becomes ready */
  onReady: null as null | (() => void),
};

export const resetBrandState = () => {
  Object.keys(brandState.intro).forEach((k) => {
    brandState.intro[k as keyof typeof brandState.intro] = 0;
  });
  brandState.scroll = 0;
};
