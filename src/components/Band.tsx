/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * TopQ Academy - Band Component
 * Full-width rounded "canvas band" that floats above the 3D mountain
 * scene. Pages group sections inside bands, leaving gaps between them
 * where the mountain remains visible.
 */

import React from 'react';

interface BandProps {
  children: React.ReactNode;
  className?: string;
  /** Slightly translucent so the scene glows through (hero-adjacent bands) */
  translucent?: boolean;
  id?: string;
}

export const Band: React.FC<BandProps> = ({ children, className = '', translucent = false, id }) => (
  <div
    id={id}
    className={`band-glass band--round ${translucent ? 'band--trans' : ''} relative overflow-clip mx-2 sm:mx-4 lg:mx-6 ${className}`}
  >
    {children}
  </div>
);

export default Band;
