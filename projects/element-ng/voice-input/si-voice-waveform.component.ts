/**
 * Copyright (c) Siemens 2016 - 2026
 * SPDX-License-Identifier: MIT
 */
import { afterRenderEffect, Component, ElementRef, inject, signal, viewChild } from '@angular/core';
import { areAnimationsDisabled } from '@siemens/element-ng/common';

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
  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly track = viewChild.required<ElementRef<HTMLElement>>('track');
  private levelSampler?: () => number | null;
  private nextId = VISIBLE_SAMPLES + 1;
  private speech = false;
  private remainingSamples = 0;

  private readonly baseline = Array.from({ length: VISIBLE_SAMPLES + 1 }, (_, id) => ({
    id,
    level: 0
  }));
  protected readonly bars = signal(this.baseline);

  constructor() {
    afterRenderEffect(onCleanup => {
      if (areAnimationsDisabled(this.element.nativeElement)) {
        return;
      }
      const timer = setInterval(() => {
        const level = this.levelSampler ? this.levelSampler() : this.simulateLevel();
        if (level === null) {
          this.bars.set(this.baseline);
          return;
        }
        this.bars.update(bars => [...bars.slice(1), { id: this.nextId++, level }]);
      }, SAMPLE_INTERVAL_MS);
      onCleanup(() => clearInterval(timer));
    });

    afterRenderEffect(onCleanup => {
      if (this.bars() === this.baseline) {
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

  /**
   * A null sample clears the history; omitting the sampler enables simulation.
   * @internal
   */
  setLevelSource(sampler?: () => number | null): void {
    this.levelSampler = sampler;
    this.bars.set(this.baseline);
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
