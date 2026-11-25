/**
 * Copyright (c) Siemens 2016 - 2026
 * SPDX-License-Identifier: MIT
 */
import { Component, inject, signal } from '@angular/core';
import { disabled, form, FormField } from '@angular/forms/signals';
import { ChatInputAttachment, SiChatInputComponent } from '@siemens/element-ng/chat-messages';
import { SiFormFieldComponent } from '@siemens/element-ng/form';
import {
  SiVoiceInputComponent,
  SiVoiceMicrophoneLevelDirective,
  SiVoiceWaveformComponent,
  VoiceInputError
} from '@siemens/element-ng/voice-input';
import { LOG_EVENT } from '@siemens/live-preview';

@Component({
  selector: 'app-sample',
  imports: [
    FormField,
    SiChatInputComponent,
    SiFormFieldComponent,
    SiVoiceInputComponent,
    SiVoiceWaveformComponent,
    SiVoiceMicrophoneLevelDirective
  ],
  templateUrl: './si-chat-voice-input.html',
  host: { class: 'p-5' }
})
export class SampleComponent {
  private readonly logEvent = inject(LOG_EVENT);
  readonly value = signal('');
  readonly listening = signal(false);
  readonly error = signal<string | undefined>(undefined);

  readonly config = signal({ language: '', useMicrophoneLevel: true });
  readonly configForm = form(this.config, path => {
    disabled(path.language, { when: () => this.listening() });
    disabled(path.useMicrophoneLevel, { when: () => this.listening() });
  });

  onListeningChange(listening: boolean): void {
    this.listening.set(listening);
    if (listening) {
      this.error.set(undefined);
    }
    this.logEvent(listening ? 'Dictation started' : 'Dictation ended');
  }

  onVoiceInputError(error: VoiceInputError): void {
    const message =
      error === 'not-allowed' || error === 'service-not-allowed'
        ? 'Microphone access is blocked. Allow microphone access in your browser settings, then try again.'
        : `Voice input failed: ${error}`;
    this.error.set(message);
    this.logEvent(`Voice input failed: ${error}`);
  }

  sendMessage(event: { content: string; attachments: ChatInputAttachment[] }): void {
    this.logEvent(`Message sent: "${event.content}" with ${event.attachments.length} attachments`);
  }
}
