/**
 * Copyright (c) Siemens 2016 - 2026
 * SPDX-License-Identifier: MIT
 */
import { Component, signal, viewChild } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { type MockInstance } from 'vitest';
import { Locator, page, userEvent } from 'vitest/browser';

import { SiTimepickerComponent as TestComponent } from './index';

@Component({
  imports: [TestComponent, ReactiveFormsModule],
  template: `
    <si-timepicker
      [formControl]="time"
      [min]="min()"
      [max]="max()"
      [readonly]="readonly()"
      [showMinutes]="showMinutes()"
      [showSeconds]="showSeconds()"
      [showMilliseconds]="showMilliseconds()"
      [showMeridian]="showMeridian()"
      (inputCompleted)="onInputCompleted()"
      (meridianChange)="onMeridianChange($event)"
    />
  `
})
class WrapperComponent {
  readonly picker = viewChild.required<TestComponent>(TestComponent);
  readonly time = new FormControl<Date | string | undefined>(undefined);
  readonly readonly = signal(false);
  readonly showMinutes = signal(true);
  readonly showSeconds = signal(false);
  readonly showMilliseconds = signal(false);
  readonly showMeridian = signal(true);
  readonly min = signal<Date | undefined>(undefined);
  readonly max = signal<Date | undefined>(undefined);
  onInputCompleted = (): void => {};
  onMeridianChange = (meridian: string): void => {};
}

