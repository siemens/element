/**
 * Copyright (c) Siemens 2016 - 2026
 * SPDX-License-Identifier: MIT
 */
import {
  afterRenderEffect,
  booleanAttribute,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  input,
  linkedSignal,
  model,
  numberAttribute,
  signal,
  viewChild
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { elementMinus, elementPlus } from '@siemens/element-icons';
import { SI_FORM_ITEM_CONTROL, SiFormItemControl } from '@siemens/element-ng/form';
import { addIcons, SiIconComponent } from '@siemens/element-ng/icon';
import { SiTranslatePipe, t } from '@siemens/element-translate-ng/translate';
import { Subscription, timer } from 'rxjs';

/**
 * @figmaMainComponentId 59:4461
 */
@Component({
  selector: 'si-slider',
  imports: [SiIconComponent, SiTranslatePipe],
  templateUrl: './si-slider.component.html',
  styleUrl: './si-slider.component.scss',
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: SiSliderComponent,
      multi: true
    },
    {
      provide: SI_FORM_ITEM_CONTROL,
      useExisting: SiSliderComponent
    }
  ],
  host: {
    role: 'group',
    '[class.disabled]': 'disabled()',
    '[attr.aria-labelledby]': 'labelledby()',
    '[style.--si-slider-pos.%]': 'indicatorPos()'
  }
})
export class SiSliderComponent implements ControlValueAccessor, SiFormItemControl {
  private static idCounter = 0;

  private readonly disabledNgControl = signal(false);

  /**
   * @defaultValue
   * ```
   * `__si-slider-${SiSliderComponent.idCounter++}`
   * ```
   */
  readonly id = input(`__si-slider-${SiSliderComponent.idCounter++}`);

  /**
   * Current value of slider.
   */
  readonly value = model<number>();
  /**
   * Minimum of slider range.
   *
   * @defaultValue 0
   */
  readonly min = input(0, { transform: numberAttribute });
  /**
   * Maximum of slider range.
   *
   * @defaultValue 100
   */
  readonly max = input(100, { transform: numberAttribute });
  /**
   * Label to describe minimum of slider range.
   *
   * @defaultValue ''
   */
  readonly minLabel = input('');
  /**
   * Label to describe maximum of slider range.
   *
   * @defaultValue ''
   */
  readonly maxLabel = input('');
  /**
   * Interval to step through the slider.
   *
   * @defaultValue 1
   */
  readonly step = input(1, { transform: numberAttribute });
  /**
   * Icon to use as the slider thumb.
   */
  readonly thumbIcon = input<string>();
  /**
   * Text for aria-label of increment. Needed for a11y.
   *
   * @defaultValue
   * ```
   * t(() => $localize`:@@SI_SLIDER.INCREMENT:Increment`)
   * ```
   */
  readonly incrementLabel = input(t(() => $localize`:@@SI_SLIDER.INCREMENT:Increment`));
  /**
   * Text for aria-label of decrement. Needed for a11y.
   *
   * @defaultValue
   * ```
   * t(() => $localize`:@@SI_SLIDER.DECREMENT:Decrement`)
   * ```
   */
  readonly decrementLabel = input(t(() => $localize`:@@SI_SLIDER.DECREMENT:Decrement`));
  /**
   * Text for aria-label of slider. Needed for a11y
   *
   * @defaultValue
   * ```
   * t(() => $localize`:@@SI_SLIDER.LABEL:Value`)
   * ```
   */
  readonly sliderLabel = input(t(() => $localize`:@@SI_SLIDER.LABEL:Value`));

  /**
   * @defaultValue
   * ```
   * `${this.id()}-label`
   * ```
   */
  readonly labelledby = input(`${this.id()}-label`);

  /** @defaultValue false */
  // eslint-disable-next-line @angular-eslint/no-input-rename
  readonly disabledInput = input(false, { alias: 'disabled', transform: booleanAttribute });

