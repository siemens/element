/**
 * Copyright (c) Siemens 2016 - 2026
 * SPDX-License-Identifier: MIT
 */
import { DOCUMENT } from '@angular/common';
import { inject, Injectable } from '@angular/core';

import { VoiceInputRecognition } from './si-voice-input.model';

/**
 * Provider for voice input recognition instances. Override to use a custom speech-to-text backend
 * or a test adapter. The default uses `SpeechRecognition` or `webkitSpeechRecognition` when
 * available.
 * @experimental
 */
@Injectable({ providedIn: 'root' })
export class SiVoiceInputProvider {
  private readonly recognitionCtor = (() => {
    const win = inject(DOCUMENT).defaultView as
      | (Window &
          Partial<
            Record<'SpeechRecognition' | 'webkitSpeechRecognition', new () => VoiceInputRecognition>
          >)
      | null;
    return win?.SpeechRecognition ?? win?.webkitSpeechRecognition;
  })();

  /** Whether voice input recognition is supported in the current environment. */
  readonly supported = !!this.recognitionCtor;

  /**
   * Creates a recognition instance for a dictation session.
   * Must return a new instance on every call.
   */
  create(): VoiceInputRecognition | undefined {
    return this.recognitionCtor ? new this.recognitionCtor() : undefined;
  }
}
