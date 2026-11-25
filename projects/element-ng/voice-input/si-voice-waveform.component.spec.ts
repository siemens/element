/**
 * Copyright (c) Siemens 2016 - 2026
 * SPDX-License-Identifier: MIT
 */
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { onTestFinished } from 'vitest';

import { SiVoiceWaveformComponent } from './si-voice-waveform.component';

describe('SiVoiceWaveformComponent', () => {
  let fixture: ComponentFixture<SiVoiceWaveformComponent>;

  const bars = (): HTMLElement[] => Array.from(fixture.nativeElement.querySelectorAll('span'));
  const advance = async (duration = 60): Promise<void> => {
    await vi.advanceTimersByTimeAsync(duration);
    await fixture.whenStable();
  };

  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval'] });
    onTestFinished(() => {
      vi.useRealTimers();
    });
    fixture = TestBed.createComponent(SiVoiceWaveformComponent);
    fixture.nativeElement.style.setProperty('--element-animations-enabled', '1');
  });

  it('animates with simulated activity while rendered', async () => {
    using random = vi.spyOn(Math, 'random').mockReturnValue(0.5);
    await fixture.whenStable();

    expect(fixture.nativeElement).toHaveAttribute('aria-hidden', 'true');
    expect(bars()).toHaveLength(41);
    await advance();
    expect(bars().at(-1)).not.toHaveClass('silent');
    expect(random).toHaveBeenCalled();
    expect(vi.getTimerCount()).toBe(1);

    fixture.destroy();
    expect(vi.getTimerCount()).toBe(0);
  });

  it('does no decorative work when animations are disabled', async () => {
    fixture.nativeElement.style.removeProperty('--element-animations-enabled');
    await fixture.whenStable();

    await advance(600);

    expect(bars().at(-1)).toHaveClass('silent');
    expect(vi.getTimerCount()).toBe(0);
  });
});
