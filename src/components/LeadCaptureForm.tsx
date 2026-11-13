/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * TopQ Academy - LeadCaptureForm Component
 * Split consultation panel: inverted editorial pitch on the left, the
 * preserved Supabase-backed enquiry form on the right.
 */

import React, { useState } from 'react';
import { Send, CheckCircle2, MapPin, AlertCircle } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { Reveal } from '../lib/anim';

export const LeadCaptureForm: React.FC = () => {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [course, setCourse] = useState('Generative AI & LLMs');
  const [experience, setExperience] = useState<'beginner' | 'experienced'>('beginner');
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

    // Validate 10-digit phone
    const cleanPhone = phone.replace(/\D/g, '');
    if (cleanPhone.length < 10) {
      setErrorMsg('Please enter a valid 10-digit mobile number.');
      return;
    }

    setIsSubmitting(true);
    (async () => {
      try {
        const { error } = await supabase.from('leads').insert([
          {
            name: name.trim(),
            phone: cleanPhone,
            course,
            experience,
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
                    <strong className="text-ink">{phone}</strong> within 2 hours to
                    share the syllabus for <strong className="text-ink">{course}</strong>{' '}
                    and schedule your 1-on-1 orientation.
                  </p>
                  <button
                    onClick={() => {
                      setIsSubmitted(false);
                      setName('');
                      setPhone('');
                    }}
                    className="text-xs font-semibold text-accent underline hover:opacity-80 pt-2 cursor-pointer"
                  >
                    Submit another enquiry
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">
                  {/* Course track */}
                  <div>
                    <label className="field-label flex items-center justify-between">
                      <span>Course Track to Explore</span>
                      <span className="text-[10px] text-accent font-semibold normal-case tracking-normal">
                        1:1 Mentorship Included
                      </span>
                    </label>
                    <select
                      value={course}
                      onChange={(e) => setCourse(e.target.value)}
                      className="field"
                    >
                      <option value="Generative AI & LLMs">Generative AI &amp; Large Language Models</option>
                      <option value="Autonomous AI Agents & Agentic Workflows">Autonomous AI Agents &amp; Agentic Workflows</option>
                      <option value="Enterprise RAG & Production LLMOps">Enterprise RAG &amp; Production LLMOps</option>
                      <option value="Full Stack Cloud Engineering">Full Stack Cloud Engineering</option>
                      <option value="Data Science & Machine Learning">Data Science &amp; Machine Learning</option>
                    </select>
                  </div>

                  <div>
                    <label className="field-label" htmlFor="contact-name-input">
                      Username / Full Name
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
                    <label className="field-label">Mobile Number (10 digits)</label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="e.g. 9845540209"
                      maxLength={14}
                      className="field font-mono"
                    />
                  </div>

                  {/* Experience selector */}
                  <div>
                    <span className="field-label">Your Current Experience</span>
                    <div className="grid grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() => setExperience('beginner')}
                        className={`choice p-3.5 text-left ${experience === 'beginner' ? 'is-selected' : ''}`}
                      >
                        <span className="block text-xs font-bold text-ink">Beginner</span>
                        <span className="block text-[10px] text-ink-faint font-semibold mt-0.5">
                          You belong here
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setExperience('experienced')}
                        className={`choice p-3.5 text-left ${experience === 'experienced' ? 'is-selected' : ''}`}
                      >
                        <span className="block text-xs font-bold text-ink">Experienced</span>
                        <span className="block text-[10px] text-ink-faint font-semibold mt-0.5">
                          Keep going further
                        </span>
                      </button>
                    </div>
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
                    No spam. Free 1-on-1 consultation by TopQ Saraswathipuram mentors.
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
