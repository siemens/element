/**
 * Copyright (c) Siemens 2016 - 2026
 * SPDX-License-Identifier: MIT
 */
import {
  booleanAttribute,
  DestroyRef,
  Directive,
  effect,
  ElementRef,
  inject,
  input,
  model,
  output,
  signal,
  untracked
} from '@angular/core';
import { outputFromObservable, toObservable } from '@angular/core/rxjs-interop';
import {
  injectSiTranslateService,
  TranslatableString,
  t
} from '@siemens/element-translate-ng/translate';
import { distinctUntilChanged, skip } from 'rxjs';

import { VoiceInputError, VoiceInputMode, VoiceInputRecognition } from './si-voice-input.model';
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
    '[attr.aria-pressed]': "mode() === 'toggle' ? listening() : null",
    '[attr.aria-label]': 'label()',
    '(click)': 'onClick()',
    '(pointerdown)': 'onPointerDown($event)',
    '(pointerup)': 'onPointerUp($event)',
    '(pointercancel)': 'onPointerCancel($event)',
    '(lostpointercapture)': 'onPointerCancel($event)',
    '(keydown)': 'onKeyDown($event)',
    '(keydown.escape)': 'onEscape($event)',
    '(keyup)': 'onKeyUp($event)',
    '(blur)': 'onBlur()'
  },
  exportAs: 'siVoiceInput'
})
export class SiVoiceInputDirective {
  private readonly provider = inject(SiVoiceInputProvider);
  private readonly element = inject<ElementRef<HTMLButtonElement>>(ElementRef).nativeElement;
  private readonly destroyRef = inject(DestroyRef);
  private readonly translate = injectSiTranslateService();
  private readonly defaultStartLabel = t(() => $localize`:@@SI_VOICE_INPUT.START:Start dictation`);
  private readonly defaultStopLabel = t(() => $localize`:@@SI_VOICE_INPUT.STOP:Stop dictation`);
  private readonly defaultHoldLabel = t(() => $localize`:@@SI_VOICE_INPUT.HOLD:Hold to dictate`);
  private readonly defaultReleaseLabel = t(
    () => $localize`:@@SI_VOICE_INPUT.RELEASE:Release to stop`
  );
  private readonly _listening = signal(false);
  private recognition?: VoiceInputRecognition;
  private stopping = false;
  private savedDraft = '';
  private attemptTranscript = '';
  private hold?: { key: string } | { pointerId: number };

  /** Draft text updated with partial and final transcripts. @defaultValue '' */
  readonly value = model('');
  /** Disables the button and cancels any active recognition. @defaultValue false */
  readonly disabled = input(false, { transform: booleanAttribute });
  /** Interaction mode: click to toggle or hold for push-to-talk. @defaultValue 'toggle' */
  readonly mode = input<VoiceInputMode>('toggle');
  /** Keeps recognizing after an utterance ends. @defaultValue false */
  readonly continuous = input(false, { transform: booleanAttribute });
  /** BCP 47 recognition language; empty uses the browser default. @defaultValue '' */
  readonly lang = input('');
  /**
   * Accessible label while idle. Defaults to `"Start dictation"` in toggle mode and
   * `"Hold to dictate"` in push-to-talk mode.
   */
  readonly startLabel = input<TranslatableString>();
  /**
   * Accessible label while listening. Defaults to `"Stop dictation"` in toggle mode and
   * `"Release to stop"` in push-to-talk mode.
   */
  readonly stopLabel = input<TranslatableString>();
  /** Whether a recognition adapter is available in the current environment. */
  readonly supported = this.provider.supported;
  /** Whether recognition is active, including startup and finalization. */
  readonly listening = this._listening.asReadonly();
  /** Translated accessible label for the current state. */
  readonly label = this.translate.translateSignal(() => {
    if (this.listening()) {
      return (
        this.stopLabel() ??
        (this.mode() === 'push-to-talk' ? this.defaultReleaseLabel : this.defaultStopLabel)
      );
    }
    return (
      this.startLabel() ??
      (this.mode() === 'push-to-talk' ? this.defaultHoldLabel : this.defaultStartLabel)
    );
  });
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
    effect(() => {
      this.mode();
      untracked(() => this.cancel());
    });
  }

  /** Starts a recognition session. Ignored if already active or disabled. */
  start(): void {
    if (this.disabled() || this.listening()) {
      return;
    }
    this.savedDraft = this.value();
    this.attemptTranscript = '';
    this.stopping = false;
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
    if (!this.listening() || this.stopping) {
      return;
    }
    this.stopping = true;
    this.hold = undefined;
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
    if (this.mode() === 'push-to-talk') {
      return;
    }
    if (this.listening()) {
      this.stop();
    } else {
      this.start();
    }
  }

  protected onPointerDown(event: PointerEvent): void {
    if (
      this.mode() !== 'push-to-talk' ||
      event.button !== 0 ||
      this.disabled() ||
      !this.supported ||
      this.listening()
    ) {
      return;
    }
    if (typeof this.element.setPointerCapture === 'function') {
      try {
        this.element.setPointerCapture(event.pointerId);
      } catch {
        // Synthetic or already-released pointers cannot be captured.
      }
    }
    this.hold = { pointerId: event.pointerId };
    this.start();
  }

  protected onPointerUp(event: PointerEvent): void {
    if (
      event.button === 0 &&
      this.hold &&
      'pointerId' in this.hold &&
      this.hold.pointerId === event.pointerId
    ) {
      this.hold = undefined;
      this.stop();
    }
  }

  protected onPointerCancel(event: PointerEvent): void {
    if (this.hold && 'pointerId' in this.hold && this.hold.pointerId === event.pointerId) {
      this.cancel();
    }
  }

  protected onKeyDown(event: KeyboardEvent): void {
    if (this.mode() === 'push-to-talk' && (event.key === ' ' || event.key === 'Enter')) {
      event.preventDefault();
      if (!event.repeat && !this.disabled() && this.supported && !this.listening()) {
        this.hold = { key: event.code || event.key };
        this.start();
      }
    }
  }

  protected onEscape(event: Event): void {
    if (this.listening()) {
      event.preventDefault();
      this.cancel();
    }
  }

  protected onKeyUp(event: KeyboardEvent): void {
    if (
      (event.key === ' ' || event.key === 'Enter') &&
      this.hold &&
      'key' in this.hold &&
      this.hold.key === (event.code || event.key)
    ) {
      event.preventDefault();
      this.hold = undefined;
      this.stop();
    }
  }

  protected onBlur(): void {
    if (this.hold) {
      this.cancel();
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
    this.stopping = false;
    this.hold = undefined;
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
