/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * TopQ Academy - BrandLogo Component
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

/** The square app-icon mark on its own. */
export const BrandMark: React.FC<BrandMarkProps> = ({ size = 36, className = '' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 100 100"
    className={`shrink-0 ${className}`}
    aria-hidden="true"
  >
    <rect width="100" height="100" rx="24" fill={BRAND_BLACK} />
    {/* faint rim so the tile still reads on near-black backgrounds */}
    <rect x="0.75" y="0.75" width="98.5" height="98.5" rx="23.25" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="1.5" />
    {/* q bowl */}
    <circle cx="43" cy="57" r="18.5" fill="none" stroke={BRAND_ORANGE} strokeWidth="12" />
    {/* stem rising into the arrow */}
    <rect x="61" y="31" width="12" height="57" rx="1.5" fill={BRAND_ORANGE} />
    <path d="M67.5 10 L84 34 L51 34 Z" fill={BRAND_ORANGE} />
  </svg>
);

interface BrandLogoProps {
  /** Height of the mark in px; the wordmark scales with it. */
  size?: number;
  /** Show the "Academy" descriptor next to the wordmark. */
  showDescriptor?: boolean;
  /** Hide the wordmark on very small screens, keeping only the mark. */
  compactOnMobile?: boolean;
  className?: string;
}

/**
 * Mark + "TOPq" wordmark. "TOP" uses currentColor so it follows the
 * surrounding text colour (ink on light surfaces, light on inverted panels).
 */
export const BrandLogo: React.FC<BrandLogoProps> = ({
  size = 36,
  showDescriptor = true,
  compactOnMobile = false,
  className = '',
}) => (
  <span className={`inline-flex items-center gap-2.5 ${className}`} aria-label="TopQ Academy">
    <BrandMark size={size} />
    <span className={`items-baseline gap-2 ${compactOnMobile ? 'hidden min-[380px]:inline-flex' : 'inline-flex'}`} aria-hidden="true">
      <span
        className="font-brand font-bold leading-none tracking-tight"
        style={{ fontSize: size * 0.68 }}
      >
        TOP<span style={{ color: BRAND_ORANGE }}>q</span>
      </span>
      {showDescriptor && (
        <span
          className="font-mono font-semibold uppercase tracking-[0.2em] opacity-60 leading-none"
          style={{ fontSize: Math.max(9, size * 0.26) }}
        >
          Academy
        </span>
      )}
    </span>
  </span>
);

export default BrandLogo;
