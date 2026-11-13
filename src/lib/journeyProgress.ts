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
  /** Altitude in metres at the climber's current position */
  altitude: number;
  /** Name of the ascent zone the climber is in */
  zone: string;
}

type Listener = (s: JourneyState) => void;

let state: JourneyState = { progress: 0, altitude: 1200, zone: 'Alpine Valley Stream' };
const listeners = new Set<Listener>();

export const getJourneyState = () => state;

export const setJourneyState = (next: JourneyState) => {
  if (
    next.progress === state.progress &&
    next.altitude === state.altitude &&
    next.zone === state.zone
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