describe('SiTimepickerComponent', () => {
  let element: HTMLElement;

  const getHours = (): HTMLInputElement =>
    element.querySelector<HTMLInputElement>('input[name="hours"]')!;
  const getMinutes = (): HTMLInputElement =>
    element.querySelector<HTMLInputElement>('input[name="minutes"]')!;
  const getSeconds = (): HTMLInputElement =>
    element.querySelector<HTMLInputElement>('input[name="seconds"]')!;
  const getMilliseconds = (): HTMLInputElement =>
    element.querySelector<HTMLInputElement>('input[name="milliseconds"]')!;
  const enterValue = (e: HTMLInputElement, v: string): void => {
    e.value = v;
    e.dispatchEvent(new Event('input'));
    e.dispatchEvent(new Event('change'));
  };
  const blurInput = (e: HTMLInputElement): void => {
    e.dispatchEvent(new Event('blur'));
  };
  const generateKeyEvent = (key: 'ArrowDown' | 'ArrowUp'): KeyboardEvent => {
    const event: KeyboardEvent = new KeyboardEvent('keydown', { bubbles: true, cancelable: true });
    Object.defineProperty(event, 'key', { value: key });
    return event;
  };

  describe('with default configuration', () => {
    let fixture: ComponentFixture<TestComponent>;

    beforeEach(async () => {
      fixture = TestBed.createComponent(TestComponent);
      element = fixture.nativeElement;
      fixture.detectChanges();
    });

    it('should have a default empty default value with hours and minutes configuration', () => {
      expect(getHours().value).toEqual('');
      expect(getMinutes().value).toEqual('');
      expect(getSeconds()).toBeNull();
      expect(getMilliseconds()).toBeNull();
    });
  });

  describe('with forms', () => {
    let fixture: ComponentFixture<WrapperComponent>;
    let component: WrapperComponent;

    beforeEach(async () => {
      fixture = TestBed.createComponent(WrapperComponent);
      component = fixture.componentInstance;
      element = fixture.nativeElement;
      await fixture.whenStable();
    });

    it('should display seconds and milliseconds input', () => {
      component.showSeconds.set(true);
      component.showMilliseconds.set(true);
      fixture.changeDetectorRef.markForCheck();
      fixture.detectChanges();

      expect(getHours().value).toEqual('');
      expect(getMinutes().value).toEqual('');
      expect(getSeconds().value).toEqual('');
      expect(getMilliseconds().value).toEqual('');
    });

    it('should display time components in input elements', () => {
      component.showSeconds.set(true);
      component.showMilliseconds.set(true);
      component.time.setValue(new Date('2022-01-12 16:23'));
      fixture.detectChanges();

      expect(getHours().value).toEqual('04');
      expect(getMinutes().value).toEqual('23');
      expect(getSeconds().value).toEqual('00');
      expect(getMilliseconds().value).toEqual('000');
    });

    it('should display time in 24 hours mode with date object input', () => {
      component.showSeconds.set(true);
      component.showMilliseconds.set(true);
      component.showMeridian.set(false);
      fixture.changeDetectorRef.markForCheck();
      fixture.detectChanges();
      component.time.setValue(new Date('2022-01-12 16:23:59.435'));
      fixture.changeDetectorRef.markForCheck();
      fixture.detectChanges();

      expect(getHours().value).toEqual('16');
      expect(getMinutes().value).toEqual('23');
      expect(getSeconds().value).toEqual('59');
      expect(getMilliseconds().value).toEqual('435');
    });

    it('should display time in 24 hours mode with string object input', () => {
      component.showSeconds.set(true);
      component.showMilliseconds.set(true);
      component.showMeridian.set(false);
      fixture.changeDetectorRef.markForCheck();
      fixture.detectChanges();
      component.time.setValue('2022-01-12 16:23:59.435');
      fixture.changeDetectorRef.markForCheck();
      fixture.detectChanges();

      expect(getHours().value).toEqual('16');
      expect(getMinutes().value).toEqual('23');
      expect(getSeconds().value).toEqual('59');
      expect(getMilliseconds().value).toEqual('435');
    });

    it('should remove time components when setting undefined time', () => {
      component.time.setValue('2022-01-12 16:23:59.435');
      fixture.detectChanges();
      expect(getHours().value).toEqual('04');

      component.time.setValue(undefined);
      fixture.detectChanges();
      expect(getHours().value).toEqual('');
    });

    it('should not change time components when setting wrong time string', () => {
      component.time.setValue('2022-01-12 16:23:59.435');
      fixture.detectChanges();
      expect(getHours().value).toEqual('04');

      component.time.setValue('invalid');
      fixture.detectChanges();
      expect(getHours().value).toEqual('04');
    });

    it('should update time while typing and format on blur', async () => {
      component.showSeconds.set(true);
      component.showMilliseconds.set(true);
      component.time.setValue('2022-01-12 16:23:59.435');
      await fixture.whenStable();

      expect(getHours().value).toEqual('04');
      enterValue(getHours(), '0');
      expect(component.time.value).toEqual(new Date('2022-01-12 12:23:59.435'));
      enterValue(getHours(), '03');
      expect(component.time.value).toEqual(new Date('2022-01-12 15:23:59.435'));
      enterValue(getMinutes(), '03');
      expect(component.time.value).toEqual(new Date('2022-01-12 15:03:59.435'));
      enterValue(getSeconds(), '6');
      expect(component.time.value).toEqual(new Date('2022-01-12 15:03:06.435'));
      expect(getSeconds().value).toBe('6');
      enterValue(getMilliseconds(), '999');
      expect(component.time.value).toEqual(new Date('2022-01-12 15:03:06.999'));
      expect(component.time.untouched).toBe(true);

      blurInput(getSeconds());
      await fixture.whenStable();

      expect(getSeconds().value).toBe('06');
      expect(component.time.touched).toBe(true);
    });

    it('should update time when re-entering a previously cleared time component', async () => {
      component.time.setValue(new Date('2022-01-12 16:23'));
      await fixture.whenStable();

      enterValue(getHours(), '');
      expect(component.time.value).toEqual(new Date(NaN));
      expect(component.time.errors).toEqual({ timeFormat: true });

      enterValue(getMinutes(), '');
      expect(component.time.value).toBeNull();
      expect(component.time.valid).toBe(true);

      enterValue(getMinutes(), '23');
      expect(component.time.value).toEqual(new Date(NaN));
      expect(component.time.errors).toEqual({ timeFormat: true });

      enterValue(getHours(), '04');
      expect(component.time.value).toEqual(new Date('2022-01-12 16:23'));
      expect(component.time.valid).toBe(true);
    });

    it('should determine the meridian', () => {
      component.time.setValue('2022-01-12 16:23:59.435');
      fixture.detectChanges();

      expect(component.picker().isPM()).toBe(true);

      component.time.setValue('2022-01-12 04:23:59.435');
      fixture.detectChanges();
      expect(component.picker().isPM()).toBe(false);
    });

    it('should show PM meridian for noon (12:xx in 24h)', () => {
      component.time.setValue('2022-01-12 11:59:59.000');
      fixture.detectChanges();
      expect(component.picker().isPM()).toBe(false);

      component.time.setValue('2022-01-12 12:30:00.000');
      fixture.detectChanges();

      expect(component.picker().isPM()).toBe(true);
      const select = element.querySelector<HTMLSelectElement>('select');
      expect(select?.value).toBe('pm');
    });

    it('should falsify isPM when meridian is hidden', () => {
      fixture.detectChanges();
      component.time.setValue('2022-01-12 16:23:59.435');
      fixture.detectChanges();
      expect(component.picker().isPM()).toBe(true);

      component.showMeridian.set(false);
      fixture.detectChanges();
      expect(component.picker().isPM()).toBe(false);
    });

    it('should validate hours range', () => {
      component.max.set(new Date('2022-01-12 16:23:59.435'));
      component.time.setValue('2021-01-12 18:23:59.435');
      enterValue(getHours(), '24');
      fixture.detectChanges();
      expect(component.time.errors).toEqual({ hours: { max: 12 } });
      expect(getHours()).toHaveClass('ng-invalid');
    });

    it('should validate minutes range', async () => {
      component.time.setValue('2021-01-12 18:23:59.435');
      enterValue(getMinutes(), '70'); // Invalid minutes
      await fixture.whenStable();

      expect(component.time.value).toEqual(new Date(NaN));
      expect(component.time.errors).toEqual({ minutes: { max: 59 } });
      expect(getMinutes()).toHaveClass('ng-invalid');

      blurInput(getMinutes());
      await fixture.whenStable();

      expect(getMinutes().value).toBe('70');
    });

    it('should validate seconds range', async () => {
      component.showSeconds.set(true);
      fixture.detectChanges();
      enterValue(getSeconds(), '70'); // Invalid seconds
      fixture.detectChanges();

      expect(component.time.errors).toEqual({ seconds: { max: 59 } });
      expect(getSeconds()).toHaveClass('ng-invalid');
    });

    it('should validate max with hours', async () => {
      component.max.set(new Date('2022-01-12 16:23:58.435'));
      component.time.setValue('2021-01-12 18:23:58.435');
      fixture.detectChanges();
      enterValue(getHours(), '5');
      fixture.detectChanges();

      expect(component.time.errors).toEqual({
        maxTime: {
          actual: new Date('2021-01-12 17:23:58.435'),
          max: new Date('2021-01-12 16:23:58.435'),
          maxString: '04:23 PM'
        }
      });
    });

    it('should validate max with milliseconds', () => {
      component.showMilliseconds.set(true);
      component.max.set(new Date('2022-01-12 16:23:58.435'));
      component.time.setValue('2021-01-12 18:23:58.435');
      fixture.detectChanges();

      enterValue(getMilliseconds(), '500');
      fixture.detectChanges();
      expect(component.time.errors).toEqual({
        maxTime: {
          actual: new Date('2021-01-12 18:23:58.500'),
          max: new Date('2021-01-12 16:23:58.435'),
          maxString: '04:23:58.435 PM'
        }
      });
    });

    it('should validate min with hours', async () => {
      component.min.set(new Date('2022-01-12 16:23:58.435'));
      component.time.setValue('2021-01-12 18:23:58.435');
      fixture.detectChanges();

      enterValue(getHours(), '3');
      fixture.detectChanges();

      expect(component.time.errors).toEqual({
        minTime: {
          actual: new Date('2021-01-12 15:23:58.435'),
          min: new Date('2021-01-12 16:23:58.435'),
          minString: '04:23 PM'
        }
      });
    });

    it('should disable component', () => {
      component.time.setValue('2021-01-12 18:23:58.435');
      component.time.disable();
      fixture.detectChanges();
      expect(getHours()).toBeDisabled();
      expect(getMinutes()).toBeDisabled();
    });

    it('should toggle meridian', () => {
      component.time.setValue('2021-01-12 18:23:58.435');
      fixture.detectChanges();
      const select = element.querySelector<HTMLSelectElement>('select');
      const currentMeridian = select?.value;
      select?.dispatchEvent(new Event('change'));
      fixture.detectChanges();
      expect(select?.value).not.toBe(currentMeridian);
    });

    it('should not toggle meridian', async () => {
      component.time.setValue('2021-01-12 01:01:00.000');
      await fixture.whenStable();
      // Entering 12 am (midnight) should not toggle the meridian
      enterValue(getHours(), '12');

      await fixture.whenStable();
      const select = element.querySelector<HTMLSelectElement>('select');
      expect(select?.value).not.toBe('pm');
    });

    it('should toggle meridian when hours > 12', async () => {
      component.time.setValue('2021-01-12 01:01:00.000');
      await fixture.whenStable();
      // Entering hours above 12 should toggle the meridian to PM
      enterValue(getHours(), '13');
      blurInput(getHours());

      await fixture.whenStable();
      const select = element.querySelector<HTMLSelectElement>('select');
      expect(select?.value).toBe('pm');
    });

    it('should not show meridian', () => {
      component.time.setValue('2021-01-12 18:23:58.435');
      component.showMeridian.set(false);
      fixture.detectChanges();

      expect(element.querySelector<HTMLSelectElement>('select')).not.toBeInTheDocument();
    });

    it('should update time using up and down keys', () => {
      component.time.setValue('2021-01-12 5:23:58.435');
      component.showMinutes.set(true);
      component.showSeconds.set(true);
      component.showMilliseconds.set(true);
      fixture.detectChanges();

      const hours = getHours();
      const minutes = getMinutes();
      const seconds = getSeconds();

      hours?.dispatchEvent(generateKeyEvent('ArrowDown'));
      minutes?.dispatchEvent(generateKeyEvent('ArrowDown'));
      seconds?.dispatchEvent(generateKeyEvent('ArrowDown'));
      fixture.detectChanges();

      expect(hours.value).toBe('04');
      expect(minutes.value).toBe('22');
      expect(seconds.value).toBe('57');

      hours?.dispatchEvent(generateKeyEvent('ArrowUp'));
      minutes?.dispatchEvent(generateKeyEvent('ArrowUp'));
      seconds?.dispatchEvent(generateKeyEvent('ArrowUp'));

      fixture.detectChanges();
      expect(hours.value).toBe('05');
      expect(minutes.value).toBe('23');
      expect(seconds.value).toBe('58');
    });

    const stepHours = async (
      showMeridian: boolean,
      from: string,
      key: string
    ): Promise<{
      hoursInput: Locator;
      periodSelect: Locator;
      meridianChangeSpy: MockInstance<(meridian: string) => void>;
    }> => {
      component.showMeridian.set(showMeridian);
      await fixture.whenStable();
      component.time.setValue(new Date(`2021-01-12 ${from}`));
      await fixture.whenStable();
      const meridianChangeSpy = vi.spyOn(component, 'onMeridianChange');

      const host = page.elementLocator(element);
      const hoursInput = host.getByRole('textbox', { name: 'Hours' });
      await userEvent.click(hoursInput);
      await userEvent.keyboard(`{${key}}`);
      await userEvent.tab();
      await fixture.whenStable();

      const periodSelect = host.getByRole('combobox', { name: 'Period' });
      return { hoursInput, periodSelect, meridianChangeSpy };
    };

    it.for([
      { from: '11:30', key: 'ArrowUp', to: '12:30', hours: '12', period: 'pm' },
      { from: '12:30', key: 'ArrowDown', to: '11:30', hours: '11', period: 'am' },
      { from: '23:30', key: 'ArrowUp', to: '00:30', hours: '12', period: 'am' },
      { from: '00:30', key: 'ArrowDown', to: '23:30', hours: '11', period: 'pm' }
    ])(
      'should switch meridian when stepping $from + $key to $to',
      async ({ from, key, to, hours, period }) => {
        const { hoursInput, periodSelect, meridianChangeSpy } = await stepHours(true, from, key);

        expect(component.time.value).toEqual(new Date(`2021-01-12 ${to}`));
        await expect.element(hoursInput).toHaveValue(hours);
        await expect.element(periodSelect).toHaveValue(period);
        expect(meridianChangeSpy).toHaveBeenCalledExactlyOnceWith(period);
      }
    );

    it.for([
      { from: '12:30', key: 'ArrowUp', to: '13:30', hours: '01', period: 'pm' },
      { from: '01:30', key: 'ArrowDown', to: '00:30', hours: '12', period: 'am' }
    ])(
      'should not switch meridian when stepping $from + $key to $to',
      async ({ from, key, to, hours, period }) => {
        const { hoursInput, periodSelect, meridianChangeSpy } = await stepHours(true, from, key);

        expect(component.time.value).toEqual(new Date(`2021-01-12 ${to}`));
        await expect.element(hoursInput).toHaveValue(hours);
        await expect.element(periodSelect).toHaveValue(period);
        expect(meridianChangeSpy).not.toHaveBeenCalled();
      }
    );

    it.for([
      { from: '11:30', key: 'ArrowUp', to: '12:30', hours: '12' },
      { from: '12:30', key: 'ArrowDown', to: '11:30', hours: '11' },
      { from: '23:30', key: 'ArrowUp', to: '00:30', hours: '00' },
      { from: '00:30', key: 'ArrowDown', to: '23:30', hours: '23' }
    ])('should step $from + $key to $to in 24-hour mode', async ({ from, key, to, hours }) => {
      const { hoursInput, periodSelect, meridianChangeSpy } = await stepHours(false, from, key);

      expect(component.time.value).toEqual(new Date(`2021-01-12 ${to}`));
      await expect.element(hoursInput).toHaveValue(hours);
      await expect.element(periodSelect).not.toBeInTheDocument();
      expect(meridianChangeSpy).not.toHaveBeenCalled();
    });

    it('should not update time using up and down keys when readonly is set', () => {
      component.time.setValue('2023-01-01 11:00:59.123');
      component.readonly.set(true);
      component.showMinutes.set(true);
      component.showSeconds.set(true);
      component.showMilliseconds.set(true);
      fixture.detectChanges();

      const hours = getHours();
      const minutes = getMinutes();
      const seconds = getSeconds();
      const milliSeconds = getMilliseconds();
      const meridianSelector = element.querySelector<HTMLSelectElement>('select');
      const currentMeridian = meridianSelector?.value;

      hours?.dispatchEvent(generateKeyEvent('ArrowDown'));
      minutes?.dispatchEvent(generateKeyEvent('ArrowDown'));
      seconds?.dispatchEvent(generateKeyEvent('ArrowDown'));
      milliSeconds?.dispatchEvent(generateKeyEvent('ArrowDown'));
      meridianSelector?.dispatchEvent(generateKeyEvent('ArrowDown'));
      fixture.detectChanges();
      meridianSelector?.dispatchEvent(generateKeyEvent('ArrowDown')); // Simulate PM selection
      fixture.detectChanges();
      meridianSelector?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
      fixture.detectChanges();

      expect(hours.value).toBe('11');
      expect(minutes.value).toBe('00');
      expect(seconds.value).toBe('59');
      expect(milliSeconds.value).toBe('123');
      expect(meridianSelector?.value).toBe(currentMeridian);

      hours?.dispatchEvent(generateKeyEvent('ArrowUp'));
      minutes?.dispatchEvent(generateKeyEvent('ArrowUp'));
      seconds?.dispatchEvent(generateKeyEvent('ArrowUp'));
      milliSeconds?.dispatchEvent(generateKeyEvent('ArrowUp'));
      meridianSelector?.dispatchEvent(generateKeyEvent('ArrowUp'));
      fixture.detectChanges();
      meridianSelector?.dispatchEvent(generateKeyEvent('ArrowDown')); // Simulate PM selection
      fixture.detectChanges();
      meridianSelector?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
      fixture.detectChanges();

      expect(hours.value).toBe('11');
      expect(minutes.value).toBe('00');
      expect(seconds.value).toBe('59');
      expect(milliSeconds.value).toBe('123');
      expect(meridianSelector?.value).toBe(currentMeridian);
    });

    it('should focus next input on Enter key and emit inputCompleted event on last', () => {
      component.showSeconds.set(true);
      component.showMilliseconds.set(true);
      component.showMeridian.set(false);
      fixture.detectChanges();

      const spyMinutes = vi.spyOn(getMinutes(), 'focus');
      getHours().dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
      expect(spyMinutes).toHaveBeenCalled();

      const spySeconds = vi.spyOn(getSeconds(), 'focus');
      getMinutes().dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
      expect(spySeconds).toHaveBeenCalled();

      const spyMilliseconds = vi.spyOn(getMilliseconds(), 'focus');
      getSeconds().dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
      expect(spyMilliseconds).toHaveBeenCalled();

      const spyInputCompleted = vi.spyOn(component, 'onInputCompleted');
      getMilliseconds().dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
      expect(spyInputCompleted).toHaveBeenCalled();
    });

    it('should ignore non-numeric characters', () => {
      enterValue(getHours(), 'a');
      expect(getHours().value).toBe('');

      enterValue(getHours(), '1a');
      expect(getHours().value).toBe('1');
    });
  });
});
