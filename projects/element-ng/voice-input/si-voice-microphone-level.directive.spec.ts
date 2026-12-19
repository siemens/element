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
  omitAudioContext?: boolean;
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
    value: overrides?.omitAudioContext ? undefined : MockAudioContext
  });
  onTestFinished(() => {
    if (origMediaDevices) {
      Object.defineProperty(navigator, 'mediaDevices', origMediaDevices);
    }
    if (origAudioContext) {
      Object.defineProperty(window, 'AudioContext', origAudioContext);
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
  template: `<si-voice-waveform
    [active]="active()"
    [level]="explicitLevel()"
    [siVoiceMicrophoneLevel]="enabled()"
  />`
})
class WaveformMeterHostComponent {
  readonly active = signal(false);
  readonly enabled = signal(true);
  readonly explicitLevel = signal<number | undefined>(undefined);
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
    directive: SiVoiceMicrophoneLevelDirective;
    waveformEl: HTMLElement;
    env: MockAudioEnv;
  }> => {
    const env = installMockAudio(audioOverrides);
    const fixture = TestBed.createComponent(WaveformMeterHostComponent);
    const waveformDebug = fixture.debugElement.query(By.directive(SiVoiceWaveformComponent));
    const waveformEl: HTMLElement = waveformDebug.nativeElement;
    waveformEl.style.setProperty('--element-animations-enabled', '1');
    const directive = waveformDebug.injector.get(SiVoiceMicrophoneLevelDirective);
    await fixture.whenStable();
    return { fixture, host: fixture.componentInstance, directive, waveformEl, env };
  };

  const lastBar = (waveformEl: HTMLElement): HTMLElement => waveformEl.querySelectorAll('span')[40];

  it('does not request microphone access while inactive, disabled, or when animations are disabled', async () => {
    const { fixture, host, directive, waveformEl, env } = await setup();
    expect(env.getUserMedia).not.toHaveBeenCalled();
    expect(directive.sample()).toBeUndefined();

    host.enabled.set(false);
    host.active.set(true);
    await fixture.whenStable();
    expect(env.getUserMedia).not.toHaveBeenCalled();

    host.enabled.set(true);
    waveformEl.style.removeProperty('--element-animations-enabled');
    host.active.set(false);
    await fixture.whenStable();
    host.active.set(true);
    await fixture.whenStable();

    expect(env.getUserMedia).not.toHaveBeenCalled();
    expect(directive.sample()).toBeUndefined();
  });

  it('measures microphone RMS levels on waveform ticks and yields to explicit [level]', async () => {
    const { fixture, host, directive, waveformEl, env } = await setup();
    host.active.set(true);
    await fixture.whenStable();

    expect(env.getUserMedia).toHaveBeenCalledExactlyOnceWith({ audio: true });
    expect(directive.sample()).toBe(0);

    env.setSampleAmplitude(0.3);
    await vi.advanceTimersByTimeAsync(60);
    await fixture.whenStable();
    expect(directive.sample()).toBe(1);
    expect(lastBar(waveformEl)).not.toHaveClass('silent');

    // Explicit [level] on the waveform takes precedence over microphone level.
    host.explicitLevel.set(0);
    await fixture.whenStable();
    await vi.advanceTimersByTimeAsync(60);
    await fixture.whenStable();
    expect(lastBar(waveformEl)).toHaveClass('silent');
  });

  it('releases microphone tracks and audio context when deactivated or destroyed', async () => {
    const { fixture, host, directive, env } = await setup();
    host.active.set(true);
    await fixture.whenStable();
    expect(directive.sample()).toBe(0);

    host.active.set(false);
    await fixture.whenStable();
    expect(env.stopTrack).toHaveBeenCalledOnce();
    expect(env.close).toHaveBeenCalledOnce();
    expect(directive.sample()).toBeUndefined();

    host.active.set(true);
    await fixture.whenStable();
    fixture.destroy();
    expect(env.stopTrack).toHaveBeenCalledTimes(2);
    expect(env.close).toHaveBeenCalledTimes(2);
  });

  it('stops late-resolving microphone streams when deactivated before permission resolves', async () => {
    let resolveStream!: (stream: MediaStream) => void;
    const stopLateTrack = vi.fn();
    const { fixture, host, directive } = await setup({
      getUserMedia: () =>
        new Promise<MediaStream>(resolve => {
          resolveStream = resolve;
        })
    });

    host.active.set(true);
    await fixture.whenStable();
    host.active.set(false);
    await fixture.whenStable();

    resolveStream({ getTracks: () => [{ stop: stopLateTrack }] } as unknown as MediaStream);
    await Promise.resolve();
    await fixture.whenStable();

    expect(stopLateTrack).toHaveBeenCalledOnce();
    expect(directive.sample()).toBeUndefined();
  });

  it('leaves sampling undefined and cleans up if microphone permission or AudioContext fails', async () => {
    const { fixture, host, directive, env } = await setup({
      resume: () => Promise.reject(new Error('AudioContext blocked'))
    });

    host.active.set(true);
    await fixture.whenStable();

    expect(env.stopTrack).toHaveBeenCalledOnce();
    expect(env.close).toHaveBeenCalledOnce();
    expect(directive.sample()).toBeUndefined();
  });

  it('leaves sampling undefined when AudioContext is unavailable', async () => {
    const { fixture, host, directive, env } = await setup({ omitAudioContext: true });

    host.active.set(true);
    await fixture.whenStable();

    expect(env.getUserMedia).not.toHaveBeenCalled();
    expect(directive.sample()).toBeUndefined();
  });
});
