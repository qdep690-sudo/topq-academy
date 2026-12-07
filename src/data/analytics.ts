/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * TOPq Academy - Google Analytics 4 configuration
 * Plain data (no JSX/React) so the build-time prerender script can import it.
 *
 * GA4 is wired up (src/lib/analytics.ts) but stays completely off - no script,
 * no cookies, no requests to Google - until GA4_MEASUREMENT_ID is set.
 *
 * TO ENABLE:
 *  1. Paste the Measurement ID of TOPq Academy's GA4 web data stream below
 *     (GA4 Admin > Data streams > Web > "Measurement ID", looks like G-XXXXXXXXXX).
 *  2. Set ANALYTICS_POLICY_DATE to the day it goes live ("1 December 2026").
 *     The Privacy Policy then describes analytics automatically and shows
 *     that date as "Last updated" (src/data/legal.ts); the build refuses an
 *     ID without a date.
 */

/** GA4 Measurement ID, e.g. 'G-XXXXXXXXXX'. Empty = analytics off. */
export const GA4_MEASUREMENT_ID = '';

/** Date analytics went live, as "1 December 2026". Required once an ID is set. */
export const ANALYTICS_POLICY_DATE = '';

export const analyticsEnabled = (): boolean => /^G-[A-Z0-9]{4,}$/.test(GA4_MEASUREMENT_ID);
