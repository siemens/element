/**
 * Copyright (c) Siemens 2016 - 2026
 * SPDX-License-Identifier: MIT
 */
import { DOCUMENT } from '@angular/common';
import {
  afterRenderEffect,
  booleanAttribute,
  Directive,
  ElementRef,
  inject,
  input
} from '@angular/core';

import { SiVoiceWaveformComponent } from './si-voice-waveform.component';

const FFT_SIZE = 256;
const GAIN = 4;
const NOISE_FLOOR = 0.02;

/**
 * Opt-in directive for `si-voice-waveform` that measures live microphone volume via the
 * Web Audio API while the waveform is rendered.
 *
 * Opt-in because `SpeechRecognition` does not expose audio levels, so metering opens a separate
 * `getUserMedia({ audio: true })` stream that requires raw microphone permission and may conflict
 * with speech recognition on some devices. Falls back to simulated waveform activity when
 * microphone access is denied or unavailable.
 *
 * @experimental
 */
@Directive({
  selector: 'si-voice-waveform[siVoiceMicrophoneLevel]'
})
export class SiVoiceMicrophoneLevelDirective {
  private readonly document = inject(DOCUMENT);
  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly waveform = inject(SiVoiceWaveformComponent, { self: true });
  private readonly samples = new Float32Array(FFT_SIZE);

  /**
   * Enables live microphone level metering while the host waveform is rendered and animations are enabled.
   * @defaultValue true
   */
  readonly enabled = input(true, { alias: 'siVoiceMicrophoneLevel', transform: booleanAttribute });

  constructor() {
    afterRenderEffect(onCleanup => {
      if (!this.enabled() || this.animationsDisabled()) {
        return;
      }

      const abort = new AbortController();
      void this.start(abort.signal);
      onCleanup(() => {
        abort.abort();
        this.waveform.setLevelSource(undefined);
      });
    });
  }

  private animationsDisabled(): boolean {
    const flag = this.document.defaultView
      ?.getComputedStyle(this.element.nativeElement)
      .getPropertyValue('--element-animations-enabled');
    return parseInt(flag ?? '', 10) === 0;
  }

  private async start(signal: AbortSignal): Promise<void> {
    const view = this.document.defaultView;
    const mediaDevices = view?.navigator.mediaDevices;
    const audioContextCtor = view?.AudioContext;
    if (!mediaDevices?.getUserMedia || !audioContextCtor) {
      return;
    }

    let stream: MediaStream | undefined;
    let context: AudioContext | undefined;

    const cleanup = (): void => {
      stream?.getTracks().forEach(track => track.stop());
      void context?.close().catch(() => undefined);
      stream = undefined;
      context = undefined;
    };

    signal.addEventListener('abort', cleanup, { once: true });

    try {
      stream = await mediaDevices.getUserMedia({ audio: true });
      signal.throwIfAborted();

      context = new audioContextCtor();
      const analyser = context.createAnalyser();
      analyser.fftSize = FFT_SIZE;
      context.createMediaStreamSource(stream).connect(analyser);
      await context.resume();
      signal.throwIfAborted();

      this.waveform.setLevelSource(() => this.sample(analyser));
    } catch {
      cleanup();
    }
  }

  private sample(analyser: AnalyserNode): number {
    analyser.getFloatTimeDomainData(this.samples);
    let sum = 0;
    for (const sample of this.samples) {
      sum += sample * sample;
    }
    const rms = Math.sqrt(sum / this.samples.length);
    return Math.min(1, Math.max(0, rms * GAIN - NOISE_FLOOR));
  }
}
