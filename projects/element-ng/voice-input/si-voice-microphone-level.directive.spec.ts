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
  createMediaStreamSource: ReturnType<typeof vi.fn>;
  getUserMedia: ReturnType<typeof vi.spyOn>;
  stopTrack: ReturnType<typeof vi.fn>;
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
  const getUserMedia = vi
    .spyOn(navigator.mediaDevices, 'getUserMedia')
    .mockImplementation(overrides?.getUserMedia ?? (() => Promise.resolve(mockStream)));
  const resume = vi.fn(overrides?.resume ?? (() => Promise.resolve()));
  const close = vi.fn(() => Promise.resolve());
  const createMediaStreamSource = vi.fn(() => ({ connect: vi.fn() }));

  class MockAudioContext {
    createAnalyser(): AnalyserNode {
      return {
        fftSize: 256,
        getFloatTimeDomainData: (target: Float32Array) => {
          target.fill(amplitude);
        }
      } as unknown as AnalyserNode;
    }

    createMediaStreamSource = createMediaStreamSource;
    resume = resume;
    close = close;
  }

  vi.stubGlobal('AudioContext', MockAudioContext);

  return {
    createMediaStreamSource,
    getUserMedia,
    stopTrack,
    close,
    setSampleAmplitude: value => {
      amplitude = value;
    }
  };
};

@Component({
  imports: [SiVoiceWaveformComponent, SiVoiceMicrophoneLevelDirective],
  template: `<si-voice-waveform
    [siVoiceMicrophoneLevel]="enabled()"
    [microphoneStream]="stream()"
  />`
})
class WaveformMeterHostComponent {
  readonly enabled = signal(false);
  readonly stream = signal<MediaStream | null | undefined>(undefined);
}

describe('SiVoiceMicrophoneLevelDirective', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval'] });
    onTestFinished(() => {
      vi.useRealTimers();
      vi.restoreAllMocks();
      vi.unstubAllGlobals();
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

  it('measures microphone RMS levels on waveform ticks only while enabled', async () => {
    const { fixture, host, waveformEl, env } = await setup();
    expect(env.getUserMedia).not.toHaveBeenCalled();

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

  it('meters replacement streams and closes only its own audio contexts', async () => {
    const { fixture, host, waveformEl, env } = await setup();
    const stop = vi.fn();
    const makeStream = (): MediaStream =>
      ({ getTracks: () => [{ stop }] }) as unknown as MediaStream;
    const first = makeStream();
    const second = makeStream();
    host.stream.set(first);
    host.enabled.set(true);
    await fixture.whenStable();

    host.stream.set(second);
    await fixture.whenStable();
    expect(env.createMediaStreamSource.mock.calls[0][0]).toBe(first);
    expect(env.createMediaStreamSource.mock.calls[1][0]).toBe(second);
    expect(env.close).toHaveBeenCalledOnce();
    await vi.advanceTimersByTimeAsync(60);
    await fixture.whenStable();
    expect(lastBar(waveformEl)).toHaveClass('silent');

    fixture.destroy();
    expect(env.close).toHaveBeenCalledTimes(2);
    expect(env.getUserMedia).not.toHaveBeenCalled();
    expect(stop).not.toHaveBeenCalled();
  });

  it('stops a late microphone request without interrupting the supplied stream', async () => {
    const pending = Promise.withResolvers<MediaStream>();
    const { fixture, host, waveformEl, env } = await setup({ getUserMedia: () => pending.promise });
    host.enabled.set(true);
    await fixture.whenStable();

    const stream = new MediaStream();
    host.stream.set(stream);
    await fixture.whenStable();
    const stop = vi.fn();
    pending.resolve({ getTracks: () => [{ stop }] } as unknown as MediaStream);
    await vi.advanceTimersByTimeAsync(60);
    await fixture.whenStable();
    expect(stop).toHaveBeenCalledOnce();
    expect(env.createMediaStreamSource).toHaveBeenCalledExactlyOnceWith(stream);
    expect(lastBar(waveformEl)).toHaveClass('silent');

    host.stream.set(null);
    await fixture.whenStable();
    expect(env.close).toHaveBeenCalledOnce();
    expect(env.getUserMedia).toHaveBeenCalledOnce();
    await vi.advanceTimersByTimeAsync(60);
    await fixture.whenStable();
    expect(lastBar(waveformEl)).not.toHaveClass('silent');
  });

  it('leaves caller tracks running when metering fails', async () => {
    const { fixture, host, env } = await setup({ resume: () => Promise.reject(new Error()) });
    const stop = vi.fn();
    host.stream.set({ getTracks: () => [{ stop }] } as unknown as MediaStream);
    host.enabled.set(true);
    await fixture.whenStable();

    expect(env.close).toHaveBeenCalledOnce();
    expect(env.getUserMedia).not.toHaveBeenCalled();
    expect(stop).not.toHaveBeenCalled();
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

  it('falls back to simulation and cleans up if AudioContext fails', async () => {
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
