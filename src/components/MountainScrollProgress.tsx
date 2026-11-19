/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * TopQ Academy - MountainScrollProgress Component
 * Thin progress bar at the very top of the viewport (z-[60]) with a course-step
 * badge ("Step 2 / 6 · Machine Learning"). It mirrors the MountainBackground climber:
 * progress and step come from the shared journey store published by the master timeline,
 * so the bar and the climber can never disagree.
 */

import React, { useEffect, useRef } from 'react';
import { subscribeJourney, JourneyState } from '../lib/journeyProgress';
import { COURSE_STEPS } from '../data/journey';

const TOTAL_STEPS = COURSE_STEPS.length;
const stepLabel = (step: number) => `Step ${step} / ${TOTAL_STEPS}`;
/** Before the first signpost, name the course the climber is heading to. */
const stepNameLabel = (step: number, name: string) => (step === 0 ? `Next: ${COURSE_STEPS[0].name}` : name);

export const MountainScrollProgress: React.FC = () => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const fillRef = useRef<HTMLDivElement | null>(null);
  const tipRef = useRef<HTMLDivElement | null>(null);
  const badgeRef = useRef<HTMLDivElement | null>(null);
  const stepTextRef = useRef<HTMLSpanElement | null>(null);
  const stepNameRef = useRef<HTMLSpanElement | null>(null);
  const pctTextRef = useRef<HTMLSpanElement | null>(null);

  const scrollTimeoutRef = useRef<number | null>(null);
  const isHoveredRef = useRef(false);

  useEffect(() => {
    const updateScrollProgress = ({ progress: rawProgress, step, stepName }: JourneyState) => {
      const pct = Math.min(99.6, rawProgress * 100);

      // Direct GPU-accelerated DOM updates (zero React re-renders)
      if (fillRef.current) {
        fillRef.current.style.transform = `scaleX(${rawProgress})`;
      }
      if (tipRef.current) {
        tipRef.current.style.left = `${pct}%`;
      }
      if (badgeRef.current) {
        badgeRef.current.style.left = `${Math.max(8, Math.min(92, pct))}%`;
        badgeRef.current.style.opacity = '1';
        badgeRef.current.style.transform = 'translateX(-50%) translateY(0)';
      }

      if (stepTextRef.current) {
        stepTextRef.current.textContent = stepLabel(step);
      }

      if (pctTextRef.current) {
        pctTextRef.current.textContent = `${Math.round(rawProgress * 100)}%`;
      }

      if (stepNameRef.current) {
        stepNameRef.current.textContent = stepNameLabel(step, stepName);
      }

      // Hide badge after scrolling stops unless hovered
      if (scrollTimeoutRef.current) {
        window.clearTimeout(scrollTimeoutRef.current);
      }
      scrollTimeoutRef.current = window.setTimeout(() => {
        if (!isHoveredRef.current && badgeRef.current) {
          badgeRef.current.style.opacity = '0';
          badgeRef.current.style.transform = 'translateX(-50%) translateY(-8px)';
        }
      }, 1400);
    };

    // Mirror the climber: same master timeline progress and course step
    const unsubscribe = subscribeJourney(updateScrollProgress);

    return () => {
      unsubscribe();
      if (scrollTimeoutRef.current) {
        window.clearTimeout(scrollTimeoutRef.current);
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="fixed top-0 left-0 right-0 z-[60] pointer-events-auto select-none"
      onMouseEnter={() => {
        isHoveredRef.current = true;
        if (badgeRef.current) {
          badgeRef.current.style.opacity = '1';
          badgeRef.current.style.transform = 'translateX(-50%) translateY(0)';
        }
      }}
      onMouseLeave={() => {
        isHoveredRef.current = false;
        if (badgeRef.current) {
          badgeRef.current.style.opacity = '0';
          badgeRef.current.style.transform = 'translateX(-50%) translateY(-8px)';
        }
      }}
      role="progressbar"
      aria-label="Mountain Ascent Scroll Progress"
    >
      {/* Background Track */}
      <div className="w-full h-[3px] bg-[var(--line)] backdrop-blur-sm relative overflow-hidden">
        {/* Animated Progress Fill (GPU Accelerated transform scaleX) */}
        <div
          ref={fillRef}
          className="h-full w-full origin-left relative will-change-transform"
          style={{
            transform: 'scaleX(0)',
            background: 'linear-gradient(to right, var(--accent), var(--accent-2))',
            boxShadow: '0 0 10px color-mix(in srgb, var(--accent) 70%, transparent), 0 0 16px color-mix(in srgb, var(--accent-2) 40%, transparent)',
          }}
        >
          {/* Shimmer sweep effect */}
          <div
            className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent w-24 animate-[shimmer_2s_infinite]"
            style={{
              animationDuration: '2.2s',
            }}
          />
        </div>
      </div>

      {/* Leading Tip Glow & Mountain Summit Beacon */}
      <div
        ref={tipRef}
        className="absolute top-0 pointer-events-none will-change-[left]"
        style={{
          left: '0%',
          transform: 'translateX(-50%)',
        }}
      >
        <div className="w-3 h-3 -mt-[4.5px] rounded-full bg-white shadow-[0_0_12px_var(--accent),0_0_20px_var(--accent-2)] flex items-center justify-center">
          <div className="w-1.5 h-1.5 rounded-full bg-[var(--accent)] animate-ping opacity-75" />
        </div>
      </div>

      {/* Elegant Hover / Scroll Ascent Milestone Badge */}
      <div
        ref={badgeRef}
        className="hidden sm:block absolute top-[5.1rem] transition-all duration-200 pointer-events-none opacity-0 -translate-y-2 will-change-[left,opacity,transform]"
        style={{
          left: '8%',
          transform: 'translateX(-50%)',
        }}
      >
        <div className="flex items-center gap-2 px-3 py-1 rounded-full surface-raised shadow-lg text-[11px] font-medium text-ink whitespace-nowrap">
          <span className="flex items-center gap-1 text-accent font-bold">
            <svg
              className="w-3 h-3"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="m8 3 4 8 5-5 5 15H2L8 3z" />
            </svg>
            <span ref={stepTextRef}>{stepLabel(0)}</span>
          </span>
          <span className="w-1 h-1 rounded-full bg-[var(--line-strong)]" />
          <span ref={stepNameRef} className="font-semibold text-ink-muted">
            {stepNameLabel(0, '')}
          </span>
          <span
            ref={pctTextRef}
            className="px-1.5 py-0.2 rounded bg-[var(--accent-soft)] text-accent font-bold font-mono text-[10px]"
          >
            0%
          </span>
        </div>
      </div>
    </div>
  );
};

export default MountainScrollProgress;
