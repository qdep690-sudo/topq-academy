/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * TOPq Academy - Weekend AI Masterclass Registration Modal
 * Collects lead details in `public.leads` via the lazy Supabase client:
 *   - Full Name (mandatory)
 *   - Mobile / WhatsApp Number (mandatory)
 *   - Email Address (optional)
 * Tagged with `enquiry_type = 'weekend_masterclass'` (with automatic fallback
 * to base `leads` columns if the migration SQL has not yet been applied).
 */

import React, { useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, Info, Send, X } from 'lucide-react';
import { getSupabase } from '../lib/supabase';
import { trackEvent } from '../lib/analytics';
import {
  MASTERCLASS_LEAD_SOURCE,
  MASTERCLASS_META,
  MASTERCLASS_PATH,
  MASTERCLASS_SCHEDULE,
} from '../data/masterclass';

const STORAGE_KEY = 'topq-masterclass-registrations';

interface StoredEntry {
  phone: string;
  email?: string;
}

function readStored(): StoredEntry[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveStored(phone: string, email?: string) {
  try {
    const list = readStored();
    list.push({ phone, ...(email ? { email: email.toLowerCase() } : {}) });
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list.slice(-10)));
  } catch {
    /* storage unavailable */
  }
}

interface MasterclassRegistrationModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const MasterclassRegistrationModal: React.FC<MasterclassRegistrationModalProps> = ({ isOpen, onClose }) => {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitState, setSubmitState] = useState<'idle' | 'success' | 'duplicate'>('idle');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setErrorMsg('');
    trackEvent('enquiry_open', { form: MASTERCLASS_LEAD_SOURCE, course: 'Weekend AI Masterclass' });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const confirmedMeta = [
    MASTERCLASS_SCHEDULE.upcomingBatchDate,
    MASTERCLASS_SCHEDULE.sessionTimings,
    MASTERCLASS_SCHEDULE.registrationFee,
  ]
    .filter(Boolean)
    .join(' · ');

  const resetForm = () => {
    setSubmitState('idle');
    setErrorMsg('');
    setName('');
    setPhone('');
    setEmail('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    const trimmedName = name.trim();
    const cleanPhone = phone.replace(/\D/g, '');
    const trimmedEmail = email.trim();

    if (!trimmedName) {
      setErrorMsg('Please enter your full name.');
      return;
    }
    if (cleanPhone.length < 10) {
      setErrorMsg('Please enter a valid 10-digit mobile number.');
      return;
    }
    if (trimmedEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setErrorMsg('Please enter a valid email address or leave it blank.');
      return;
    }

    const alreadySubmitted = readStored().some(
      (item) => item.phone === cleanPhone || (trimmedEmail && item.email === trimmedEmail.toLowerCase())
    );
    if (alreadySubmitted) {
      setSubmitState('duplicate');
      return;
    }

    setIsSubmitting(true);
    try {
      const supabase = await getSupabase();
      const basePayload = {
        name: trimmedName,
        phone: cleanPhone,
        email: trimmedEmail || null,
        course: 'Weekend AI Masterclass',
        enquiry_type: MASTERCLASS_LEAD_SOURCE,
      };

      const { error } = await supabase.from('leads').insert([basePayload]);

      if (error) {
        if (error.code === '23505') {
          saveStored(cleanPhone, trimmedEmail || undefined);
          setSubmitState('duplicate');
          return;
        }
        // Retry cleanly if PostgREST hasn't reloaded `enquiry_type` or if `email`/`experience` has legacy NOT NULL
        const needsFallback =
          error.code === '42703' ||
          error.code === '23502' ||
          error.code === 'PGRST204' ||
          /column|schema cache|not-null/i.test(error.message);

        if (needsFallback) {
          const { error: fallbackErr } = await supabase.from('leads').insert([
            {
              name: trimmedName,
              phone: cleanPhone,
              email: trimmedEmail || '',
              course: 'Weekend AI Masterclass',
              experience: MASTERCLASS_LEAD_SOURCE,
            },
          ]);
          if (fallbackErr) {
            if (fallbackErr.code === '23505') {
              saveStored(cleanPhone, trimmedEmail || undefined);
              setSubmitState('duplicate');
              return;
            }
            console.error('Supabase masterclass fallback error:', fallbackErr);
            setErrorMsg(
              import.meta.env.DEV
                ? `Database error (${fallbackErr.code || 'unknown'}): ${fallbackErr.message}`
                : 'Could not submit right now. Please try again in a moment.'
            );
            return;
          }
        } else {
          console.error('Supabase masterclass error:', error);
          setErrorMsg(
            import.meta.env.DEV
              ? `Database error (${error.code || 'unknown'}): ${error.message}`
              : 'Could not submit right now. Please try again in a moment.'
          );
          return;
        }
      }

      saveStored(cleanPhone, trimmedEmail || undefined);
      trackEvent('generate_lead', {
        form: MASTERCLASS_LEAD_SOURCE,
        course: 'Weekend AI Masterclass',
        link_location: MASTERCLASS_PATH,
      });
      setSubmitState('success');
    } catch (err) {
      console.error('Masterclass registration error:', err);
      setErrorMsg('Network issue while submitting. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="mc-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/70 backdrop-blur-sm animate-fade-in"
    >
      <div className="absolute inset-0" onClick={onClose} aria-hidden="true" />
      <div className="relative w-full max-w-md band rounded-[1.75rem] p-6 sm:p-8 text-left overflow-y-auto max-h-[92vh] border hairline-strong">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close registration modal"
          className="absolute top-5 right-5 p-2 rounded-full text-ink-faint hover:text-ink surface-tint transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {submitState === 'success' ? (
          <div className="text-center py-8 space-y-4">
            <div className="w-14 h-14 mx-auto rounded-full bg-[var(--brand)] text-[var(--brand-ink)] flex items-center justify-center shadow-[0_12px_30px_-10px_var(--brand)]">
              <CheckCircle2 className="w-7 h-7" />
            </div>
            <h3 id="mc-modal-title" className="font-display text-2xl font-bold text-ink">
              Registration Received, {name}!
            </h3>
            <p className="text-sm text-ink-muted max-w-sm mx-auto leading-relaxed">
              Thank you for registering for the <strong className="text-ink">TOPq Academy Weekend AI Masterclass</strong> in
              Mysore. Our team will reach out on <strong className="text-ink">{phone}</strong> with upcoming batch details.
            </p>
            <div className="pt-2 flex flex-col sm:flex-row justify-center gap-3">
              <button type="button" onClick={onClose} className="btn btn-accent">
                Done
              </button>
              <button type="button" onClick={resetForm} className="btn btn-ghost">
                Register Another Person
              </button>
            </div>
          </div>
        ) : submitState === 'duplicate' ? (
          <div className="text-center py-8 space-y-4">
            <div className="w-14 h-14 mx-auto rounded-full bg-[var(--accent-soft)] text-accent flex items-center justify-center border hairline-strong">
              <Info className="w-7 h-7" />
            </div>
            <h3 id="mc-modal-title" className="font-display text-2xl font-bold text-ink">
              Already Registered
            </h3>
            <p className="text-sm text-ink-muted max-w-sm mx-auto leading-relaxed">
              We already have your registration for <strong className="text-ink">{phone}</strong>. Our Mysore team will share
              upcoming batch details with you shortly.
            </p>
            <div className="pt-2 flex flex-col sm:flex-row justify-center gap-3">
              <button type="button" onClick={onClose} className="btn btn-accent">
                Close
              </button>
              <button type="button" onClick={resetForm} className="btn btn-ghost">
                Use Another Number
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div className="pr-8 space-y-1.5 pb-2 border-b hairline">
              <div className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-accent">
                {MASTERCLASS_META.heroLabel}
              </div>
              <h3 id="mc-modal-title" className="font-display text-2xl font-bold text-ink tracking-tight">
                {MASTERCLASS_META.modalHeading}
              </h3>
              <p className="text-xs sm:text-sm text-ink-muted leading-relaxed">
                {MASTERCLASS_META.modalSubtext}
              </p>
              {confirmedMeta && (
                <p className="pt-1 font-mono text-[11px] font-semibold text-accent">{confirmedMeta}</p>
              )}
            </div>

            <div>
              <label className="field-label" htmlFor="mc-name">
                Full Name *
              </label>
              <input
                id="mc-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter your full name"
                autoComplete="name"
                className="field"
                required
              />
            </div>

            <div>
              <label className="field-label" htmlFor="mc-phone">
                Mobile / WhatsApp Number *
              </label>
              <input
                id="mc-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="10-digit mobile number"
                autoComplete="tel"
                maxLength={15}
                className="field font-mono"
                required
              />
            </div>

            <div>
              <label className="field-label" htmlFor="mc-email">
                Email Address <span className="font-normal lowercase text-ink-faint">(optional)</span>
              </label>
              <input
                id="mc-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                autoComplete="email"
                className="field"
              />
            </div>

            {errorMsg && (
              <div
                role="alert"
                className="flex items-center gap-2 p-3 rounded-xl bg-rose-500/10 border border-rose-500/25 text-xs text-rose-500 font-semibold"
              >
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <button type="submit" disabled={isSubmitting} className="btn btn-accent w-full !py-3.5 disabled:opacity-60">
              {isSubmitting ? (
                <span>Submitting Registration...</span>
              ) : (
                <>
                  <span>Register for Masterclass</span>
                  <Send className="w-4 h-4" />
                </>
              )}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export default MasterclassRegistrationModal;
