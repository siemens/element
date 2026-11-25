/**
 * Copyright (c) Siemens 2016 - 2026
 * SPDX-License-Identifier: MIT
 */
import { afterNextRender, Component, inject, Injector, signal } from '@angular/core';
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
  private readonly injector = inject(Injector);
  readonly value = signal('');
  readonly language = signal('');
  readonly listening = signal(false);
  readonly autoSend = signal(false);
  readonly useMicrophoneLevel = signal(true);
  readonly error = signal<string | undefined>(undefined);

  onListeningChange(listening: boolean): void {
    this.listening.set(listening);
    if (listening) {
      this.error.set(undefined);
    }
    this.logEvent(listening ? 'Dictation started' : 'Dictation ended');
  }

  onDictationCompleted(transcript: string, chat: SiChatInputComponent): void {
    if (this.autoSend() && transcript) {
      // Wait for [disabled]="voiceInput.listening()" to clear before submitting.
      afterNextRender(() => chat.submit(), { injector: this.injector });
    }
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
