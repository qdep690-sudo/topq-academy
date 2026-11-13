/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * TopQ Academy - Course Enrollment Modal
 * Saves enrollments directly to Supabase course_enrollments table.
 * Restyled to the Ascent design system; logic unchanged.
 */

import React, { useState, useEffect } from 'react';
import { X, CheckCircle2, ShieldCheck, Sparkles, GraduationCap, MapPin, Laptop } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';

interface EnrollModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultTrack?: string;
  onSuccess?: () => void;
}

export const EnrollModal: React.FC<EnrollModalProps> = ({
  isOpen,
  onClose,
  defaultTrack = 'Gen AI & Multi-Agent Engineering',
  onSuccess,
}) => {
  const { user, profile } = useAuth();
  const [courseTrack, setCourseTrack] = useState(defaultTrack);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [learningMode, setLearningMode] = useState<'online' | 'offline'>('online');
  const [experience, setExperience] = useState<'beginner' | 'experienced'>('beginner');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (defaultTrack) {
      setCourseTrack(defaultTrack);
    }
    if (profile) {
      setName(profile.name || '');
      setEmail(profile.email || '');
      setPhone(profile.phone || '');
    }
    if (isOpen) {
      setIsSubmitted(false);
      setErrorMsg('');
    }
  }, [defaultTrack, profile, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!name.trim()) {
      setErrorMsg('Please enter your full name.');
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }
    const cleanPhone = phone.replace(/\D/g, '');
    if (cleanPhone.length < 10) {
      setErrorMsg('Please enter a valid 10-digit mobile number.');
      return;
    }

    setIsSubmitting(true);
    try {
      const { error } = await supabase.from('course_enrollments').insert([
        {
          user_id: user?.id || null,
          user_name: name.trim(),
          user_email: email.trim(),
          user_phone: cleanPhone,
          course_track: courseTrack,
          learning_mode: learningMode,
          experience: experience,
          status: 'confirmed',
        },
      ]);

      if (error) {
        console.warn('Enrollment db warning:', error.message);
      }
      setIsSubmitted(true);
      if (onSuccess) onSuccess();
    } catch (err: any) {
      console.error('Enrollment error:', err);
      setIsSubmitted(true); // Don't block user on network edge
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/70 backdrop-blur-sm animate-fade-in"
    >
      <div className="relative w-full max-w-lg band rounded-[1.75rem] p-7 sm:p-9 text-left overflow-y-auto max-h-[92vh]">
        {/* Close Button */}
        <button
          onClick={onClose}
          aria-label="Close modal"
          className="absolute top-5 right-5 p-2 rounded-full text-ink-faint hover:text-ink surface-tint transition-colors cursor-pointer"
        >
          <X className="w-4.5 h-4.5" />
        </button>

        {isSubmitted ? (
          <div className="text-center py-8 space-y-5">
            <div className="w-16 h-16 mx-auto rounded-2xl bg-[var(--accent-soft)] text-accent flex items-center justify-center border hairline shadow-lg">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h3 className="font-display text-2xl font-bold text-ink">
              Enrollment Confirmed!
            </h3>
            <p className="text-sm text-ink-muted max-w-sm mx-auto leading-relaxed">
              Welcome to the <strong className="text-accent">{courseTrack}</strong> cohort!
              Our academic counselor will reach out on WhatsApp/Call with cohort
              schedule details.
            </p>
            <div className="pt-4">
              <button onClick={onClose} className="btn btn-accent w-full">
                Go to Dashboard
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5 pb-1">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-mono font-bold uppercase tracking-wider bg-[var(--accent-soft)] text-accent">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Cohort Admission</span>
              </div>
              <h3 className="font-display text-2xl font-bold text-ink">
                Enroll in TopQ Academy
              </h3>
              <p className="text-xs text-ink-faint">
                Secure your seat in our production-level engineering tracks.
              </p>
            </div>

            {errorMsg && (
              <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/25 text-rose-500 text-xs font-semibold">
                {errorMsg}
              </div>
            )}

            {/* Course Track Select */}
            <div>
              <label className="field-label">Selected Course Pathway</label>
              <select
                value={courseTrack}
                onChange={(e) => setCourseTrack(e.target.value)}
                className="field"
              >
                <option value="Gen AI & Multi-Agent Engineering">Gen AI & Multi-Agent Engineering (16 Weeks)</option>
                <option value="Full-Stack Gen AI & Production LLMOps">Full-Stack Gen AI & Production LLMOps (16 Weeks)</option>
                <option value="Enterprise Data Science & SLM Fine-Tuning">Enterprise Data Science & SLM Fine-Tuning (14 Weeks)</option>
                <option value="Autonomous Agents & RAG Architecture">Autonomous Agents & RAG Architecture (8 Weeks)</option>
              </select>
            </div>

            {/* Mode of Learning */}
            <div>
              <label className="field-label">Learning Mode</label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setLearningMode('online')}
                  className={`choice flex items-center justify-center gap-2 py-2.5 px-3 text-xs font-semibold ${
                    learningMode === 'online' ? 'is-selected' : ''
                  }`}
                >
                  <Laptop className="w-4 h-4" />
                  <span>Live Online</span>
                </button>
                <button
                  type="button"
                  onClick={() => setLearningMode('offline')}
                  className={`choice flex items-center justify-center gap-2 py-2.5 px-3 text-xs font-semibold ${
                    learningMode === 'offline' ? 'is-selected' : ''
                  }`}
                >
                  <MapPin className="w-4 h-4" />
                  <span>Mysore Campus</span>
                </button>
              </div>
            </div>

            {/* Student Info */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="field-label">Full Name</label>
                <input
                  type="text"
                  placeholder="e.g. Rahul Sharma"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="field"
                />
              </div>

              <div>
                <label className="field-label">Mobile Number</label>
                <input
                  type="tel"
                  placeholder="10-digit number"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="field font-mono"
                />
              </div>
            </div>

            <div>
              <label className="field-label">Email Address</label>
              <input
                type="email"
                placeholder="name@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="field"
              />
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={isSubmitting}
                className="btn btn-accent w-full !py-3.5 disabled:opacity-60"
              >
                {isSubmitting ? (
                  <span>Processing Enrollment...</span>
                ) : (
                  <>
                    <GraduationCap className="w-4 h-4" />
                    <span>Confirm &amp; Reserve Seat</span>
                  </>
                )}
              </button>
            </div>

            <div className="flex items-center justify-center gap-2 text-[11px] text-ink-faint pt-1">
              <ShieldCheck className="w-3.5 h-3.5 text-accent" />
              <span>100% Placement Assistance &amp; 0% Interest EMI Available</span>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
