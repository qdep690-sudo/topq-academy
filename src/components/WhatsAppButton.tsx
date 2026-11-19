/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * TopQ Academy - WhatsAppButton Component
 * Polished floating action cluster:
 * - Official WhatsApp glyph on a brand-green (#25D366) circular FAB
 * - Hover/focus advisory card with preserved contact details
 * - Scroll-to-top companion button
 * - Safe-area aware responsive positioning, 48px+ tap targets
 */

import React, { useState, useEffect, useRef } from 'react';
import { X, ArrowUp } from 'lucide-react';
import { scrollToY } from '../lib/smoothScroll';
import { PHONE_DISPLAY, WHATSAPP_URL } from '../data/contact';

/** Official WhatsApp logo glyph (brand SVG path) */
export const WhatsAppGlyph: React.FC<{ className?: string }> = ({ className }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z" />
  </svg>
);

export const WhatsAppButton: React.FC = () => {
  const [showCard, setShowCard] = useState(false);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const hideTimer = useRef<number | null>(null);

  useEffect(() => {
    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 220);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => {
      window.removeEventListener('scroll', handleScroll);
      if (hideTimer.current) window.clearTimeout(hideTimer.current);
    };
  }, []);

  const scrollToTop = () => {
    scrollToY(0);
  };

  const openCard = () => {
    if (hideTimer.current) window.clearTimeout(hideTimer.current);
    setShowCard(true);
  };

  const scheduleClose = () => {
    if (hideTimer.current) window.clearTimeout(hideTimer.current);
    hideTimer.current = window.setTimeout(() => setShowCard(false), 240);
  };

  const whatsappUrl = `${WHATSAPP_URL}?text=${encodeURIComponent(
    'Hi TopQ Academy, I would like to enquire about the Gen AI & Multi-Agent engineering cohorts in Mysore & Online.'
  )}`;

  return (
    <div
      className="fixed right-4 sm:right-6 z-40 flex flex-col items-end gap-3 select-none"
      style={{ bottom: 'calc(1.25rem + env(safe-area-inset-bottom, 0px))' }}
    >
      {/* Scroll-to-top companion */}
      <button
        onClick={scrollToTop}
        aria-label="Scroll back to top of the page"
        title="Back to top"
        aria-hidden={!showScrollTop}
        tabIndex={showScrollTop ? 0 : -1}
        className={`group flex items-center justify-center w-11 h-11 rounded-full surface-raised text-ink transition-all duration-300 hover:-translate-y-0.5 active:scale-95 cursor-pointer shadow-lg ${
          showScrollTop ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3 pointer-events-none'
        }`}
      >
        <ArrowUp className="w-4.5 h-4.5 transition-transform duration-200 group-hover:-translate-y-0.5" />
      </button>

      {/* Floating Action Button with label pill; the advisory card floats above it */}
      <div
        className="relative flex items-center gap-3"
        onMouseEnter={openCard}
        onMouseLeave={scheduleClose}
      >
      {/* Advisory card: absolutely positioned so it never takes layout space */}
      <div
        onMouseEnter={openCard}
        onMouseLeave={scheduleClose}
        className={`absolute bottom-full right-0 mb-3 z-10 w-[19rem] max-w-[calc(100vw-2.5rem)] rounded-2xl surface-raised shadow-2xl p-4 text-left transition-all duration-300 origin-bottom-right ${
          showCard
            ? 'opacity-100 translate-y-0 scale-100'
            : 'opacity-0 translate-y-2 scale-[0.97] pointer-events-none'
        }`}
        role="dialog"
        aria-label="WhatsApp advisory details"
        aria-hidden={!showCard}
      >
        <button
          onClick={() => setShowCard(false)}
          aria-label="Close WhatsApp advisor card"
          tabIndex={showCard ? 0 : -1}
          className="absolute top-3 right-3 p-1.5 rounded-lg text-ink-faint hover:text-ink transition-colors cursor-pointer"
        >
          <X className="w-3.5 h-3.5" />
        </button>

        <div className="flex items-center gap-2.5 pr-8">
          <div className="w-9 h-9 rounded-full bg-[#25D366]/12 text-[#25D366] flex items-center justify-center shrink-0">
            <WhatsAppGlyph className="w-4.5 h-4.5" />
          </div>
          <div>
            <div className="text-sm font-bold text-ink flex items-center gap-1.5">
              <span>TopQ Academic Advisory</span>
            </div>
            <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#1DAE54]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#25D366] animate-pulse shrink-0" />
              <span>Online now · replies in minutes</span>
            </div>
          </div>
        </div>

        <p className="text-xs text-ink-muted mt-3 leading-relaxed">
          Chat directly with our advisor at <strong className="text-ink">{PHONE_DISPLAY}</strong> for
          syllabus PDFs, campus visits in Saraswathipuram, and fee waivers.
        </p>

        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          tabIndex={showCard ? 0 : -1}
          className="mt-3.5 w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-[#25D366] hover:bg-[#1FC25C] text-white text-xs font-bold transition-colors"
        >
          <WhatsAppGlyph className="w-4 h-4" />
          <span>Open WhatsApp Chat</span>
        </a>
      </div>

        {/* "Chat with us" label pill — desktop only */}
        <span
          aria-hidden="true"
          className={`hidden sm:inline-flex items-center px-3.5 py-2 rounded-full surface-raised text-xs font-semibold text-ink shadow-lg transition-all duration-300 ${
            showCard ? 'opacity-0 translate-x-2' : 'opacity-100 translate-x-0'
          }`}
        >
          Chat with us
        </span>

        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          onFocus={openCard}
          onBlur={scheduleClose}
          aria-label={`Chat on WhatsApp with TopQ Academy (${PHONE_DISPLAY})`}
          title={`Chat on WhatsApp (${PHONE_DISPLAY})`}
          className="relative flex items-center justify-center w-14 h-14 rounded-full text-white shadow-[0_8px_28px_-6px_rgba(37,211,102,0.55)] transition-transform duration-300 hover:scale-[1.07] active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#25D366] focus-visible:ring-offset-2 cursor-pointer"
          style={{ background: 'linear-gradient(145deg, #2BE06E 0%, #25D366 45%, #1DAE54 100%)' }}
        >
          {/* Soft pulse ring */}
          <span className="absolute inset-0 rounded-full bg-[#25D366]/35 animate-ping [animation-duration:2.6s] motion-reduce:hidden pointer-events-none" />
          <WhatsAppGlyph className="relative w-7 h-7" />
        </a>
      </div>
    </div>
  );
};

export default WhatsAppButton;
