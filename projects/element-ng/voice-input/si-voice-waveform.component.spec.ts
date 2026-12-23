/**
 * Copyright (c) Siemens 2016 - 2026
 * SPDX-License-Identifier: MIT
 */
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { onTestFinished } from 'vitest';

import { SiVoiceWaveformComponent } from './si-voice-waveform.component';

describe('SiVoiceWaveformComponent', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval'] });
    onTestFinished(() => {
      vi.useRealTimers();
    });
  });

  const setup = async (
    animationsEnabled = true
  ): Promise<{
    fixture: ComponentFixture<SiVoiceWaveformComponent>;
    bars: () => HTMLElement[];
    advance: (duration?: number) => Promise<void>;
  }> => {
    const fixture = TestBed.createComponent(SiVoiceWaveformComponent);
    fixture.nativeElement.style.setProperty(
      '--element-animations-enabled',
      animationsEnabled ? '1' : '0'
    );
    await fixture.whenStable();
    return {
      fixture,
      bars: () => Array.from(fixture.nativeElement.querySelectorAll('span')),
      advance: async (duration = 60): Promise<void> => {
        await vi.advanceTimersByTimeAsync(duration);
        await fixture.whenStable();
      }
    };
  };

  it('animates with simulated activity while rendered', async () => {
    const { fixture, bars, advance } = await setup();

    await advance();
    expect(bars().at(-1)).not.toHaveClass('silent');
    expect(vi.getTimerCount()).toBe(1);

    fixture.destroy();
    expect(vi.getTimerCount()).toBe(0);
  });

  it('does no decorative work when animations are disabled', async () => {
    const { bars, advance } = await setup(false);

    await advance(600);

    expect(bars().at(-1)).toHaveClass('silent');
    expect(vi.getTimerCount()).toBe(0);
  });
});
