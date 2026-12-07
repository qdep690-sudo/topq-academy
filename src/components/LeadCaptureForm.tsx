/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * TOPq Academy - LeadCaptureForm Component
 * Split consultation panel: inverted editorial pitch on the left, the
 * preserved Supabase-backed enquiry form on the right.
 */

import React, { useState } from 'react';
import { Send, CheckCircle2, MapPin, AlertCircle } from 'lucide-react';
import { getSupabase } from '../lib/supabase';
import { Reveal } from '../lib/anim';
import { trackEvent } from '../lib/analytics';

export const LeadCaptureForm: React.FC = () => {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!name.trim()) {
      setErrorMsg('Please enter your full name.');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }

    // Validate 10-digit phone
    const cleanPhone = phone.replace(/\D/g, '');
    if (cleanPhone.length < 10) {
      setErrorMsg('Please enter a valid 10-digit mobile number.');
      return;
    }

    setIsSubmitting(true);
    trackEvent('generate_lead', { form: 'lead', link_location: window.location.pathname });
    (async () => {
      try {
        const { error } = await (await getSupabase()).from('leads').insert([
          {
            name: name.trim(),
            email: email.trim(),
            phone: cleanPhone,
          },
        ]);
        if (error) {
          console.error('Supabase lead error:', error.message);
        }
      } catch (err) {
        console.error('Error submitting lead to Supabase:', err);
      } finally {
        setIsSubmitting(false);
        setIsSubmitted(true);
      }
    })();
  };

  return (
    <section id="contact" className="py-20 sm:py-28 relative">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <Reveal y={48}>
          <div className="grid grid-cols-1 lg:grid-cols-2 rounded-[1.75rem] overflow-hidden shadow-[var(--shadow-band)]">
            {/* Left: inverted pitch */}
            <div className="panel-invert grain relative p-8 sm:p-12 flex flex-col justify-between gap-10 overflow-hidden text-left">
              <div
                aria-hidden="true"
                className="absolute -bottom-32 -left-28 w-96 h-96 rounded-full opacity-25 blur-3xl pointer-events-none"
                style={{ background: 'radial-gradient(circle, var(--accent) 0%, transparent 65%)' }}
              />
              <div
                aria-hidden="true"
                className="absolute -top-28 -right-28 w-80 h-80 rounded-full opacity-20 blur-3xl pointer-events-none"
                style={{ background: 'radial-gradient(circle, var(--accent-2) 0%, transparent 65%)' }}
              />

              <div className="relative space-y-5">
                <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.22em] opacity-70">
                  Let's Make Your Next Step Count
                </span>
                <h2 className="font-display text-4xl sm:text-5xl font-bold leading-[1.08] tracking-tight">
                  A little curiosity.
                  <br />
                  <span className="text-aurora">A lot of possibility.</span>
                </h2>
                <p className="text-[0.8125rem] sm:text-sm opacity-75 leading-relaxed max-w-md">
                  Tell us where you are today. Start a conversation about where
                  you want to go. Our lead faculty will help you map out your
                  roadmap.
                </p>
              </div>

              <div className="relative flex items-center gap-2.5 text-xs font-medium opacity-85">
                <MapPin className="w-4 h-4 text-[var(--accent-2)] shrink-0" />
                <span>Campus: Saraswathipuram, Mysore · Online Batches Available</span>
              </div>
            </div>

            {/* Right: form */}
            <div className="bg-[var(--surface)] p-8 sm:p-12 text-left">
              {isSubmitted ? (
                <div className="h-full flex flex-col items-center justify-center text-center space-y-4 py-10">
                  <div className="w-14 h-14 rounded-full bg-[var(--brand)] text-[var(--brand-ink)] flex items-center justify-center shadow-[0_12px_30px_-10px_var(--brand)]">
                    <CheckCircle2 className="w-7 h-7" />
                  </div>
                  <h3 className="font-display text-2xl font-bold text-ink">
                    Request Received, {name}!
                  </h3>
                  <p className="text-xs sm:text-sm text-ink-muted max-w-sm leading-relaxed">
                    Our lead AI academic advisor will reach out to{' '}
                    <strong className="text-ink">{phone}</strong> within 2 hours and
                    send the details to <strong className="text-ink">{email}</strong>.
                  </p>
                  <button
                    onClick={() => {
                      setIsSubmitted(false);
                      setName('');
                      setEmail('');
                      setPhone('');
                    }}
                    className="text-xs font-semibold text-accent underline hover:opacity-80 pt-2 cursor-pointer"
                  >
                    Submit another enquiry
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">
                  <div>
                    <label className="field-label" htmlFor="contact-name-input">
                      Full Name
                    </label>
                    <input
                      id="contact-name-input"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Enter your name"
                      className="field"
                    />
                  </div>

                  <div>
                    <label className="field-label" htmlFor="contact-email-input">
                      Email Address
                    </label>
                    <input
                      id="contact-email-input"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      autoComplete="email"
                      className="field"
                    />
                  </div>

                  <div>
                    <label className="field-label" htmlFor="contact-phone-input">
                      Mobile Number (10 digits)
                    </label>
                    <input
                      id="contact-phone-input"
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="e.g. 9845540209"
                      maxLength={14}
                      className="field font-mono"
                    />
                  </div>

                  {errorMsg && (
                    <div className="flex items-center gap-1.5 text-xs text-rose-500 font-medium">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                      <span>{errorMsg}</span>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="btn btn-accent w-full !py-4 disabled:opacity-60"
                  >
                    {isSubmitting ? (
                      <span>Connecting...</span>
                    ) : (
                      <>
                        <span>Submit &amp; Get Instant Guidance</span>
                        <Send className="w-4 h-4" />
                      </>
                    )}
                  </button>

                  <p className="text-[10px] text-center text-ink-faint">
                    No spam. Free 1-on-1 consultation by TOPq Academy Saraswathipuram mentors.
                  </p>
                </form>
              )}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
};

export default LeadCaptureForm;
