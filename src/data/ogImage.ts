/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * TopQ Academy - social preview (Open Graph / Twitter) image type.
 * Plain data (no JSX/React) so the build-time prerender script can import it.
 *
 * To give a course or blog post its own preview, add a real 1200x630 image
 * under public/ and set `ogImage` on that entry. The build checks that the
 * file exists; pages without one use the site default (public/og-image.png).
 */

export interface OgImage {
  /** Site-relative path of a file in public/, e.g. '/og/generative-ai-agents.png'. */
  src: string;
  width: number;
  height: number;
  alt: string;
}
