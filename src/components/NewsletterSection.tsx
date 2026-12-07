/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * TOPq Academy - NewsletterSection Component
 * Newsletter signup in the "feature card" format: outlined eyebrow pill,
 * heavy headline, description, stacked topic pills on the right, a divider,
 * a label/status row, and an inset panel holding the form.
 * Saves to the Supabase `newsletter_subscribers` table.
 *
 * NOTE: The newsletter card is commented out for now. The signup logic and
 * imports are kept so the card can be restored by removing the comment.
 */

import React, { useState } from 'react';
import { Mail, Sparkles, BookOpen, Briefcase, Send, CheckCircle2, AlertCircle } from 'lucide-react';
import { getSupabase } from '../lib/supabase';
import { Reveal } from '../lib/anim';

type TopicId = 'cohorts' | 'curriculum' | 'placement';

const TOPICS: { id: TopicId; label: string; icon: React.ElementType; tone: 'neutral' | 'orange' | 'amber' }[] = [
  { id: 'cohorts', label: 'Cohort Announcements', icon: Sparkles, tone: 'neutral' },
  { id: 'curriculum', label: 'Curriculum Updates', icon: BookOpen, tone: 'orange' },
  { id: 'placement', label: 'Placement & Hiring Signals', icon: Briefcase, tone: 'amber' },
];

