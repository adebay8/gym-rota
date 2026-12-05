'use client';

import { REST_TONE_FREQUENCIES_HZ, REST_TONE_GAP_S, REST_TONE_LENGTH_S } from './session.constants.ts';

let context: AudioContext | null = null;

/** iOS only lets a page make sound after a tap; ticking a set is that tap, so the context is unlocked then. */
export function primeRestSound(): void {
  try {
    context ??= new AudioContext();
    if (context.state === 'suspended') void context.resume();
  } catch {
    context = null;
  }
}

/** Two short rising tones when rest is over. iPhones can't vibrate from a web page, so this is the cue. */
export function playRestOver(): void {
  if (!context || context.state !== 'running') return;
  const start = context.currentTime;
  REST_TONE_FREQUENCIES_HZ.forEach((frequency, index) => {
    if (!context) return;
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    const at = start + index * (REST_TONE_LENGTH_S + REST_TONE_GAP_S);
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(0.0001, at);
    gain.gain.exponentialRampToValueAtTime(0.3, at + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + REST_TONE_LENGTH_S);
    oscillator.connect(gain).connect(context.destination);
    oscillator.start(at);
    oscillator.stop(at + REST_TONE_LENGTH_S);
  });
}
