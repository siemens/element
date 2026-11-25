/**
 * Copyright (c) Siemens 2016 - 2026
 * SPDX-License-Identifier: MIT
 */
import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { onTestFinished } from 'vitest';

import { SiVoiceMicrophoneLevelDirective } from './si-voice-microphone-level.directive';
import { SiVoiceWaveformComponent } from './si-voice-waveform.component';

interface MockAudioEnv {
  getUserMedia: ReturnType<typeof vi.fn>;
  stopTrack: ReturnType<typeof vi.fn>;
  resume: ReturnType<typeof vi.fn>;
  close: ReturnType<typeof vi.fn>;
  setSampleAmplitude: (value: number) => void;
}

const installMockAudio = (overrides?: {
  getUserMedia?: () => Promise<MediaStream>;
  resume?: () => Promise<void>;
}): MockAudioEnv => {
  let amplitude = 0;
  const stopTrack = vi.fn();
  const mockStream = {
    getTracks: () => [{ stop: stopTrack }]
  } as unknown as MediaStream;
  const getUserMedia = vi.fn(overrides?.getUserMedia ?? (() => Promise.resolve(mockStream)));
  const resume = vi.fn(overrides?.resume ?? (() => Promise.resolve()));
  const close = vi.fn(() => Promise.resolve());

  class MockAudioContext {
    createAnalyser(): AnalyserNode {
      return {
        fftSize: 256,
        getFloatTimeDomainData: (target: Float32Array) => {
          target.fill(amplitude);
        }
      } as unknown as AnalyserNode;
    }

    createMediaStreamSource(): MediaStreamAudioSourceNode {
      return { connect: vi.fn() } as unknown as MediaStreamAudioSourceNode;
    }

    resume = resume;
    close = close;
  }

  const origMediaDevices = Object.getOwnPropertyDescriptor(navigator, 'mediaDevices');
  const origAudioContext = Object.getOwnPropertyDescriptor(window, 'AudioContext');
  Object.defineProperty(navigator, 'mediaDevices', {
    configurable: true,
    value: { getUserMedia }
  });
  Object.defineProperty(window, 'AudioContext', {
    configurable: true,
    value: MockAudioContext
  });
  onTestFinished(() => {
    if (origMediaDevices) {
      Object.defineProperty(navigator, 'mediaDevices', origMediaDevices);
    } else {
      Reflect.deleteProperty(navigator, 'mediaDevices');
    }
    if (origAudioContext) {
      Object.defineProperty(window, 'AudioContext', origAudioContext);
    } else {
      Reflect.deleteProperty(window, 'AudioContext');
    }
  });

  return {
    getUserMedia,
    stopTrack,
    resume,
    close,
    setSampleAmplitude: value => {
      amplitude = value;
    }
  };
};

@Component({
  imports: [SiVoiceWaveformComponent, SiVoiceMicrophoneLevelDirective],
  template: `<si-voice-waveform [siVoiceMicrophoneLevel]="enabled()" />`
})
class WaveformMeterHostComponent {
  readonly enabled = signal(false);
}

