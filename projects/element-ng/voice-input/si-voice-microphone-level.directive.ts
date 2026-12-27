/**
 * Copyright (c) Siemens 2016 - 2026
 * SPDX-License-Identifier: MIT
 */
import { DOCUMENT } from '@angular/common';
import { afterRenderEffect, booleanAttribute, Directive, inject, input } from '@angular/core';

import { SiVoiceWaveformComponent } from './si-voice-waveform.component';

const FFT_SIZE = 256;
const GAIN = 4;
const NOISE_FLOOR = 0.02;

/**
 * Opt-in directive for `si-voice-waveform` that measures live microphone volume via the
 * Web Audio API while the waveform is rendered.
 *
 * `SpeechRecognition` does not expose audio levels, so by default metering opens a separate
 * `getUserMedia({ audio: true })` stream that requires raw microphone permission and may conflict
 * with speech recognition on some devices. The waveform stays flat without a measurement.
 *
 * @experimental
 */
@Directive({
  selector: 'si-voice-waveform[siVoiceMicrophoneLevel]'
})
export class SiVoiceMicrophoneLevelDirective {
  private readonly document = inject(DOCUMENT);
  private readonly waveform = inject(SiVoiceWaveformComponent, { self: true });
  private readonly samples = new Float32Array(FFT_SIZE);

  /**
   * Enables live microphone level metering while the host waveform is rendered.
   * @defaultValue true
   */
  readonly enabled = input(true, { alias: 'siVoiceMicrophoneLevel', transform: booleanAttribute });
  /**
   * Stream to meter without stopping its tracks. Pass `null` to keep the waveform flat while waiting
   * for a stream. Omit or pass `undefined` to request and manage a microphone stream automatically.
   */
  readonly microphoneStream = input<MediaStream | null>();

  constructor() {
    afterRenderEffect(onCleanup => {
      if (!this.enabled()) {
        this.waveform.setLevelSource();
        return;
      }

      this.waveform.setLevelSource(() => null);
      const stream = this.microphoneStream();
      if (stream === null) {
        return;
      }

      const abort = new AbortController();
      void this.start(abort.signal, stream);
      onCleanup(() => abort.abort());
    });
  }

  private async start(signal: AbortSignal, providedStream?: MediaStream): Promise<void> {
    const view = this.document.defaultView;
    const audioContextCtor = view?.AudioContext;
    if (!audioContextCtor) {
      return;
    }

    let ownedStream: MediaStream | undefined;
    let context: AudioContext | undefined;

    const cleanup = (): void => {
      ownedStream?.getTracks().forEach(track => track.stop());
      void context?.close().catch(() => undefined);
      ownedStream = undefined;
      context = undefined;
    };

    signal.addEventListener('abort', cleanup, { once: true });

    try {
      let stream = providedStream;
      if (!stream) {
        const mediaDevices = view.navigator.mediaDevices;
        if (!mediaDevices?.getUserMedia) {
          return;
        }
        ownedStream = await mediaDevices.getUserMedia({ audio: true });
        signal.throwIfAborted();
        stream = ownedStream;
      }

      // MediaStreamAudioSourceNode selects the first audio track in code unit order by ID.
      const [track] = stream.getAudioTracks().sort((a, b) => (a.id < b.id ? -1 : 1));
      if (!track || track.readyState === 'ended') {
        cleanup();
        return;
      }

      context = new audioContextCtor();
      const analyser = context.createAnalyser();
      analyser.fftSize = FFT_SIZE;
      context.createMediaStreamSource(stream).connect(analyser);
      await context.resume();
      signal.throwIfAborted();

      const stopMetering = (): null => {
        cleanup();
        this.waveform.setLevelSource(() => null);
        return null;
      };
      this.waveform.setLevelSource(() => {
        if (
          track.readyState === 'ended' ||
          !stream.getAudioTracks().includes(track) ||
          context?.state === 'closed'
        ) {
          return stopMetering();
        }
        // A suspended analyser repeats its last samples. A muted track can recover.
        if (context?.state !== 'running' || !track.enabled || track.muted) {
          return null;
        }
        try {
          return this.sample(analyser);
        } catch {
          return stopMetering();
        }
      });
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
