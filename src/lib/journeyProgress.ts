/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * TopQ Academy - Shared mountain-journey progress
 * The MountainBackground master timeline publishes the climber's progress here;
 * UI such as the top progress bar subscribes, so every readout matches the climber.
 */

export interface JourneyState {
  /** 0 = base of the mountain, 1 = summit (follows whole-document scroll) */
  progress: number;
  /** Course steps the climber has reached on the trail (0 = none yet) */
  step: number;
  /** Name of the last course step reached ('' before the first one) */
  stepName: string;
}

type Listener = (s: JourneyState) => void;

let state: JourneyState = { progress: 0, step: 0, stepName: '' };
const listeners = new Set<Listener>();

export const getJourneyState = () => state;

export const setJourneyState = (next: JourneyState) => {
  if (
    next.progress === state.progress &&
    next.step === state.step &&
    next.stepName === state.stepName
  ) {
    return;
  }
  state = next;
  listeners.forEach((fn) => fn(state));
};

export const subscribeJourney = (fn: Listener) => {
  listeners.add(fn);
  fn(state);
  return () => {
    listeners.delete(fn);
  };
};
