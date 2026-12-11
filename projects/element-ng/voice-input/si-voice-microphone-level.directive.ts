/**
 * Copyright (c) Siemens 2016 - 2026
 * SPDX-License-Identifier: MIT
 */
import { DOCUMENT } from '@angular/common';
import { booleanAttribute, DestroyRef, Directive, inject, input } from '@angular/core';

import { SI_VOICE_LEVEL_SOURCE, VoiceLevelSource } from './si-voice-waveform.component';

const FFT_SIZE = 256;
const GAIN = 4;
const NOISE_FLOOR = 0.02;

/**
 * Opt-in directive for `si-voice-waveform` that measures live microphone volume via the
 * Web Audio API while the waveform is actively sampling.
 *
 * Opens a separate `getUserMedia({ audio: true })` stream alongside speech recognition.
 * Falls back to simulated waveform activity when microphone access is denied or unavailable.
 *
 * @experimental
 */
@Directive({
  selector: 'si-voice-waveform[siVoiceMicrophoneLevel]',
  providers: [{ provide: SI_VOICE_LEVEL_SOURCE, useExisting: SiVoiceMicrophoneLevelDirective }]
})
export class SiVoiceMicrophoneLevelDirective implements VoiceLevelSource {
  private readonly document = inject(DOCUMENT);
  private readonly destroyRef = inject(DestroyRef);
  private stream?: MediaStream;
  private audioContext?: AudioContext;
  private analyser?: AnalyserNode;
  private samples?: Float32Array<ArrayBuffer>;
  private meterSession = 0;

  /**
   * Enables live microphone level metering while the host waveform is active and animated.
   * @defaultValue true
   */
  readonly enabled = input(true, { alias: 'siVoiceMicrophoneLevel', transform: booleanAttribute });

  constructor() {
    this.destroyRef.onDestroy(() => this.stopMeter());
  }

  /** @internal */
  connect(): (() => void) | undefined {
    if (!this.enabled()) {
      return undefined;
    }
    void this.startMeter();
    return () => this.stopMeter();
  }

  /** Returns the current normalized microphone RMS level (`0`–`1`), or `undefined` when unavailable. */
  sample(): number | undefined {
    if (!this.analyser || !this.samples) {
      return undefined;
    }
    this.analyser.getFloatTimeDomainData(this.samples);
    let sum = 0;
    for (const sample of this.samples) {
      sum += sample * sample;
    }
    const rms = Math.sqrt(sum / this.samples.length);
    return Math.min(1, Math.max(0, rms * GAIN - NOISE_FLOOR));
  }

  private async startMeter(): Promise<void> {
    const view = this.document.defaultView;
    const mediaDevices = view?.navigator?.mediaDevices;
    const audioContextCtor = view?.AudioContext;
    if (
      typeof mediaDevices?.getUserMedia !== 'function' ||
      typeof audioContextCtor !== 'function'
    ) {
      return;
    }

    const session = ++this.meterSession;
    let stream: MediaStream | undefined;
    let context: AudioContext | undefined;

    try {
      stream = await mediaDevices.getUserMedia({ audio: true });
      if (this.meterSession !== session || this.destroyRef.destroyed) {
        this.releaseResources(stream);
        return;
      }

      context = new audioContextCtor();
      const analyser = context.createAnalyser();
      analyser.fftSize = FFT_SIZE;
      context.createMediaStreamSource(stream).connect(analyser);
      await context.resume();

      if (this.meterSession !== session || this.destroyRef.destroyed) {
        this.releaseResources(stream, context);
        return;
      }

      this.stream = stream;
      this.audioContext = context;
      this.analyser = analyser;
      this.samples = new Float32Array(analyser.fftSize);
    } catch {
      this.releaseResources(stream, context);
    }
  }

  private stopMeter(): void {
    this.meterSession++;
    this.analyser = undefined;
    this.samples = undefined;
    this.releaseResources(this.stream, this.audioContext);
    this.stream = undefined;
    this.audioContext = undefined;
  }

  private releaseResources(stream?: MediaStream, context?: AudioContext): void {
    stream?.getTracks().forEach(track => track.stop());
    if (context) {
      void context.close().catch(() => undefined);
    }
  }
}
