/**
 * Copyright (c) Siemens 2016 - 2026
 * SPDX-License-Identifier: MIT
 */
import { DOCUMENT } from '@angular/common';
import {
  booleanAttribute,
  DestroyRef,
  Directive,
  effect,
  inject,
  input,
  signal
} from '@angular/core';

import { SI_VOICE_LEVEL_SOURCE, VoiceLevelSource } from './si-voice-waveform.component';

/** Sampling period in milliseconds matching `SiVoiceWaveformComponent`. */
const SAMPLE_INTERVAL_MS = 60;
const FFT_SIZE = 256;
const GAIN = 4;
const NOISE_FLOOR = 0.02;

/**
 * Opt-in directive that measures live microphone volume via the Web Audio API
 * and provides normalized `0`–`1` audio levels to `SiVoiceWaveformComponent`
 * (or any consumer reading its exported `level` signal).
 *
 * When microphone access is denied or unsupported, `level()` remains `undefined`
 * so `SiVoiceWaveformComponent` falls back to simulated activity.
 *
 * @experimental
 */
@Directive({
  selector: '[siVoiceMicrophoneLevel]',
  providers: [{ provide: SI_VOICE_LEVEL_SOURCE, useExisting: SiVoiceMicrophoneLevelDirective }],
  exportAs: 'siVoiceMicrophoneLevel'
})
export class SiVoiceMicrophoneLevelDirective implements VoiceLevelSource {
  private readonly document = inject(DOCUMENT);
  private readonly destroyRef = inject(DestroyRef);
  private readonly _level = signal<number | undefined>(undefined);
  private stream?: MediaStream;
  private audioContext?: AudioContext;
  private levelTimer?: ReturnType<typeof setInterval>;
  private meterSession = 0;

  /**
   * Enables live microphone level metering.
   * @defaultValue true
   */
  readonly enabled = input(true, { alias: 'siVoiceMicrophoneLevel', transform: booleanAttribute });

  /**
   * Whether microphone metering is active.
   * @defaultValue false
   */
  readonly active = input(false, { transform: booleanAttribute });

  /**
   * Current normalized microphone level from `0` (silence) to `1` (peak),
   * or `undefined` when inactive, disabled, or unavailable.
   */
  readonly level = this._level.asReadonly();

  constructor() {
    this.destroyRef.onDestroy(() => this.stopMeter());
    effect(onCleanup => {
      if (this.active() && this.enabled()) {
        void this.startMeter();
        onCleanup(() => this.stopMeter());
      }
    });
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
      this._level.set(0);

      const samples = new Float32Array(analyser.fftSize);
      this.levelTimer = setInterval(() => {
        analyser.getFloatTimeDomainData(samples);
        let sum = 0;
        for (const sample of samples) {
          sum += sample * sample;
        }
        const rms = Math.sqrt(sum / samples.length);
        this._level.set(Math.min(1, Math.max(0, rms * GAIN - NOISE_FLOOR)));
      }, SAMPLE_INTERVAL_MS);
    } catch {
      this.releaseResources(stream, context);
      if (this.meterSession === session && !this.destroyRef.destroyed) {
        this._level.set(undefined);
      }
    }
  }

  private stopMeter(): void {
    this.meterSession++;
    clearInterval(this.levelTimer);
    this.levelTimer = undefined;
    this.releaseResources(this.stream, this.audioContext);
    this.stream = undefined;
    this.audioContext = undefined;
    if (!this.destroyRef.destroyed) {
      this._level.set(undefined);
    }
  }

  private releaseResources(stream?: MediaStream, context?: AudioContext): void {
    stream?.getTracks().forEach(track => track.stop());
    if (context) {
      void context.close().catch(() => undefined);
    }
  }
}
