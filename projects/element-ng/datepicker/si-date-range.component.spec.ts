/**
 * Copyright (c) Siemens 2016 - 2026
 * SPDX-License-Identifier: MIT
 */
import { HarnessLoader } from '@angular/cdk/testing';
import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { Component, signal, viewChild } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { form, FormField } from '@angular/forms/signals';

import {
  DatepickerInputConfig,
  DateRange,
  SiDatepickerModule,
  SiDateRangeComponent,
  SiDateRangeComponent as TestComponent
} from '.';
import { addDays } from './date-time-helper';
import { SiDateRangeComponentHarness } from './testing/si-date-range.harness';
import { SiDatepickerComponentHarness } from './testing/si-datepicker.harness';
import { backdropClick, CalendarTestHelper, enterValue } from './testing/test-helper';

const startInput = (element: HTMLElement): HTMLInputElement =>
  element.querySelectorAll<HTMLInputElement>('input')[0];
const endInput = (element: HTMLElement): HTMLInputElement =>
  element.querySelectorAll<HTMLInputElement>('input')[1];

@Component({
  imports: [SiDatepickerModule, FormsModule, ReactiveFormsModule, TestComponent],
  template: `<si-date-range
    [siDatepickerConfig]="{ dateFormat: 'dd-MM-yyyy' }"
    [autoClose]="autoClose()"
    [formControl]="dateRange"
    (siDatepickerRangeChange)="rangeChanged($event)"
  />`
})
class WrapperComponent {
  dateRange = new FormControl<DateRange | null>(null);
  readonly siDateRangeComponent = viewChild.required(SiDateRangeComponent);
  readonly autoClose = signal(false);
  rangeChanged(event: DateRange | null): void {}
}

