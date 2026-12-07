/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * TOPq Academy - contact details (footer, prerendered HTML, structured data)
 * Plain data (no JSX/React) so the build-time prerender script can import it.
 */

/** Campus address, structured for schema.org PostalAddress. */
export const ADDRESS_PARTS = {
  street: '1st main, Saraswathipuram',
  locality: 'Mysore',
  regionCode: 'KA',
  region: 'Karnataka',
  postalCode: '570009',
  country: 'IN',
};
/** Display form used in the footer: "1st main, Saraswathipuram, Mysore, KA 570009". */
export const ADDRESS = `${ADDRESS_PARTS.street}, ${ADDRESS_PARTS.locality}, ${ADDRESS_PARTS.regionCode} ${ADDRESS_PARTS.postalCode}`;
export const PHONE_DISPLAY = '+91 98455 40209';
/** E.164 form for tel: links and structured data. */
export const PHONE_E164 = '+919845540209';
/** wa.me expects the number without '+'. */
export const WHATSAPP_URL = 'https://wa.me/919845540209';
export const EMAIL = 'topqacademy@gmail.com';

/** Social profiles (footer icons + Organization sameAs). Leave '' to hide. */
export const INSTAGRAM_URL = 'https://www.instagram.com/topq_academy/';
/** TODO: TOPq Academy's Facebook page URL; the footer shows the Facebook icon once this is set. */
export const FACEBOOK_URL = '';

/** One-line description of the academy (footer, prerendered HTML). */
export const ACADEMY_SUMMARY =
  'An AI and machine learning training institute in Mysuru, building production-grade Generative AI, data science and data engineering skills.';
