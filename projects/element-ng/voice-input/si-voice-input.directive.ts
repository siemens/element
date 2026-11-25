/**
 * Copyright (c) Siemens 2016 - 2026
 * SPDX-License-Identifier: MIT
 */
import { DOCUMENT } from '@angular/common';
import {
  booleanAttribute,
  computed,
  DestroyRef,
  Directive,
  effect,
  ElementRef,
  inject,
  InjectionToken,
  input,
  model,
  output,
  signal
} from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import {
  injectSiTranslateService,
  TranslatableString,
  t
} from '@siemens/element-translate-ng/translate';
import { switchMap } from 'rxjs';

/**
 * Web Speech API error codes plus `'unsupported'` and `'unknown'`.
 * @experimental
 */
export type VoiceInputError =
  | 'no-speech'
  | 'aborted'
  | 'audio-capture'
  | 'network'
  | 'not-allowed'
  | 'service-not-allowed'
  | 'bad-grammar'
  | 'language-not-supported'
  | 'unsupported'
  | 'unknown';

const VOICE_INPUT_ERRORS: Record<VoiceInputError, true> = {
  'no-speech': true,
  aborted: true,
  'audio-capture': true,
  network: true,
  'not-allowed': true,
  'service-not-allowed': true,
  'bad-grammar': true,
  'language-not-supported': true,
  unsupported: true,
  unknown: true
};

const toVoiceInputError = (error: string): VoiceInputError =>
  Object.hasOwn(VOICE_INPUT_ERRORS, error) ? (error as VoiceInputError) : 'unknown';

/** A Web Speech API recognition result event. @experimental */
export interface VoiceInputResultEvent {
  /** Results for the current recognition session, including interim results. */
  results: ArrayLike<{
    readonly isFinal: boolean;
    readonly [index: number]: { readonly transcript: string };
  }>;
}

/** Browser or application-provided Web Speech API adapter. @experimental */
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

/**
 * Factory for recognition instances. Override to use another provider or a test adapter.
 * The default uses SpeechRecognition or webkitSpeechRecognition when available.
 * @experimental
 */
export const SI_VOICE_INPUT_RECOGNITION = new InjectionToken<
  (() => VoiceInputRecognition) | undefined
>('si-voice-input-recognition', {
  providedIn: 'root',
  factory: () => {
    const window = inject(DOCUMENT).defaultView as
      | (Window &
          Partial<
            Record<'SpeechRecognition' | 'webkitSpeechRecognition', new () => VoiceInputRecognition>
          >)
      | null;
    const recognitionConstructor = window?.SpeechRecognition ?? window?.webkitSpeechRecognition;
    return recognitionConstructor ? () => new recognitionConstructor() : undefined;
  }
});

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
  private readonly createRecognition = inject(SI_VOICE_INPUT_RECOGNITION);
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
  /** Monotonic session counter incremented on start and detach to ignore stale callbacks and re-entrant restarts. */
  private attempt = 0;

  /** Draft text updated with partial and final transcripts. @defaultValue '' */
  readonly value = model('');
  /** Disables the button and cancels any active recognition. @defaultValue false */
  readonly disabled = input(false, { transform: booleanAttribute });
  /** Interaction mode: click to toggle or hold for push-to-talk. @defaultValue 'toggle' */
  readonly mode = input<'toggle' | 'push-to-talk'>('toggle');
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
  readonly supported = !!this.createRecognition;
  /** Whether recognition is active, including startup and finalization. */
  readonly listening = this._listening.asReadonly();
  /** Translated accessible label for the current state. */
  readonly label = toSignal(
    toObservable(
      computed(() => {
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
      })
    ).pipe(switchMap(label => this.translate.translateAsync(label))),
    { initialValue: '' }
  );
  /** Emitted when recognition starts (`true`) or ends (`false`). */
  readonly listeningChange = output<boolean>();
  /** Emitted with the recognized transcript when an attempt completes normally. */
  readonly completed = output<string>();
  /** Emitted when recognition fails. */
  readonly errorOccurred = output<VoiceInputError>();
  constructor() {
    this.destroyRef.onDestroy(() => this.endRecognition(this.detach(), 'abort'));
    effect(() => {
      if (this.disabled()) {
        this.cancel();
      }
    });
  }

  /** Starts a recognition session. Ignored if already active or disabled. */
  start(): void {
    if (this.destroyRef.destroyed || this.disabled() || this._listening()) {
      return;
    }
    if (!this.createRecognition) {
      this.errorOccurred.emit('unsupported');
      return;
    }
    this.savedDraft = this.value();
    this.attemptTranscript = '';
    this.stopping = false;
    const attempt = ++this.attempt;
    this._listening.set(true);
    this.listeningChange.emit(true);
    // listeningChange runs synchronously; a listener may cancel, stop, or cancel and restart (incrementing this.attempt).
    if (this.attempt !== attempt || !this._listening()) {
      return;
    }
    if (this.stopping) {
      this.finish('');
      return;
    }
    try {
      const recognition = this.createRecognition();
      this.recognition = recognition;
      const isCurrentAttempt = (): boolean =>
        this.attempt === attempt && this.recognition === recognition;
      recognition.continuous = this.continuous();
      recognition.interimResults = true;
      recognition.lang = this.lang();
      recognition.onresult = event => {
        if (!isCurrentAttempt()) {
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
        if (isCurrentAttempt()) {
          this.fail(toVoiceInputError(event.error));
        }
      };
      recognition.onend = () => {
        if (isCurrentAttempt()) {
          this.detach();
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
    if (!this._listening() || this.stopping) {
      return;
    }
    this.stopping = true;
    this.endRecognition(this.recognition, 'stop');
  }

  /** Aborts the attempt and restores the pre-recognition draft. */
  cancel(): void {
    if (!this.listening()) {
      return;
    }
    const recognition = this.detach();
    this.value.set(this.savedDraft);
    try {
      this.endRecognition(recognition, 'abort');
    } finally {
      this.finish();
    }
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

  private detach(): VoiceInputRecognition | undefined {
    this.attempt++;
    this.stopping = false;
    this.hold = undefined;
    const recognition = this.recognition;
    this.recognition = undefined;
    if (recognition) {
      recognition.onend = null;
      recognition.onresult = null;
      recognition.onerror = null;
    }
    return recognition;
  }

  private finish(completedTranscript?: string): void {
    const attempt = this.attempt;
    this.stopping = false;
    this.hold = undefined;
    this._listening.set(false);
    this.listeningChange.emit(false);
    // Skip completed if a synchronous listeningChange listener already started a new attempt.
    if (completedTranscript !== undefined && this.attempt === attempt) {
      this.completed.emit(completedTranscript);
    }
  }

  private fail(error: VoiceInputError): void {
    const recognition = this.detach();
    this.endRecognition(recognition, 'abort');
    this.errorOccurred.emit(error);
    this.finish();
  }
}
