/**
 * Copyright (c) Siemens 2016 - 2026
 * SPDX-License-Identifier: MIT
 */
import type { Page } from '@playwright/test';

import { expect, test } from '../../support/test-helpers';

const sampleEvent = 'mock-voice-input-sample';

function installVoiceMocks(page: Page): Promise<void> {
  return page.addInitScript(eventName => {
    let amplitude = 0;
    window.addEventListener(
      eventName,
      () => {
        amplitude = 0.3;
      },
      { once: true }
    );

    class SimulatedRecognition {
      onresult:
        | ((event: {
            results: { isFinal: boolean; [index: number]: { transcript: string } }[];
          }) => void)
        | null = null;

      private emitResult = (): void => {
        this.onresult?.({
          results: [{ isFinal: false, 0: { transcript: 'Show energy consumption' } }]
        });
      };

      start(): void {
        window.addEventListener(eventName, this.emitResult, { once: true });
      }
    }

    class SimulatedAudioContext {
      readonly state = 'running';

      createAnalyser(): AnalyserNode {
        return {
          fftSize: 256,
          getFloatTimeDomainData: (target: Float32Array) => {
            target.fill(amplitude);
          }
        } as unknown as AnalyserNode;
      }

      createMediaStreamSource(): MediaStreamAudioSourceNode {
        return { connect: () => undefined } as unknown as MediaStreamAudioSourceNode;
      }

      resume(): Promise<void> {
        return Promise.resolve();
      }

      close(): Promise<void> {
        return Promise.resolve();
      }
    }

    Object.defineProperty(window, 'SpeechRecognition', { value: SimulatedRecognition });
    Object.defineProperty(window, 'AudioContext', { value: SimulatedAudioContext });
    Object.defineProperty(navigator, 'mediaDevices', {
      configurable: true,
      value: {
        getUserMedia: async () => {
          const track = { readyState: 'live', enabled: true, muted: false, stop: () => undefined };
          return { getTracks: () => [track], getAudioTracks: () => [track] };
        }
      }
    });
  }, sampleEvent);
}

test('voice waveform recording', async ({ page, si }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await installVoiceMocks(page);
  await si.visitExample('si-chat-messages/si-chat-voice-input');

  const input = page.locator('si-chat-input');
  const waveform = input.locator('si-voice-waveform');
  await page.getByRole('combobox', { name: 'Waveform' }).selectOption('microphone');
  await page.clock.install({ time: new Date('2026-01-01T00:00:00Z') });
  await page.clock.pauseAt(new Date('2026-01-01T00:00:01Z'));
  await page.evaluate(() => {
    const ids: number[] = [];
    const orig = window.setInterval;
    window.setInterval = ((...args: Parameters<typeof setInterval>) => {
      const id = orig(...args);
      ids.push(id);
      return id;
    }) as typeof setInterval;
    (window as unknown as { freezeWaveform?: () => void }).freezeWaveform = () => {
      ids.forEach(id => clearInterval(id));
      window.setInterval = orig;
    };
  });
  await input.getByRole('button', { name: 'Start dictation', exact: true }).click();
  await page.mouse.move(0, 0);
  await page.evaluate(eventName => window.dispatchEvent(new Event(eventName)), sampleEvent);
  await page.clock.runFor(960);
  await expect(waveform).toBeVisible();
  await expect(waveform.locator('span').last()).toHaveCSS('block-size', '16px');

  await page.evaluate(() =>
    (window as unknown as { freezeWaveform?: () => void }).freezeWaveform?.()
  );
  await page.clock.resume();

  await si.runVisualAndA11yTests('recording', { fullPage: false });
});
