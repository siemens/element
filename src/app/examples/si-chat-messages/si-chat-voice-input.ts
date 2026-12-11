/**
 * Copyright (c) Siemens 2016 - 2026
 * SPDX-License-Identifier: MIT
 */
import { Component, inject, signal } from '@angular/core';
import { ChatInputAttachment, SiChatInputComponent } from '@siemens/element-ng/chat-messages';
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
    SiChatInputComponent,
    SiVoiceInputComponent,
    SiVoiceWaveformComponent,
    SiVoiceMicrophoneLevelDirective
  ],
  templateUrl: './si-chat-voice-input.html'
})
export class SampleComponent {
  private readonly logEvent = inject(LOG_EVENT);
  readonly value = signal('');
  readonly language = signal('');
  readonly mode = signal<'toggle' | 'push-to-talk'>('toggle');
  readonly useMicrophoneLevel = signal(true);
  readonly error = signal<string | undefined>(undefined);

  onListeningChange(listening: boolean): void {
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

  setMode(event: Event): void {
    const mode = (event.target as HTMLSelectElement).value;
    if (mode === 'toggle' || mode === 'push-to-talk') {
      this.mode.set(mode);
    }
  }

  sendMessage(event: { content: string; attachments: ChatInputAttachment[] }): void {
    this.logEvent(`Message sent: "${event.content}" with ${event.attachments.length} attachments`);
  }
}
