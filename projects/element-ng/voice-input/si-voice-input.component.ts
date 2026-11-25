/**
 * Copyright (c) Siemens 2016 - 2026
 * SPDX-License-Identifier: MIT
 */
import {
  booleanAttribute,
  Component,
  computed,
  inject,
  input,
  model,
  output,
  viewChild
} from '@angular/core';
import { elementStopFilled, elementVoice } from '@siemens/element-icons';
import { addIcons, SiIconComponent } from '@siemens/element-ng/icon';
import { SiTooltipDirective } from '@siemens/element-ng/tooltip';
import { SiTranslatePipe, TranslatableString, t } from '@siemens/element-translate-ng/translate';

import {
  SI_VOICE_INPUT_RECOGNITION,
  SiVoiceInputDirective,
  VoiceInputError
} from './si-voice-input.directive';

/**
 * Standardized voice input button built on top of `SiVoiceInputDirective`.
 * Provides Element button styling, microphone/stop icons, tooltip, accessible labels,
 * and a live status announcement while recording.
 * Browser recognition may transmit audio to the browser vendor's service.
 *
 * @experimental
 */
@Component({
  selector: 'si-voice-input',
  imports: [SiIconComponent, SiTooltipDirective, SiTranslatePipe, SiVoiceInputDirective],
  template: `
    <button
      #voiceInput="siVoiceInput"
      type="button"
      class="btn btn-tertiary-ghost btn-icon"
      siVoiceInput
      [continuous]="continuous()"
      [disabled]="disabled()"
      [lang]="lang()"
      [mode]="mode()"
      [startLabel]="startLabel()"
      [stopLabel]="stopLabel()"
      [siTooltip]="voiceInput.label()"
      [(value)]="value"
      (listeningChange)="listeningChange.emit($event)"
      (completed)="completed.emit($event)"
      (errorOccurred)="errorOccurred.emit($event)"
    >
      <si-icon [icon]="voiceInput.listening() ? icons.elementStopFilled : icons.elementVoice" />
    </button>
    <span class="visually-hidden" role="status">{{
      voiceInput.listening() ? (listeningLabel() | translate) : ''
    }}</span>
  `,
  host: {
    class: 'd-inline-flex align-items-center'
  }
})
export class SiVoiceInputComponent {
  private readonly voiceInput = viewChild(SiVoiceInputDirective);
  protected readonly icons = addIcons({ elementVoice, elementStopFilled });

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
   * Accessible label and tooltip while idle. Defaults to `"Start dictation"` in toggle mode and
   * `"Hold to dictate"` in push-to-talk mode.
   */
  readonly startLabel = input<TranslatableString>();
  /**
   * Accessible label and tooltip while listening. Defaults to `"Stop dictation"` in toggle mode
   * and `"Release to stop"` in push-to-talk mode.
   */
  readonly stopLabel = input<TranslatableString>();
  /**
   * Screen-reader live status text announced while listening.
   *
   * @defaultValue
   * ```
   * t(() => $localize`:@@SI_VOICE_INPUT.LISTENING:Listening…`)
   * ```
   */
  readonly listeningLabel = input(t(() => $localize`:@@SI_VOICE_INPUT.LISTENING:Listening…`));

  /** Whether a recognition adapter is available in the current environment. */
  readonly supported = !!inject(SI_VOICE_INPUT_RECOGNITION);
  /** Whether recognition is active, including startup and finalization. */
  readonly listening = computed(() => this.voiceInput()?.listening() ?? false);
  /** Emitted when recognition starts (`true`) or ends (`false`). */
  readonly listeningChange = output<boolean>();
  /** Emitted with the recognized transcript when an attempt completes normally. */
  readonly completed = output<string>();
  /** Emitted when recognition fails. */
  readonly errorOccurred = output<VoiceInputError>();

  /** Starts a recognition session. Ignored if already active or disabled. */
  start(): void {
    this.voiceInput()?.start();
  }

  /** Stops recognition and retains final transcripts once the provider finishes. */
  stop(): void {
    this.voiceInput()?.stop();
  }

  /** Aborts the attempt and restores the pre-recognition draft. */
  cancel(): void {
    this.voiceInput()?.cancel();
  }
}