describe('SiDateRangeComponent', () => {
  let fixture: ComponentFixture<WrapperComponent>;
  let component: SiDateRangeComponent;
  let element: HTMLElement;
  let loader: HarnessLoader;

  const openCalendarButton = (): HTMLElement =>
    element.querySelector<HTMLElement>('[aria-label="Open calendar"]')!;

  beforeEach(async () => {
    fixture = TestBed.createComponent(WrapperComponent);
    component = fixture.componentInstance.siDateRangeComponent();
    element = fixture.nativeElement;
    loader = TestbedHarnessEnvironment.loader(fixture);
    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('should create', () => {
    component.siDatepickerConfig.set({
      dateFormat: 'dd-MM-yyyy'
    });
    fixture.detectChanges();
    expect(element).toBeDefined();
  });

  it('should show datepicker overlay on button click', async () => {
    openCalendarButton().click();
    fixture.detectChanges();
    await fixture.whenStable();
    expect(document.querySelector('si-datepicker-overlay')).toBeInTheDocument();
  });

  it('should mark input touched when on datepicker backdrop click', async () => {
    openCalendarButton()!.click();
    fixture.detectChanges();
    await fixture.whenStable();
    expect(fixture.componentInstance.dateRange.touched).toBe(false);
    await backdropClick(fixture);
    expect(fixture.componentInstance.dateRange.touched).toBe(true);
  });

  it('should mark input as touched once the focused is moved outside', async () => {
    const rangeHarness = await loader.getHarness(SiDateRangeComponentHarness);
    const inputs = await rangeHarness.getInputs();
    const calendarButton = await rangeHarness.getCalendarButton();
    await inputs.at(0)?.focus();
    await inputs.at(1)?.focus();
    await calendarButton.focus();
    fixture.detectChanges();
    await fixture.whenStable();
    expect(fixture.componentInstance.dateRange.touched).toBe(false);
    await calendarButton.blur();
    expect(fixture.componentInstance.dateRange.touched).toBeTruthy();
  });

  describe('with autoClose', () => {
    beforeEach(async () => {
      fixture.componentInstance.autoClose.set(true);
      await fixture.whenStable();
      openCalendarButton().click();
    });

    it('should close after range selection via click', async () => {
      await fixture.whenStable();
      const helper = new CalendarTestHelper(document.querySelector('si-datepicker-overlay')!);
      helper.getEnabledCellWithText('1')!.click();
      helper.getEnabledCellWithText('3')!.click();
      fixture.detectChanges();
      await fixture.whenStable();
      expect(document.querySelector('si-datepicker-overlay')).not.toBeInTheDocument();
    });
  });

  it('should preview month range on hover', async () => {
    // Given:
    // - Start date selected 01.03.2023
    // - Month view opened
    // When:
    // - Hovering over a December
    // Then:
    // - April to December should be highlighted
    fixture.componentInstance.dateRange.setValue({ start: new Date(2023, 2, 1), end: undefined });
    openCalendarButton().click();
    fixture.detectChanges();
    await fixture.whenStable();

    const helper = new CalendarTestHelper(document.querySelector('si-datepicker-overlay')!);
    helper.getOpenMonthViewLink().click();
    fixture.detectChanges();
    await fixture.whenStable();
    helper.getEnabledCellWithText('December')!.dispatchEvent(new Event('mouseover'));
    fixture.detectChanges();
    await fixture.whenStable();
    expect(helper.queryAsArray('.range-hover')).toHaveLength(9);
  });

  it('should preview month range with second calendar', async () => {
    // Given:
    // - Start date selected 01.03.2023
    // - Month view opened
    // When:
    // - Hovering over a month December 2024 (second calendar)
    // Then:
    // - April 2023 to December 2024 (count=21) should be highlighted
    component.siDatepickerConfig.set({
      enableDateRange: true,
      enableTwoMonthDateRange: true,
      onlyMonthSelection: true
    });
    fixture.componentInstance.dateRange.setValue({ start: new Date(2023, 2, 1), end: undefined });
    openCalendarButton().click();
    fixture.detectChanges();
    await fixture.whenStable();

    const helper = new CalendarTestHelper(
      document.querySelectorAll<HTMLElement>('si-datepicker')[1]
    );
    helper.getEnabledCellWithText('December')!.dispatchEvent(new Event('mouseover'));
    fixture.detectChanges();
    await fixture.whenStable();
    expect(Array.from(document.querySelectorAll<HTMLElement>('.range-hover'))).toHaveLength(21);
  });

  it('should not overlap month view with enableTwoMonthDateRange when pressing previous year button', async () => {
    // Given:
    // - config enableTwoMonthDateRange = true and onlyMonthSelection = true
    // - Selected range 03/2023 - 04/2024
    // When:
    // - Pressing previous year button on the second calendar
    // Then:
    // - The active year in the first calendar shall switch to 2022
    component.siDatepickerConfig.set({
      enableDateRange: true,
      enableTwoMonthDateRange: true,
      onlyMonthSelection: true
    });
    fixture.componentInstance.dateRange.setValue({
      start: new Date(2023, 1, 1),
      end: new Date(2023, 3, 1)
    });
    openCalendarButton().click();
    fixture.detectChanges();
    await fixture.whenStable();

    const calendars = document.querySelectorAll<HTMLElement>('si-datepicker');
    const firstCalendar = new CalendarTestHelper(calendars[0]);
    const secondCalendar = new CalendarTestHelper(calendars[1]);
    secondCalendar.getPreviousButton()!.click();
    fixture.detectChanges();
    await fixture.whenStable();
    expect(firstCalendar.getOpenYearViewLink()).toHaveTextContent('2022');
  });

  it('should output correct month range on keyboard input', async () => {
    const spy = vi.spyOn(fixture.componentInstance, 'rangeChanged');
    component.siDatepickerConfig.set({
      enableDateRange: true,
      enableTwoMonthDateRange: true,
      onlyMonthSelection: true
    });
    fixture.detectChanges();
    enterValue(startInput(element), '05-2023');
    startInput(element).dispatchEvent(new Event('change'));
    fixture.detectChanges();
    await fixture.whenStable();

    const dateRange = vi.mocked(spy).mock.lastCall![0]!;
    expect(dateRange.end).toBeUndefined();
    expect(dateRange.start).toEqual(new Date(2023, 4, 1));
  });

  it('should emit null when the date range is cleared via input', async () => {
    using spy = vi.spyOn(fixture.componentInstance, 'rangeChanged');

    enterValue(startInput(element), '01-03-2023');
    startInput(element).dispatchEvent(new Event('change'));
    await fixture.whenStable();
    enterValue(startInput(element), '');
    startInput(element).dispatchEvent(new Event('change'));
    await fixture.whenStable();

    expect(component.value()).toBeNull();
    expect(spy).toHaveBeenLastCalledWith(null);
  });

  it('should show meridian when time format is 12h', async () => {
    component.siDatepickerConfig.set({
      enableDateRange: true,
      enableTwoMonthDateRange: false,
      showTime: true,
      dateTimeFormat: 'MM/dd/yyyy, hh:mm a'
    });

    openCalendarButton().click();
    await fixture.whenStable();
    const helper = new CalendarTestHelper(document.querySelector('si-datepicker-overlay')!);
    const meridianInput = helper.getMeridian();
    expect(meridianInput).toBeInTheDocument();
  });
});

@Component({
  imports: [SiDatepickerModule, FormsModule, ReactiveFormsModule, TestComponent],
  template: `<form [formGroup]="form">
    <si-date-range formControlName="dateRange" [siDatepickerConfig]="config()" />
  </form>`
})
class FormWrapperComponent {
  form = new FormGroup({
    dateRange: new FormControl()
  });
  readonly config = signal<DatepickerInputConfig>({ dateFormat: 'dd-MM-yyyy' });

  readonly siDateRangeComponent = viewChild.required(SiDateRangeComponent);
}

@Component({
  imports: [FormField, SiDateRangeComponent],
  template: `<si-date-range
    [formField]="form.dateRange"
    [siDatepickerConfig]="{ dateFormat: 'dd-MM-yyyy' }"
  />`
})
class SignalFormWrapperComponent {
  readonly model = signal<{ dateRange: DateRange | null }>({
    dateRange: { start: undefined, end: undefined }
  });
  readonly form = form(this.model);
}

describe('SiDateRangeComponent with a signal form field', () => {
  it('should expose invalid start date format errors', async () => {
    const fixture = TestBed.createComponent(SignalFormWrapperComponent);
    await fixture.whenStable();

    enterValue(startInput(fixture.nativeElement), 'INVALID DATE');
    startInput(fixture.nativeElement).dispatchEvent(new Event('input'));
    await fixture.whenStable();

    expect(fixture.componentInstance.form.dateRange().errors()).toEqual([
      expect.objectContaining({ kind: 'invalidStartDateFormat' })
    ]);
  });

  it('should emit null when the date range is cleared', async () => {
    const fixture = TestBed.createComponent(SignalFormWrapperComponent);
    await fixture.whenStable();

    enterValue(startInput(fixture.nativeElement), '01-03-2023');
    startInput(fixture.nativeElement).dispatchEvent(new Event('change'));
    await fixture.whenStable();
    enterValue(startInput(fixture.nativeElement), '');
    startInput(fixture.nativeElement).dispatchEvent(new Event('change'));
    await fixture.whenStable();

    expect(fixture.componentInstance.model().dateRange).toBeNull();
  });
});

describe('SiDateRangeComponent within form', () => {
  let fixture: ComponentFixture<FormWrapperComponent>;
  let component: FormWrapperComponent;
  let element: HTMLElement;
  let rootLoader: HarnessLoader;

  const updateConfig = (c: DatepickerInputConfig): void => {
    component.config.set(c);
    fixture.detectChanges();
  };

  const openCalendarButton = (): HTMLElement =>
    element.querySelector<HTMLElement>('[aria-label="Open calendar"]')!;

  beforeEach(async () => {
    fixture = TestBed.createComponent(FormWrapperComponent);
    component = fixture.componentInstance;
    element = fixture.nativeElement;
    rootLoader = TestbedHarnessEnvironment.documentRootLoader(fixture);
    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('should not preview range when when start and end date are set by form-control', async () => {
    const control = component.form.controls.dateRange;
    control.valueChanges.subscribe(value => {
      const { start, end } = value;
      // Update date-range
      if (start && !end) {
        setTimeout(() =>
          control.setValue(
            {
              start: start,
              end: addDays(start, 6)
            },
            { emitEvent: false }
          )
        );
      }
    });

    openCalendarButton().click();
    const helper = new CalendarTestHelper(document.querySelector('si-datepicker-overlay')!);
    helper.clickEnabledCell('1');
    await fixture.whenStable();

    helper.getEnabledCellWithText('20')?.dispatchEvent(new Event('mouseover'));
    expect(helper.getEnabledCellWithText('20')).not.toHaveClass('range-hover');
  });

  describe('with input validation', () => {
    it('should validate start date format', async () => {
      enterValue(startInput(element), 'INVALID DATE');
      startInput(element).dispatchEvent(new Event('input'));
      fixture.detectChanges();
      await fixture.whenStable();

      expect(component.form.valid).toBe(false);
      expect(component.form.controls.dateRange.errors).toEqual({
        invalidStartDateFormat: { format: 'dd-MM-yyyy' }
      });
    });

    it('should validate end date format', async () => {
      enterValue(endInput(element), 'INVALID DATE');
      endInput(element).dispatchEvent(new Event('input'));
      fixture.detectChanges();
      await fixture.whenStable();

      expect(component.form.valid).toBe(false);
      expect(component.form.controls.dateRange.errors).toEqual({
        invalidEndDateFormat: { format: 'dd-MM-yyyy' }
      });
    });

    it('should validate start min date', async () => {
      updateConfig({ minDate: new Date(2023, 1, 1) });
      enterValue(startInput(element), '01-01-2023');
      startInput(element).dispatchEvent(new Event('change'));
      fixture.detectChanges();
      await fixture.whenStable();

      expect(component.form.valid).toBe(false);
      expect(component.form.controls.dateRange.errors).toEqual({
        rangeBeforeMinDate: {
          min: component.config().minDate,
          minString: '2/1/2023',
          start: new Date(2023, 0, 1),
          end: null
        }
      });
    });

    it('should validate the date range when the min date changes', async () => {
      component.form.controls.dateRange.setValue({
        start: new Date(2023, 0, 1),
        end: new Date(2023, 0, 2)
      });
      await fixture.whenStable();

      updateConfig({ minDate: new Date(2023, 1, 1) });
      await fixture.whenStable();

      expect(component.form.controls.dateRange.errors).toMatchObject({
        rangeBeforeMinDate: {
          min: component.config().minDate,
          start: new Date(2023, 0, 1),
          end: new Date(2023, 0, 2)
        }
      });
    });

    it('should validate end min date', async () => {
      updateConfig({ minDate: new Date(2023, 1, 1) });
      enterValue(endInput(element), '01-01-2023');
      endInput(element).dispatchEvent(new Event('change'));
      fixture.detectChanges();
      await fixture.whenStable();

      expect(component.form.valid).toBe(false);
      expect(component.form.controls.dateRange.errors).toEqual({
        rangeBeforeMinDate: {
          min: component.config().minDate,
          minString: '2/1/2023',
          start: null,
          end: new Date(2023, 0, 1)
        }
      });
    });

    it('should validate start max date', async () => {
      updateConfig({ maxDate: new Date(2023, 0, 1) });
      enterValue(startInput(element), '02-01-2023');
      startInput(element).dispatchEvent(new Event('change'));
      fixture.detectChanges();
      await fixture.whenStable();

      expect(component.form.valid).toBe(false);
      expect(component.form.controls.dateRange.errors).toEqual({
        rangeAfterMaxDate: {
          max: component.config().maxDate,
          maxString: '1/1/2023',
          start: new Date(2023, 1, 1),
          end: null
        }
      });
    });

    it('should validate end max date', async () => {
      updateConfig({ maxDate: new Date(2023, 0, 1) });
      enterValue(endInput(element), '02-01-2023');
      endInput(element).dispatchEvent(new Event('change'));
      fixture.detectChanges();
      await fixture.whenStable();

      expect(component.form.valid).toBe(false);
      expect(component.form.controls.dateRange.errors).toEqual({
        rangeAfterMaxDate: {
          max: component.config().maxDate,
          maxString: '1/1/2023',
          start: null,
          end: new Date(2023, 1, 1)
        }
      });
    });

    it('should allow date selection in overlay also with invalid start input', async () => {
      updateConfig({ minDate: new Date(2023, 0, 5), maxDate: new Date(2023, 0, 25) });
      enterValue(startInput(element), '02');

      openCalendarButton().click();

      const picker = await rootLoader.getHarness(SiDatepickerComponentHarness);
      await picker.selectCell({ text: '15' });
      await picker.selectCell({ text: '25' });
      backdropClick(fixture);

      expect(component.form.valid).toBe(true);
      expect(component.form.value.dateRange).toEqual({
        start: new Date(2023, 0, 15),
        end: new Date(2023, 0, 25)
      });
    });
  });
});
