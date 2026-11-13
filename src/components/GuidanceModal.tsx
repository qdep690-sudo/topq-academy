/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * TopQ Academy - GuidanceModal Component
 * 1:1 guidance & syllabus request dialog (Supabase guidance_requests),
 * restyled to the Ascent design system.
 */

import React, { useState, useEffect } from 'react';
import { X, Send, CheckCircle2, Download, ShieldCheck, BookOpen } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface GuidanceModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultTrack?: string;
}

export const GuidanceModal: React.FC<GuidanceModalProps> = ({
  isOpen,
  onClose,
  defaultTrack = 'Generative AI & LLMs',
}) => {
  const [track, setTrack] = useState(defaultTrack);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [learningMode, setLearningMode] = useState<'offline' | 'online'>('online');
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  // Sync track when defaultTrack changes or modal opens
  useEffect(() => {
    if (defaultTrack) {
      setTrack(defaultTrack);
    }
    if (isOpen) {
      setSubmitted(false);
      setError('');
    }
  }, [defaultTrack, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Please provide your name.');
      return;
    }
    if (!phone.trim() || phone.replace(/\D/g, '').length < 10) {
      setError('Please provide a valid 10-digit mobile number.');
      return;
    }
    setError('');
    (async () => {
      try {
        const { error: dbError } = await supabase.from('guidance_requests').insert([
          {
            name: name.trim(),
            phone: phone.trim(),
            email: email.trim(),
            track,
            learning_mode: learningMode,
          },
        ]);
        if (dbError) {
          console.error('Supabase guidance error:', dbError.message);
        }
      } catch (err) {
        console.error('Error submitting guidance request:', err);
      }
    })();
    setSubmitted(true);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/65 backdrop-blur-sm animate-fade-in"
    >
      <div className="relative w-full max-w-lg band rounded-[1.75rem] p-7 sm:p-9 text-left max-h-[92vh] overflow-y-auto">
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-full text-ink-faint hover:text-ink surface-tint transition-colors cursor-pointer"
          title="Close dialog"
        >
          <X className="w-4.5 h-4.5" />
        </button>

        {submitted ? (
          <div className="text-center py-6 space-y-5">
            <div className="w-14 h-14 rounded-full bg-[var(--brand)] text-[var(--brand-ink)] flex items-center justify-center mx-auto shadow-[0_12px_30px_-10px_var(--brand)]">
              <CheckCircle2 className="w-7 h-7" />
            </div>
            <h3 id="modal-title" className="font-display text-2xl font-bold text-ink">
              Guidance Session Scheduled!
            </h3>
            <p className="text-xs sm:text-sm text-ink-muted max-w-md mx-auto leading-relaxed">
              Thank you, <strong className="text-ink">{name}</strong>! We've sent the complete
              syllabus for <span className="text-accent font-semibold">{track}</span> to your
              phone and email. A senior mentor will contact you for your 1:1 call.
            </p>
            <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
              <button
                onClick={() => {
                  alert('Downloading TopQ Gen AI Detailed Syllabus (PDF)...');
                }}
                className="btn btn-accent btn-sm w-full sm:w-auto"
              >
                <Download className="w-4 h-4" />
                <span>Download Syllabus (PDF)</span>
              </button>
              <button onClick={onClose} className="btn btn-ghost btn-sm w-full sm:w-auto">
                Done
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5 pb-1">
              <div className="eyebrow">
                <BookOpen className="w-3.5 h-3.5 text-accent" /> TopQ Career Counseling
              </div>
              <h3 id="modal-title" className="font-display text-2xl font-bold text-ink">
                Get 1:1 Guidance &amp; Syllabus
              </h3>
              <p className="text-xs text-ink-muted leading-relaxed">
                Discuss your background with our AI architects to select the right
                track and review batch schedules.
              </p>
            </div>

            {/* Track selector */}
            <div>
              <label className="field-label">Selected Course Track</label>
              <select value={track} onChange={(e) => setTrack(e.target.value)} className="field">
                <option value="Generative AI & LLMs">Generative AI &amp; Large Language Models</option>
                <option value="Gen AI & Multi-Agent Engineering">Gen AI &amp; Multi-Agent Engineering</option>
                <option value="Autonomous AI Agents & Agentic Workflows">Autonomous AI Agents &amp; Agentic Workflows</option>
                <option value="Enterprise RAG & Production LLMOps">Enterprise RAG &amp; Production LLMOps</option>
                <option value="Enterprise RAG & Knowledge Systems">Enterprise RAG &amp; Knowledge Systems</option>
                <option value="Full Stack Cloud Engineering">Full Stack Cloud Engineering</option>
                <option value="Data Science & Machine Learning">Data Science &amp; Machine Learning</option>
              </select>
            </div>

            {/* Name */}
            <div>
              <label className="field-label">Full Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Aditi Sharma"
                className="field"
              />
            </div>

            {/* Mobile & Email split */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="field-label">Mobile Number</label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="10-digit number"
                  className="field font-mono"
                />
              </div>

              <div>
                <label className="field-label">Email Address</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="field"
                />
              </div>
            </div>

            {/* Learning mode selector */}
            <div>
              <span className="field-label">Preferred Mode</span>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setLearningMode('online')}
                  className={`choice py-2.5 px-3 text-xs font-semibold ${learningMode === 'online' ? 'is-selected' : ''}`}
                >
                  Live Online Interactive
                </button>
                <button
                  type="button"
                  onClick={() => setLearningMode('offline')}
                  className={`choice py-2.5 px-3 text-xs font-semibold ${learningMode === 'offline' ? 'is-selected' : ''}`}
                >
                  In-Person (Mysore Campus)
                </button>
              </div>
            </div>

            {error && <p className="text-xs text-rose-500 font-medium">{error}</p>}

            <button type="submit" className="btn btn-accent w-full !py-3.5">
              <span>Submit Request &amp; Download Syllabus</span>
              <Send className="w-4 h-4" />
            </button>

            <div className="flex items-center justify-center gap-1.5 text-[11px] text-ink-faint pt-1">
              <ShieldCheck className="w-3.5 h-3.5 text-accent" />
              <span>Free 1-on-1 consultation · No obligation · Instant response</span>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default GuidanceModal;
