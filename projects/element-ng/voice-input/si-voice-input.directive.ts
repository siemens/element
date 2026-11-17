/**
 * Copyright (c) Siemens 2016 - 2026
 * SPDX-License-Identifier: MIT
 */
import {
  booleanAttribute,
  DestroyRef,
  Directive,
  effect,
  inject,
  input,
  model,
  output,
  signal,
  untracked
} from '@angular/core';
import { outputFromObservable, toObservable } from '@angular/core/rxjs-interop';
import { injectSiTranslateService, t } from '@siemens/element-translate-ng/translate';
import { distinctUntilChanged, skip } from 'rxjs';

import { VoiceInputError, VoiceInputRecognition } from './si-voice-input.model';
import { SiVoiceInputProvider } from './si-voice-input.provider';

/**
 * Adds voice input recognition to a button.
 * Browser recognition may transmit audio to the browser vendor's service.
 * @experimental
 */
@Directive({
  selector: 'button[siVoiceInput]',
  host: {
    '[disabled]': 'disabled() || !supported',
    '[attr.aria-pressed]': 'listening()',
    '[attr.aria-label]': 'label()',
    '(click)': 'onClick()'
  },
  exportAs: 'siVoiceInput'
})
export class SiVoiceInputDirective {
  private readonly provider = inject(SiVoiceInputProvider);
  private readonly destroyRef = inject(DestroyRef);
  private readonly translate = injectSiTranslateService();
  private readonly _listening = signal(false);
  private recognition?: VoiceInputRecognition;
  private savedDraft = '';
  private attemptTranscript = '';

  /** Draft text updated with partial and final transcripts. @defaultValue '' */
  readonly value = model('');
  /** Disables the button and cancels any active recognition. @defaultValue false */
  readonly disabled = input(false, { transform: booleanAttribute });
  /** Keeps recognizing after an utterance ends. @defaultValue false */
  readonly continuous = input(false, { transform: booleanAttribute });
  /** BCP 47 recognition language; empty uses the browser default. @defaultValue '' */
  readonly lang = input('');
  /**
   * Accessible label while idle.
   *
   * @defaultValue
   * ```
   * t(() => $localize`:@@SI_VOICE_INPUT.START:Start dictation`)
   * ```
   */
  readonly startLabel = input(t(() => $localize`:@@SI_VOICE_INPUT.START:Start dictation`));
  /**
   * Accessible label while listening.
   *
   * @defaultValue
   * ```
   * t(() => $localize`:@@SI_VOICE_INPUT.STOP:Stop dictation`)
   * ```
   */
  readonly stopLabel = input(t(() => $localize`:@@SI_VOICE_INPUT.STOP:Stop dictation`));
  /** Whether a recognition adapter is available in the current environment. */
  readonly supported = this.provider.supported;
  /** Whether recognition is active, including startup and finalization. */
  readonly listening = this._listening.asReadonly();
  /** Translated accessible label for the current state. */
  readonly label = this.translate.translateSignal(() =>
    this.listening() ? this.stopLabel() : this.startLabel()
  );
  /** Emitted when recognition starts (`true`) or ends (`false`). */
  readonly listeningChange = outputFromObservable(
    toObservable(this._listening).pipe(distinctUntilChanged(), skip(1))
  );
  /** Emitted with the recognized transcript when an attempt completes normally. */
  readonly completed = output<string>();
  /** Emitted when recognition fails. */
  readonly errorOccurred = output<VoiceInputError>();

  constructor() {
    this.destroyRef.onDestroy(() => this.abortRecognition());
    effect(() => {
      if (this.disabled()) {
        untracked(() => this.cancel());
      }
    });
  }

  /** Starts a recognition session. */
  start(): void {
    this.savedDraft = this.value();
    this.attemptTranscript = '';
    this._listening.set(true);
    try {
      const recognition = this.provider.create()!;
      this.recognition = recognition;
      // Providers may still deliver events after abort().
      const isCurrent = (): boolean => this.recognition === recognition;
      recognition.continuous = this.continuous();
      recognition.interimResults = true;
      recognition.lang = this.lang();
      recognition.onresult = event => {
        if (!isCurrent()) {
          return;
        }
        const transcript = Array.from(event.results, result => result[0]?.transcript.trim())
          .filter(Boolean)
          .join(' ');
        this.attemptTranscript = transcript;
        const saved = this.savedDraft.trimEnd();
        this.value.set(
          transcript ? (saved ? `${saved} ${transcript}` : transcript) : this.savedDraft
        );
      };
      recognition.onerror = event => {
        if (isCurrent()) {
          this.fail(event.error as VoiceInputError);
        }
      };
      recognition.onend = () => {
        if (isCurrent()) {
          this.recognition = undefined;
          this.finish(this.attemptTranscript);
        }
      };
      recognition.start();
    } catch {
      this.fail('unknown');
    }
  }

  /** Stops recognition and retains final transcripts once the provider finishes. */
  stop(): void {
    this.endRecognition(this.recognition, 'stop');
  }

  /** Aborts the attempt and restores the pre-recognition draft. */
  cancel(): void {
    if (!this.listening()) {
      return;
    }
    this.abortRecognition();
    this.value.set(this.savedDraft);
    this.finish();
  }

  protected onClick(): void {
    if (this.listening()) {
      this.stop();
    } else {
      this.start();
    }
  }

  private endRecognition(
    recognition: VoiceInputRecognition | undefined,
    action: 'stop' | 'abort'
  ): void {
    try {
      recognition?.[action]();
    } catch {
      if (action === 'stop') {
        this.fail('unknown');
      }
    }
  }

  private abortRecognition(): void {
    const recognition = this.recognition;
    // Clear first, as abort() may invoke callbacks synchronously.
    this.recognition = undefined;
    this.endRecognition(recognition, 'abort');
  }

  private finish(completedTranscript?: string): void {
    this._listening.set(false);
    if (completedTranscript !== undefined) {
      this.completed.emit(completedTranscript);
    }
  }

  private fail(error: VoiceInputError): void {
    this.abortRecognition();
    this.finish();
    this.errorOccurred.emit(error);
  }
}