  protected readonly disabled = computed(() => this.disabledInput() || this.disabledNgControl());

  protected readonly sliderValue = computed<number>(() => {
    const value = this.value();
    if (typeof value !== 'number') {
      return (this.min() + this.max()) / 2;
    }
    return value;
  });

  /**
   * This ID will be bound to the `aria-describedby` attribute of the slider.
   * Use this to reference the element containing the error message(s) for the slider.
   * It will be picked by the {@link SiFormItemComponent} if the slider is used inside a form item.
   *
   * @defaultValue
   * ```
   * `${this.id()}-errormessage`
   * ```
   */
  readonly errormessageId = input(`${this.id()}-errormessage`);

  private readonly rangeInput = viewChild.required<ElementRef<HTMLInputElement>>('rangeInput');

  protected readonly indicatorPos = linkedSignal(() => {
    const min = this.min();
    const max = this.max();
    const range = max - min;
    if (range <= 0) {
      return 0;
    }
    const val = Math.min(Math.max(this.sliderValue(), min), max);
    return Math.max(Math.min(((val - min) * 100) / range, 100), 0);
  });

  protected readonly icons = addIcons({ elementMinus, elementPlus });

  private autoUpdate$ = timer(400, 80); // 250
  private autoUpdateSubs?: Subscription;

  private onTouchedCallback: () => void = () => {};
  private onChangeCallback: (val: any) => void = () => {};

  constructor() {
    inject(DestroyRef).onDestroy(() => this.autoUpdateStop());
    // Re-sync after Angular updates min/max/step on the DOM input so the browser re-sanitizes
    // previously clamped values and indicatorPos matches the exact snapped native thumb position.
    afterRenderEffect(() => {
      const min = this.min();
      const max = this.max();
      this.step();
      const inputEl = this.rangeInput().nativeElement;
      inputEl.value = `${this.sliderValue()}`;

      const range = max - min;
      if (range <= 0) {
        this.indicatorPos.set(0);
        return;
      }
      const pos = ((inputEl.valueAsNumber - min) * 100) / range;
      this.indicatorPos.set(Math.max(Math.min(pos, 100), 0));
    });
  }

  private incrementValue(): void {
    const inputEl = this.rangeInput().nativeElement;
    inputEl.stepUp();
    this.value.set(inputEl.valueAsNumber);
    this.valueChanged();
  }

  private decrementValue(): void {
    const inputEl = this.rangeInput().nativeElement;
    inputEl.stepDown();
    this.value.set(inputEl.valueAsNumber);
    this.valueChanged();
  }

  private valueChanged(): void {
    this.onTouchedCallback();
    this.onChangeCallback(this.sliderValue());
  }

  protected handleInput(event: Event): void {
    const target = event.target as HTMLInputElement;
    this.value.set(target.valueAsNumber);
    this.valueChanged();
  }

  protected handleBlur(): void {
    this.onTouchedCallback();
  }

  protected autoUpdateStart(event: Event, isIncrement: boolean): void {
    if (event instanceof MouseEvent && event.button !== 0) {
      return;
    }
    event.preventDefault();

    const trigger = isIncrement ? () => this.incrementValue() : () => this.decrementValue();

    this.autoUpdateSubs?.unsubscribe();
    this.autoUpdateSubs = this.autoUpdate$.subscribe(trigger);
    trigger();
  }

  protected autoUpdateStop(): void {
    if (this.autoUpdateSubs) {
      this.autoUpdateSubs.unsubscribe();
      this.autoUpdateSubs = undefined;
    }
  }

  /** @internal */
  writeValue(val: any): void {
    this.value.set(val);
  }

  /** @internal */
  registerOnChange(fn: any): void {
    this.onChangeCallback = fn;
  }

  /** @internal */
  registerOnTouched(fn: () => void): void {
    this.onTouchedCallback = fn;
  }

  /** @internal */
  setDisabledState(isDisabled: boolean): void {
    this.disabledNgControl.set(isDisabled);
  }
}
