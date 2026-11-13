/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * TopQ Academy - Mountain journey zones
 * Single source of truth for the six ascent zones, used by the MountainBackground
 * scene (milestone cairns + altitude) and the top scroll-progress bar.
 */

export interface AscentZone {
  name: string;
  altitude: number;
}

/** The six altitude zones of the TopQ ascent (base → summit). */
export const JOURNEY_ZONES: AscentZone[] = [
  { name: 'Alpine Valley Stream', altitude: 1200 },
  { name: 'Misty Pine Ridge', altitude: 1990 },
  { name: 'Steel Crag Pass', altitude: 2710 },
  { name: 'High Altitude Plateau', altitude: 3360 },
  { name: 'Glacier Cirque', altitude: 4010 },
  { name: 'TopQ Summit Pinnacle', altitude: 4800 },
];
