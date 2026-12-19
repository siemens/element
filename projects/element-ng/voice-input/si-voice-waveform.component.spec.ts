/**
 * Copyright (c) Siemens 2016 - 2026
 * SPDX-License-Identifier: MIT
 */
import { Component, inputBinding, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { onTestFinished } from 'vitest';

import { SiVoiceWaveformComponent } from './si-voice-waveform.component';

@Component({
  imports: [SiVoiceWaveformComponent],
  template: `<div style="--element-animations-enabled: 1">
    <si-voice-waveform class="disable-animations" [active]="active()" [level]="level()" />
  </div>`
})
class ScopedDisabledWaveformHostComponent {
  readonly active = signal(false);
  readonly level = signal<number | undefined>(undefined);
}

describe('SiVoiceWaveformComponent', () => {
  let fixture: ComponentFixture<SiVoiceWaveformComponent>;
  let active: ReturnType<typeof signal<boolean>>;
  let level: ReturnType<typeof signal<number | undefined>>;
  let media: MediaQueryList;

  const bars = (): HTMLElement[] => Array.from(fixture.nativeElement.querySelectorAll('span'));
  const blockSizeRem = (bar: HTMLElement): number => parseFloat(bar.style.blockSize);
  const advance = async (duration = 60): Promise<void> => {
    await vi.advanceTimersByTimeAsync(duration);
    await fixture.whenStable();
  };

  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval'] });
    onTestFinished(() => {
      vi.useRealTimers();
    });
    active = signal(false);
    level = signal<number | undefined>(undefined);
    media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const mediaSpy = vi.spyOn(window, 'matchMedia').mockReturnValue(media);
    onTestFinished(() => mediaSpy.mockRestore());
    fixture = TestBed.createComponent(SiVoiceWaveformComponent, {
      bindings: [inputBinding('active', active), inputBinding('level', level)]
    });
    fixture.nativeElement.style.setProperty('--element-animations-enabled', '1');
  });

  it('renders a silent decorative waveform without starting a timer by default', async () => {
    await fixture.whenStable();

    expect(fixture.nativeElement).toHaveAttribute('aria-hidden', 'true');
    expect(bars()).toHaveLength(41);
    for (const bar of bars()) {
      expect(bar).toHaveClass('silent');
    }
    expect(vi.getTimerCount()).toBe(0);
  });

  it('samples the latest level every 60 ms rather than queuing updates', async () => {
    active.set(true);
    level.set(0.25);
    await fixture.whenStable();

    await advance(59);
    expect(bars().at(-1)).toHaveClass('silent');

    level.set(0.5);
    await advance(1);
    const midSize = blockSizeRem(bars().at(-1)!);
    expect(bars().at(-1)).not.toHaveClass('silent');

    level.set(1);
    await advance();
    expect(blockSizeRem(bars().at(-2)!)).toBe(midSize);
    expect(blockSizeRem(bars().at(-1)!)).toBeGreaterThan(midSize);
    expect(bars()).toHaveLength(41);
  });

  it('scrolls and shifts bars across intervals', async () => {
    active.set(true);
    level.set(1);
    await fixture.whenStable();
    await advance();

    const newest = bars().at(-1)!;
    const animation: Animation = fixture.nativeElement.getAnimations({ subtree: true })[0];
    animation.pause();
    animation.currentTime = 0;
    const start = newest.getBoundingClientRect().left;
    animation.currentTime = 60;
    const end = newest.getBoundingClientRect().left;
    expect(end).toBeLessThan(start);

    await advance();
    const nextAnimation: Animation = fixture.nativeElement.getAnimations({ subtree: true })[0];
    nextAnimation.pause();
    nextAnimation.currentTime = 0;

    expect(bars().at(-2)).toBe(newest);
    expect(newest.getBoundingClientRect().left).toBeCloseTo(end, 2);
  });

  it.each([-1, NaN, Infinity, -Infinity])(
    'treats out-of-range or non-finite level %s as silence',
    async sample => {
      active.set(true);
      level.set(sample);
      await fixture.whenStable();

      await advance();

      expect(bars().at(-1)).toHaveClass('silent');
    }
  );

  it('clamps levels above 1 to the maximum bar height', async () => {
    active.set(true);
    level.set(2);
    await fixture.whenStable();

    await advance();

    const lastBar = bars().at(-1)!;
    expect(lastBar).not.toHaveClass('silent');
    expect(blockSizeRem(lastBar)).toBeLessThanOrEqual(1);
  });

  it('treats measured zero as silence without simulating speech', async () => {
    using random = vi.spyOn(Math, 'random');
    active.set(true);
    level.set(0);
    await fixture.whenStable();

    await advance(600);

    for (const bar of bars()) {
      expect(bar).toHaveClass('silent');
    }
    expect(random).not.toHaveBeenCalled();
  });

  it('simulates non-silent activity when no level is supplied and switches smoothly to measured levels', async () => {
    using random = vi.spyOn(Math, 'random').mockReturnValue(0.5);
    active.set(true);
    await fixture.whenStable();
    await advance();

    const simulatedBar = bars().at(-1)!;
    expect(simulatedBar).not.toHaveClass('silent');
    expect(random).toHaveBeenCalled();

    level.set(0);
    await advance();
    expect(bars().at(-2)).toBe(simulatedBar);
    expect(bars().at(-1)).toHaveClass('silent');

    level.set(undefined);
    await advance();
    expect(bars().at(-1)).not.toHaveClass('silent');
  });

  it('freezes while inactive and resumes with the latest level', async () => {
    active.set(true);
    level.set(1);
    await fixture.whenStable();
    await advance();

    active.set(false);
    await fixture.whenStable();
    const frozenLast = bars().at(-1)!;
    expect(frozenLast).not.toHaveClass('silent');
    expect(vi.getTimerCount()).toBe(0);

    level.set(0);
    await advance(600);
    expect(bars().at(-1)).toBe(frozenLast);

    active.set(true);
    await fixture.whenStable();
    await advance();
    expect(bars().at(-2)).toBe(frozenLast);
    expect(bars().at(-1)).toHaveClass('silent');
  });

  it('does no decorative work when global animations are disabled', async () => {
    fixture.nativeElement.style.removeProperty('--element-animations-enabled');
    active.set(true);
    level.set(1);
    await fixture.whenStable();

    await advance(600);

    expect(bars().at(-1)).toHaveClass('silent');
    expect(vi.getTimerCount()).toBe(0);
    expect(fixture.nativeElement.getAnimations({ subtree: true })).toHaveLength(0);
  });

  it('does no decorative work when scoped animations are disabled', async () => {
    const scopedFixture = TestBed.createComponent(ScopedDisabledWaveformHostComponent);
    scopedFixture.componentInstance.active.set(true);
    scopedFixture.componentInstance.level.set(1);
    await scopedFixture.whenStable();

    await vi.advanceTimersByTimeAsync(600);
    await scopedFixture.whenStable();

    const scopedBars = Array.from<HTMLElement>(
      scopedFixture.nativeElement.querySelectorAll('span')
    );
    expect(scopedBars.at(-1)).toHaveClass('silent');
    expect(vi.getTimerCount()).toBe(0);
    expect(scopedFixture.nativeElement.getAnimations({ subtree: true })).toHaveLength(0);
  });

  it('responds to reduced-motion changes during recording', async () => {
    active.set(true);
    level.set(1);
    await fixture.whenStable();
    await advance();

    fixture.nativeElement.style.removeProperty('--element-animations-enabled');
    media.dispatchEvent(new Event('change'));
    await fixture.whenStable();
    const frozenLast = bars().at(-1)!;
    await advance(600);
    expect(bars().at(-1)).toBe(frozenLast);
    expect(vi.getTimerCount()).toBe(0);

    fixture.nativeElement.style.setProperty('--element-animations-enabled', '1');
    media.dispatchEvent(new Event('change'));
    await fixture.whenStable();
    await advance();
    expect(bars().at(-2)).toBe(frozenLast);
    expect(bars().at(-1)).not.toHaveClass('silent');
  });

  it('releases the sampling timer and media listener on destruction', async () => {
    using removeListener = vi.spyOn(media, 'removeEventListener');
    active.set(true);
    await fixture.whenStable();

    fixture.destroy();

    expect(vi.getTimerCount()).toBe(0);
    expect(removeListener).toHaveBeenCalledWith('change', expect.any(Function));
  });
});