describe('SiVoiceMicrophoneLevelDirective', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval'] });
    onTestFinished(() => {
      vi.useRealTimers();
      vi.restoreAllMocks();
    });
  });

  const setup = async (
    audioOverrides?: Parameters<typeof installMockAudio>[0]
  ): Promise<{
    fixture: ComponentFixture<WaveformMeterHostComponent>;
    host: WaveformMeterHostComponent;
    waveformEl: HTMLElement;
    env: MockAudioEnv;
  }> => {
    const env = installMockAudio(audioOverrides);
    const fixture = TestBed.createComponent(WaveformMeterHostComponent);
    const waveformDebug = fixture.debugElement.query(By.directive(SiVoiceWaveformComponent));
    const waveformEl: HTMLElement = waveformDebug.nativeElement;
    waveformEl.style.setProperty('--element-animations-enabled', '1');
    await fixture.whenStable();
    return { fixture, host: fixture.componentInstance, waveformEl, env };
  };

  const lastBar = (waveformEl: HTMLElement): HTMLElement =>
    Array.from(waveformEl.querySelectorAll('span')).at(-1)!;

  it('does not request microphone access while the directive is disabled', async () => {
    const { fixture, host, env } = await setup();
    expect(env.getUserMedia).not.toHaveBeenCalled();

    host.enabled.set(true);
    await fixture.whenStable();
    expect(env.getUserMedia).toHaveBeenCalledExactlyOnceWith({ audio: true });
  });

  it('measures microphone RMS levels on waveform ticks', async () => {
    const { fixture, host, waveformEl, env } = await setup();
    host.enabled.set(true);
    await fixture.whenStable();

    expect(env.getUserMedia).toHaveBeenCalledExactlyOnceWith({ audio: true });

    // Silent microphone keeps the sampled bar silent (unlike simulated speech bursts).
    await vi.advanceTimersByTimeAsync(60);
    await fixture.whenStable();
    expect(lastBar(waveformEl)).toHaveClass('silent');

    env.setSampleAmplitude(0.3);
    await vi.advanceTimersByTimeAsync(60);
    await fixture.whenStable();
    expect(lastBar(waveformEl)).not.toHaveClass('silent');
  });

  it('releases microphone tracks and audio context when disabled or destroyed', async () => {
    const { fixture, host, waveformEl, env } = await setup();
    host.enabled.set(true);
    await fixture.whenStable();

    host.enabled.set(false);
    await fixture.whenStable();
    expect(env.stopTrack).toHaveBeenCalledOnce();
    expect(env.close).toHaveBeenCalledOnce();

    // Falls back to simulated activity while disabled.
    await vi.advanceTimersByTimeAsync(60);
    await fixture.whenStable();
    expect(lastBar(waveformEl)).not.toHaveClass('silent');

    host.enabled.set(true);
    await fixture.whenStable();
    fixture.destroy();
    expect(env.stopTrack).toHaveBeenCalledTimes(2);
    expect(env.close).toHaveBeenCalledTimes(2);
  });

  it('stops late-resolving microphone streams when the directive is disabled', async () => {
    let resolveStream!: (stream: MediaStream) => void;
    const stopLateTrack = vi.fn();
    const { fixture, host } = await setup({
      getUserMedia: () =>
        new Promise<MediaStream>(resolve => {
          resolveStream = resolve;
        })
    });

    host.enabled.set(true);
    await fixture.whenStable();
    host.enabled.set(false);
    await fixture.whenStable();

    resolveStream({ getTracks: () => [{ stop: stopLateTrack }] } as unknown as MediaStream);
    await Promise.resolve();
    await fixture.whenStable();

    expect(stopLateTrack).toHaveBeenCalledOnce();
  });

  it('ignores stale rejections after a newer session connects', async () => {
    let rejectFirst!: (reason?: unknown) => void;
    const stopSecondTrack = vi.fn();
    let call = 0;
    const { fixture, host, waveformEl, env } = await setup({
      getUserMedia: () => {
        call++;
        if (call === 1) {
          return new Promise<MediaStream>((_, reject) => {
            rejectFirst = reject;
          });
        }
        return Promise.resolve({
          getTracks: () => [{ stop: stopSecondTrack }]
        } as unknown as MediaStream);
      }
    });

    host.enabled.set(true);
    await fixture.whenStable();
    host.enabled.set(false);
    await fixture.whenStable();

    // Start second session and let it connect.
    host.enabled.set(true);
    await fixture.whenStable();

    // First session now rejects; it must not disrupt the live second session.
    rejectFirst(new Error('stale rejection'));
    await Promise.resolve();
    await fixture.whenStable();

    env.setSampleAmplitude(0);
    await vi.advanceTimersByTimeAsync(60);
    await fixture.whenStable();
    expect(lastBar(waveformEl)).toHaveClass('silent');
    expect(stopSecondTrack).not.toHaveBeenCalled();
  });

  it('falls back to simulation and cleans up if microphone permission or AudioContext fails', async () => {
    const { fixture, host, waveformEl, env } = await setup({
      resume: () => Promise.reject(new Error('AudioContext blocked'))
    });

    host.enabled.set(true);
    await fixture.whenStable();

    expect(env.stopTrack).toHaveBeenCalledOnce();
    expect(env.close).toHaveBeenCalledOnce();

    await vi.advanceTimersByTimeAsync(60);
    await fixture.whenStable();
    expect(lastBar(waveformEl)).not.toHaveClass('silent');
  });
});
