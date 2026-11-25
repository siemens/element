/**
 * Copyright (c) Siemens 2016 - 2026
 * SPDX-License-Identifier: MIT
 */
import { DOCUMENT } from '@angular/common';
import { afterRenderEffect, Component, ElementRef, inject, signal, viewChild } from '@angular/core';

/** Number of visible bars; one extra bar sits off-screen to smooth scrolling. */
const VISIBLE_SAMPLES = 40;
/** Sampling and scroll period in milliseconds (~16.7 samples/s). */
const SAMPLE_INTERVAL_MS = 60;
/** Speech bursts last 3–8 samples and range from moderate activity to peak. */
const SPEECH_BURST = { minSamples: 3, maxSamples: 8, minLevel: 5 / 14, maxLevel: 1 };
/** Quiet gaps last 2–5 samples and stay near the baseline. */
const QUIET_GAP = { minSamples: 2, maxSamples: 5, minLevel: 0, maxLevel: 1 / 14 };

/**
 * Decorative voice activity waveform that animates while rendered.
 * Pair with an accessible status announcement while recording.
 *
 * @experimental
 */
@Component({
  selector: 'si-voice-waveform',
  template: `
    <div #track class="waveform-track">
      @for (bar of bars(); track bar.id) {
        <span
          class="waveform-bar"
          [class.silent]="bar.level === 0"
          [style.--bar-level]="bar.level"
        ></span>
      }
    </div>
  `,
  styleUrl: './si-voice-waveform.component.scss',
  host: { 'aria-hidden': 'true' }
})
export class SiVoiceWaveformComponent {
  private readonly document = inject(DOCUMENT);
  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly track = viewChild.required<ElementRef<HTMLElement>>('track');
  private levelSampler?: () => number;
  private nextId = VISIBLE_SAMPLES + 1;
  private speech = false;
  private remainingSamples = 0;

  protected readonly bars = signal(
    Array.from({ length: VISIBLE_SAMPLES + 1 }, (_, index) => ({
      id: index,
      level: 0
    }))
  );

  constructor() {
    afterRenderEffect(onCleanup => {
      if (this.animationsDisabled()) {
        return;
      }
      const timer = setInterval(() => {
        if (this.animationsDisabled()) {
          return;
        }
        const level = this.levelSampler?.() ?? this.simulateLevel();
        const normalizedLevel = Number.isFinite(level) ? Math.min(1, Math.max(0, level)) : 0;
        this.bars.update(bars => [...bars.slice(1), { id: this.nextId++, level: normalizedLevel }]);
      }, SAMPLE_INTERVAL_MS);
      onCleanup(() => clearInterval(timer));
    });

    afterRenderEffect(onCleanup => {
      this.bars();
      if (this.nextId === VISIBLE_SAMPLES + 1) {
        return;
      }
      // CSS parks the track one bar-step left; a single offset-0 keyframe animates smoothly
      // from translateX(0) back to the CSS resting transform as each new bar enters.
      const animation = this.track().nativeElement.animate(
        [{ transform: 'translateX(0)', offset: 0 }],
        { duration: SAMPLE_INTERVAL_MS, easing: 'linear' }
      );
      onCleanup(() => animation.cancel());
    });
  }

  /** @internal */
  setLevelSource(sampler?: () => number): void {
    this.levelSampler = sampler;
  }

  private animationsDisabled(): boolean {
    const flag = this.document.defaultView
      ?.getComputedStyle(this.element.nativeElement)
      .getPropertyValue('--element-animations-enabled');
    return parseInt(flag ?? '', 10) === 0;
  }

  private simulateLevel(): number {
    if (!this.remainingSamples) {
      this.speech = !this.speech;
    }
    const { minSamples, maxSamples, minLevel, maxLevel } = this.speech ? SPEECH_BURST : QUIET_GAP;
    this.remainingSamples =
      (this.remainingSamples ||
        minSamples + Math.floor(Math.random() * (maxSamples - minSamples + 1))) - 1;
    return minLevel + Math.random() * (maxLevel - minLevel);
  }
}
