/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * TOPq Academy - BrandLogo Component
 * Vector recreation of the TOPq mark: black rounded tile with the orange
 * "q" whose stem rises into an arrow, plus the TOPq wordmark.
 */

import React from 'react';

export const BRAND_ORANGE = '#FF6A13';
export const BRAND_BLACK = '#111111';

interface BrandMarkProps {
  size?: number;
  className?: string;
}

/** Public files for the mark, so people can save, copy or download it. */
export const LOGO_SVG = '/favicon.svg';
export const LOGO_PNG = '/logo-512.png';

/**
 * The square app-icon mark on its own. Rendered as an <img> of the public
 * SVG (not inline SVG) so the browser offers "Save image" / "Copy image".
 */
export const BrandMark: React.FC<BrandMarkProps> = ({ size = 36, className = '' }) => (
  <img
    src={LOGO_SVG}
    width={size}
    height={size}
    alt="TOPq Academy AI Training Institute logo"
    decoding="async"
    className={`shrink-0 ${className}`}
  />
);

/** Full logo (mark + "TOPq ACADEMY"), text outlined so it looks identical anywhere. */
export const LOGO_FULL_SVG = '/logo-full.svg'; // dark text, for light backgrounds
export const LOGO_FULL_PNG = '/logo-full.png';
export const LOGO_FULL_LIGHT_SVG = '/logo-full-light.svg'; // light text, for dark backgrounds
export const LOGO_FULL_LIGHT_PNG = '/logo-full-light.png';
/** Width / height of the full logo files. */
const FULL_ASPECT = 4.6584;

interface BrandLogoProps {
  /** Height of the logo in px. */
  size?: number;
  /** Show only the mark on very small screens. */
  compactOnMobile?: boolean;
  /** 'auto' follows the site theme; 'light' is for always-dark panels (footer). */
  tone?: 'auto' | 'light';
  className?: string;
}

/**
 * The complete logo as a real image, so "Save image" / "Copy image" captures
 * the whole thing (mark and wordmark), not just the icon.
 */
export const BrandLogo: React.FC<BrandLogoProps> = ({
  size = 36,
  compactOnMobile = false,
  tone = 'auto',
  className = '',
}) => {
  const full = (src: string, extra = 'block') => (
    <img
      src={src}
      width={Math.round(size * FULL_ASPECT)}
      height={size}
      alt="TOPq Academy – AI & Data Science Training Institute in Mysore"
      decoding="async"
      className={extra}
      style={{ height: size, width: 'auto' }}
    />
  );
  return (
    <span className={`inline-flex items-center ${className}`}>
      {compactOnMobile && <BrandMark size={size} className="min-[380px]:hidden" />}
      {/* visibility by screen size on the wrapper, by theme on the images */}
      <span className={compactOnMobile ? 'hidden min-[380px]:inline-flex' : 'inline-flex'}>
        {tone === 'light' ? (
          full(LOGO_FULL_LIGHT_SVG)
        ) : (
          <>
            {full(LOGO_FULL_SVG, 'block dark:hidden')}
            {full(LOGO_FULL_LIGHT_SVG, 'hidden dark:block')}
          </>
        )}
      </span>
    </span>
  );
};

export default BrandLogo;
