/**
 * Copyright (c) Siemens 2016 - 2026
 * SPDX-License-Identifier: MIT
 */

/**
 * Web Speech API error codes plus `'unknown'`.
 * @experimental
 */
export type VoiceInputError = SpeechRecognitionErrorCode | 'unknown';

/**
 * Interaction mode for `SiVoiceInputDirective` and `SiVoiceInputComponent`:
 * - `'toggle'`: click to start and stop dictation.
 * - `'push-to-talk'`: hold the pointer or key (`Space`/`Enter`) to dictate and release to stop.
 * @experimental
 */
export type VoiceInputMode = 'toggle' | 'push-to-talk';

/**
 * Waveform display mode for `SiVoiceInputComponent`:
 * - `'none'`: no waveform.
 * - `'simulated'`: animated waveform using simulated activity.
 * - `'microphone'`: drives the waveform from live microphone volume via the Web Audio API.
 * @experimental
 */
export type VoiceInputWaveformMode = 'none' | 'simulated' | 'microphone';

/** A Web Speech API recognition result event. @experimental */
export interface VoiceInputResultEvent {
  /** Results for the current recognition session, including interim results. */
  results: ArrayLike<{
    readonly isFinal: boolean;
    readonly [index: number]: { readonly transcript: string };
  }>;
}

/**
 * Browser or application-provided Web Speech API adapter.
 * Structural subset of the Web Speech API
 * {@link https://developer.mozilla.org/en-US/docs/Web/API/SpeechRecognition | SpeechRecognition}
 * interface.
 * @experimental
 */
export interface VoiceInputRecognition {
  /** Whether recognition continues after an utterance. */
  continuous: boolean;
  /** Whether partial results are returned. */
  interimResults: boolean;
  /** Recognition language as a BCP 47 tag. */
  lang: string;
  /** Called when recognition has finished delivering results. */
  onend: (() => void) | null;
  /** Called for partial and final recognition results. */
  onresult: ((event: VoiceInputResultEvent) => void) | null;
  /** Called when recognition fails. */
  onerror: ((event: { error: string }) => void) | null;
  /** Request recognition and microphone permission. */
  start(): void;
  /** Stop recognition, allowing final results to arrive. */
  stop(): void;
  /** Abort recognition without waiting for final results. */
  abort(): void;
}