const TONE: Record<string, { on: string; off: string }> = {
  neutral: {
    on: 'bg-[var(--surface)] border-[var(--line-strong)] text-ink shadow-sm',
    off: 'bg-transparent border-[var(--line)] text-ink-faint',
  },
  orange: {
    on: 'bg-[rgba(255,106,19,0.1)] border-[rgba(255,106,19,0.4)] text-accent',
    off: 'bg-transparent border-[var(--line)] text-ink-faint',
  },
  amber: {
    on: 'bg-[rgba(245,158,11,0.12)] border-[rgba(245,158,11,0.45)] text-gold',
    off: 'bg-transparent border-[var(--line)] text-ink-faint',
  },
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export const NewsletterSection: React.FC = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [topics, setTopics] = useState<Set<TopicId>>(new Set(['cohorts', 'curriculum', 'placement']));
  const [status, setStatus] = useState<'idle' | 'submitting' | 'done' | 'exists'>('idle');
  const [errorMsg, setErrorMsg] = useState('');

  const toggleTopic = (id: TopicId) => {
    setTopics((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    const cleanEmail = email.trim().toLowerCase();
    if (!EMAIL_RE.test(cleanEmail)) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }
    if (topics.size === 0) {
      setErrorMsg('Pick at least one topic above.');
      return;
    }

    setStatus('submitting');
    try {
      const { error } = await (await getSupabase()).from('newsletter_subscribers').insert([
        {
          email: cleanEmail,
          name: name.trim() || null,
          interests: Array.from(topics),
          source: 'website',
        },
      ]);

      if (!error) {
        setStatus('done');
      } else if (error.code === '23505') {
        // Unique violation: this email is already on the list
        setStatus('exists');
      } else {
        console.error('Supabase newsletter error:', error.message);
        setErrorMsg('We couldn’t save your subscription right now. Please try again shortly.');
        setStatus('idle');
      }
    } catch (err) {
      console.error('Error submitting newsletter signup:', err);
      setErrorMsg('We couldn’t save your subscription right now. Please try again shortly.');
      setStatus('idle');
    }
  };

  const isComplete = status === 'done' || status === 'exists';
  const statusText = isComplete ? 'Status: Subscribed' : status === 'submitting' ? 'Status: Sending…' : 'Status: Ready';

  return (
    <section id="newsletter" className="py-16 sm:py-24 relative" aria-label="Newsletter signup">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/*
        Newsletter card, commented out for now.
        <Reveal y={40}>
          <div className="surface-card rounded-[2rem] p-6 sm:p-12 text-left">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8">
              <div className="space-y-5 max-w-3xl">
                <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-[rgba(255,106,19,0.35)] bg-[rgba(255,106,19,0.07)] text-[11px] sm:text-xs font-bold uppercase tracking-[0.08em] text-accent">
                  <Mail className="w-3.5 h-3.5" />
                  TOPq Academy AI Engineering Newsletter
                </div>
                <h2 id="newsletter-title" className="font-display text-4xl sm:text-5xl text-ink leading-[1.06]">
                  Gen AI Engineering Notes, Straight to Your Inbox
                </h2>
                <p className="text-base sm:text-lg text-ink-muted font-medium leading-relaxed">
                  New curriculum modules, cohort and batch announcements, placement-desk
                  updates, and the AI hiring research we track — written by TOPq Academy mentors
                  in Mysore. No spam.
                </p>
              </div>

              <div className="flex flex-row flex-wrap lg:flex-col items-start gap-3 shrink-0" role="group" aria-label="Newsletter topics">
                {TOPICS.map((t) => {
                  const Icon = t.icon;
                  const on = topics.has(t.id);
                  const tone = TONE[t.tone];
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => toggleTopic(t.id)}
                      aria-pressed={on}
                      disabled={isComplete}
                      className={`inline-flex items-center gap-2 px-4 py-2 rounded-full border text-xs sm:text-sm font-semibold transition-all duration-200 cursor-pointer disabled:cursor-default ${on ? tone.on : tone.off}`}
                    >
                      {t.tone === 'neutral' ? (
                        <span className={`w-2 h-2 rounded-full ${on ? 'bg-[var(--brand)]' : 'bg-[var(--line-strong)]'}`} />
                      ) : (
                        <Icon className="w-4 h-4" />
                      )}
                      <span>{t.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="border-t hairline my-8 sm:my-10" />

            <div className="flex items-center justify-between gap-3 mb-3 px-1">
              <span className="flex items-center gap-2 text-sm font-semibold text-ink">
                <Mail className="w-4 h-4 text-accent" />
                Subscribe to the TOPq Academy Newsletter (tap the topics above to choose)
              </span>
              <span className="hidden sm:inline font-mono text-xs text-ink-faint" aria-live="polite">
                {statusText}
              </span>
            </div>

            <div className="rounded-2xl border hairline-strong bg-[color-mix(in_srgb,var(--paper)_70%,transparent)] p-5 sm:p-8">
              {isComplete ? (
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 animate-fade-in" role="status">
                  <div className="w-12 h-12 rounded-full bg-[var(--brand)] text-[var(--brand-ink)] flex items-center justify-center shrink-0">
                    <CheckCircle2 className="w-6 h-6" />
                  </div>
                  <div className="space-y-1">
                    <h3 className="font-display text-xl text-ink">
                      {status === 'exists' ? 'You’re already subscribed.' : `You’re in${name.trim() ? `, ${name.trim().split(' ')[0]}` : ''}!`}
                    </h3>
                    <p className="text-sm text-ink-muted">
                      {status === 'exists'
                        ? <>Updates are already going to <strong className="text-ink">{email.trim().toLowerCase()}</strong>.</>
                        : <>We’ll send TOPq Academy updates to <strong className="text-ink">{email.trim().toLowerCase()}</strong>.</>}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setStatus('idle');
                      setEmail('');
                      setName('');
                    }}
                    className="sm:ml-auto text-xs font-semibold text-accent underline hover:opacity-80 cursor-pointer"
                  >
                    Subscribe another email
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-[1fr_1.4fr_auto] gap-3">
                    <div>
                      <label htmlFor="newsletter-name" className="field-label">First Name (optional)</label>
                      <input
                        id="newsletter-name"
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="e.g. Aditi"
                        autoComplete="given-name"
                        className="field"
                      />
                    </div>
                    <div>
                      <label htmlFor="newsletter-email" className="field-label">Email Address</label>
                      <input
                        id="newsletter-email"
                        type="email"
                        value={email}
                        onChange={(e) => {
                          setEmail(e.target.value);
                          if (errorMsg) setErrorMsg('');
                        }}
                        placeholder="name@example.com"
                        autoComplete="email"
                        required
                        className="field"
                      />
                    </div>
                    <div className="flex items-end">
                      <button
                        type="submit"
                        disabled={status === 'submitting'}
                        className="btn btn-accent w-full md:w-auto !py-[0.85rem] disabled:opacity-60"
                      >
                        <span>{status === 'submitting' ? 'Subscribing…' : 'Subscribe'}</span>
                        <Send className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {errorMsg && (
                    <div className="flex items-center gap-1.5 text-xs text-rose-500 font-medium" role="alert">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                      <span>{errorMsg}</span>
                    </div>
                  )}

                  <p className="text-[11px] text-ink-faint">
                    We only use your email to send TOPq Academy updates on the topics you choose.
                  </p>
                </form>
              )}
            </div>
          </div>
        </Reveal>
        */}
      </div>
    </section>
  );
};

export default NewsletterSection;
