/**
 * Copyright (c) Siemens 2016 - 2026
 * SPDX-License-Identifier: MIT
 */
import { HarnessLoader, TestKey } from '@angular/cdk/testing';
import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { Component, signal, viewChild } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { SiSelectHarness } from '@siemens/element-ng/select/testing';
import { userEvent } from 'vitest/browser';

import { SelectOption, SelectItem, SiSelectComponent, SiSelectModule } from './index';
import { SiSelectSelectionStrategy } from './selection/si-select-selection-strategy';

const OPTIONS_LIST: SelectOption<string>[] = [
  { type: 'option', value: 'good', icon: 'element-face-happy', label: 'Good' },
  { type: 'option', value: 'average', icon: 'element-face-neutral', label: 'Average' },
  { type: 'option', value: 'poor', icon: 'element-face-unhappy', label: 'Poor' }
];

const OPTIONS_LIST_NEXT: SelectOption<number>[] = [
  { type: 'option', value: 0, icon: 'element-face-happy', label: 'Good' },
  { type: 'option', value: 1, icon: 'element-face-neutral', label: 'Average' },
  { type: 'option', value: 2, icon: 'element-face-unhappy', label: 'Poor' }
];

@Component({
  imports: [ReactiveFormsModule, SiSelectModule],
  template: `
    <form [formGroup]="form">
      <si-select #select formControlName="input" [options]="options" />
    </form>
  `
})
class FormHostComponent {
  readonly form = new FormGroup({
    input: new FormControl('average', { updateOn: 'blur' })
  });
  readonly select = viewChild.required<SiSelectComponent<string>>('select');
  readonly valueDirective = viewChild.required(SiSelectSelectionStrategy);
  readonly options: SelectOption<string>[] = OPTIONS_LIST;
}

@Component({
  imports: [ReactiveFormsModule, SiSelectModule],
  template: `
    <form [formGroup]="form">
      <si-select #select formControlName="input" [options]="options" />
    </form>
  `
})
class NullValueFormHostComponent {
  readonly form = new FormGroup({
    input: new FormControl<string | null>('other')
  });
  readonly options: SelectOption<string | null>[] = [
    { type: 'option', value: 'other', label: 'Other' },
    { type: 'option', value: null, label: 'None' }
  ];
}

@Component({
  imports: [SiSelectModule],
  template: `
    <si-select
      inputId="test-select"
      [options]="options()"
      [disabled]="disabled()"
      [readonly]="readonly()"
      [hasFilter]="hasFilter()"
      [(value)]="value"
    />
  `
})
class TestHostComponent {
  readonly selectComponent = viewChild.required(SiSelectComponent);
  readonly selectionStrategy = viewChild.required(SiSelectSelectionStrategy);

  readonly value = signal<string | undefined>(undefined);
  readonly options = signal<SelectOption<string>[] | undefined>(OPTIONS_LIST);
  readonly disabled = signal(false);
  readonly readonly = signal(false);
  readonly hasFilter = signal(false);
}

@Component({
  imports: [SiSelectModule],
  template: `
    <si-select inputId="test-select" [options]="options" [(value)]="value">
      <ng-template let-option siSelectOptionTemplate>
        <span class="dropdown-option">{{ option.label }}</span>
      </ng-template>
      <ng-template let-option siSelectValueTemplate>
        <span class="input-option">{{ option.label }} input</span>
      </ng-template>
    </si-select>
  `
})
class TestHostTemplateComponent {
  value = 'average';
  readonly options = OPTIONS_LIST;
}

@Component({
  imports: [SiSelectModule],
  template: `
    <si-select inputId="test-select" [options]="options" [(value)]="value">
      <ng-template let-option siSelectOptionTemplate>
        <span class="option-template">{{ option.label }} option</span>
      </ng-template>
    </si-select>
  `
})
class TestHostOptionTemplateComponent {
  readonly value = signal('average');
  readonly options = OPTIONS_LIST;
}

@Component({
  imports: [SiSelectModule],
  template: `
    <si-select multi inputId="test-select" [options]="options" [(value)]="values">
      <ng-template let-option siSelectValueTemplate>
        <span class="input-option">{{ option.label }} input</span>
      </ng-template>
    </si-select>
  `
})
class TestHostMultiTemplateComponent {
  readonly values = signal(['good', 'average']);
  readonly options = OPTIONS_LIST;
}

@Component({
  imports: [SiSelectModule],
  template: `
    <si-select
      inputId="test-select"
      [options]="options()"
      [disabled]="disabled()"
      [readonly]="readonly()"
      [hasFilter]="hasFilter()"
      [(value)]="value"
    />
  `
})
class TestHostNumberComponent {
  readonly selectComponent = viewChild.required(SiSelectComponent);
  readonly selectionStrategy = viewChild.required(SiSelectSelectionStrategy);

  readonly value = signal<number | undefined>(undefined);
  readonly options = signal<SelectOption<number>[] | undefined>(OPTIONS_LIST_NEXT);
  readonly disabled = signal(false);
  readonly readonly = signal(false);
  readonly hasFilter = signal(false);
}

@Component({
  imports: [SiSelectModule],
  template: `
    <si-select
      multi
      inputId="test-select"
      placeholder="Select an option"
      [options]="options()"
      [optionEqualCheckFn]="optionEqualCheckFn"
      [disabled]="disabled()"
      [readonly]="readonly()"
      [hasFilter]="hasFilter()"
      [(value)]="values"
      (valueChange)="selectionChanged($event)"
    />
  `
})
class TestHostMultiComponent {
  readonly selectComponent = viewChild.required(SiSelectComponent);

  readonly values = signal<string[] | undefined>(undefined);
  readonly options = signal<SelectItem<string>[] | undefined>([
    { type: 'option', value: 'good', label: 'Good' },
    { type: 'option', value: 'average', label: 'Average' },
    { type: 'option', value: 'poor', label: 'Poor' }
  ]);
  readonly disabled = signal(false);
  readonly readonly = signal(false);
  readonly hasFilter = signal(false);

  selectionChanged: ($event: any[]) => void = () => {};
  optionEqualCheckFn = (a: string, b: string): boolean => a.toLowerCase() === b.toLowerCase();
}

@Component({
  imports: [SiSelectModule],
  template: `
    <si-select inputId="test-select" [options]="options()">
      <ng-template siSelectActions>
        <button siSelectAction type="button" class="btn btn-link" (click)="actionClick()">
          nothing
        </button>
        <button
          siSelectAction
          type="button"
          class="btn btn-link"
          [selectActionAutoClose]="true"
          (click)="actionClick()"
        >
          close
        </button>
      </ng-template>
    </si-select>
  `
})
class TestHostCustomActionComponent {
  readonly options = signal<SelectOption<string>[] | undefined>(OPTIONS_LIST);
  actionClick(): void {}
}

describe('SiSelectComponent', () => {
  let fixture: ComponentFixture<unknown>;
  let loader: HarnessLoader;
  let selectHarness: SiSelectHarness;

  describe('direct usage', () => {
    let hostComponent: TestHostComponent;

    beforeEach(async () => {
      const typedFixture = TestBed.createComponent(TestHostComponent);
      fixture = typedFixture;
      hostComponent = typedFixture.componentInstance;
      hostComponent.value.set('average');
      loader = TestbedHarnessEnvironment.loader(fixture);
      await fixture.whenStable();
      selectHarness = await loader.getHarness(SiSelectHarness);
    });

    it('should display active selection', async () => {
      const [item] = await selectHarness.getSelectedItems();

      expect(await item.getIcon()).toBe('element-face-neutral');
      expect(await item.getText()).toContain('Average');
    });

    it('should open dropdown on click', async () => {
      await selectHarness.open('click');
      expect(await selectHarness.getList()).not.toBeNull();
    });

    it('should close dropdown on Tab', async () => {
      await selectHarness.open();
      await selectHarness.getList().then(list => list!.sendKeys(TestKey.TAB));

      expect(await selectHarness.getList()).toBeNull();
    });

    it('should open dropdown on enter', async () => {
      await selectHarness.open('enter');
      expect(await selectHarness.getList()).not.toBeNull();
    });

    it('should not open dropdown on enter when disabled', async () => {
      hostComponent.disabled.set(true);
      await fixture.whenStable();

      await selectHarness.open('enter');
      expect(await selectHarness.getList()).toBeNull();
    });

    it('should not open dropdown on click (while disabled)', async () => {
      hostComponent.disabled.set(true);
      await fixture.whenStable();

      await selectHarness.open('enter');
      expect(await selectHarness.getList()).toBeNull();
    });

    it('should not allow focus (while disabled)', async () => {
      hostComponent.disabled.set(true);
      await fixture.whenStable();

      expect(await selectHarness.getTabindex()).toBe('-1');
    });

    it('should not open dropdown on enter when readonly', async () => {
      hostComponent.readonly.set(true);
      await fixture.whenStable();
      expect(await selectHarness.getTabindex()).toBe('0');

      await selectHarness.open('enter');
      expect(await selectHarness.getList()).toBeNull();
    });

    it('should not open dropdown on click (while readonly)', async () => {
      hostComponent.readonly.set(true);
      await fixture.whenStable();
      await selectHarness.open('click');
      expect(await selectHarness.getList()).toBeNull();
    });

    it('should not open dropdown on space (while readonly)', async () => {
      hostComponent.readonly.set(true);
      await fixture.whenStable();

      await selectHarness.open('space');
      expect(await selectHarness.getList()).toBeNull();
    });

    it('should contain specified options', async () => {
      await selectHarness.open();
      const items = await selectHarness.getList().then(list => list!.getAllItems());

      expect(await items[0].getText()).toContain('Good');
      expect(await items[1].getText()).toContain('Average');
      expect(await items[2].getText()).toContain('Poor');
    });

    it('should select item and emit', async () => {
      await selectHarness.clickItemsByText('Poor');

      expect(await selectHarness.getSelectedTexts()).toEqual(['Poor']);
      expect(hostComponent.value()).toBe('poor');
      // Ensure placeholder text is not visible when items are selected
      expect(await selectHarness.getPlaceholder()).toBeUndefined();
    });

    it('should close after selecting the same icon', async () => {
      await selectHarness.clickItemsByText('Average');

      expect(await selectHarness.getList()).toBeFalsy();
      expect(hostComponent.value()).toBe('average');
    });

    it('should allow focus', async () => {
      expect(await selectHarness.getTabindex()).toBe('0');
    });

    it('should focus selected item when pressing key down', async () => {
      const [selectedOption] = await selectHarness.getSelectedTexts();

      await selectHarness.open();
      const list = (await selectHarness.getList())!;
      await list.moveCursorDown();

      expect(await selectHarness.getSelectedTexts()).toEqual([selectedOption]);
    });

    it('should focus selected item when pressing key up', async () => {
      const [selectedOption] = await selectHarness.getSelectedTexts();

      await selectHarness.open();
      const list = (await selectHarness.getList())!;
      await list.moveCursorUp();

      expect(await selectHarness.getSelectedTexts()).toEqual([selectedOption]);
    });

    it('should keep selected label visible in narrow container', async () => {
      fixture.debugElement.query(By.css('si-select')).nativeElement.style.width = '80px';
      await fixture.whenStable();

      const selectedOption = fixture.debugElement.query(By.css('si-select-option'));
      expect(selectedOption).toBeTruthy();
      expect(selectedOption.nativeElement).not.toHaveStyle({ visibility: 'hidden' });
      expect(await selectHarness.getSelectedTexts()).toEqual(['Average']);
    });

    it('should activate the first enabled option when opened without a selection', async () => {
      hostComponent.value.set(undefined);
      hostComponent.options.set([
        { type: 'option', value: 'good', label: 'Good', disabled: true },
        { type: 'option', value: 'average', label: 'Average' },
        { type: 'option', value: 'poor', label: 'Poor' }
      ]);
      await fixture.whenStable();

      await selectHarness.open();
      // Wait for pending focus timers.
      await new Promise(resolve => setTimeout(resolve));
      const list = (await selectHarness.getList())!;
      expect(await list.getItemByText('Average').then(item => item.isActive())).toBe(true);

      await userEvent.keyboard('{Enter}');
      expect(hostComponent.value()).toBe('average');
    });

    it('should activate the selected option when opened', async () => {
      await selectHarness.open();
      const list = (await selectHarness.getList())!;

      expect(await list.getItemByText('Average').then(item => item.isActive())).toBe(true);
      await vi.waitFor(() => expect(document.activeElement).toHaveTextContent('Average'));
    });

    it('should allow undefined options', async () => {
      hostComponent.options.set(undefined);
      await fixture.whenStable();
      await selectHarness.open();
      const list = await selectHarness.getList()!;
      expect(list).toBeTruthy();
      const items = await list?.getAllItems();
      expect(items).toEqual([]);
    });

    describe('with filter', () => {
      beforeEach(async () => {
        hostComponent.hasFilter.set(true);
        hostComponent.options.set([
          { type: 'option', value: 'a', label: 'a' },
          { type: 'option', value: 'b', label: 'b' },
          { type: 'option', value: 'c', label: 'c' },
          { type: 'option', value: 'ab', label: 'ab' }
        ]);
        hostComponent.value.set('a');
        await fixture.whenStable();
        selectHarness = await TestbedHarnessEnvironment.loader(fixture).getHarness(SiSelectHarness);
      });

      it('should navigate list with keys', async () => {
        expect(await selectHarness.getSelectedTexts()).toEqual(['a']);
        await selectHarness.open();
        await selectHarness
          .getList()
          .then(list => list!.sendKeys('b', TestKey.DOWN_ARROW, TestKey.ENTER));
        expect(await selectHarness.getSelectedTexts()).toEqual(['b']);
        expect(hostComponent.value()).toBe('b');
      });

      it('should select by click', async () => {
        expect(await selectHarness.getSelectedTexts()).toEqual(['a']);
        await selectHarness.open();
        await selectHarness.getList().then(list => list!.sendKeys('a'));
        await selectHarness
          .getList()
          .then(list => list!.getItem(1))
          .then(item => item.click());
        expect(await selectHarness.getSelectedTexts()).toEqual(['ab']);
        expect(hostComponent.value()).toBe('ab');
      });

      it('should focus first selected element', async () => {
        hostComponent.value.set('c');
        await fixture.whenStable();
        await selectHarness.open();
        const item = await selectHarness.getList().then(list => list!.getItemByText('c'));
        expect(await item.isActive()).toBe(true);
      });

      it('should apply current filter when options are applied', async () => {
        await selectHarness.open();
        await selectHarness.getList().then(list => list!.sendKeys('c'));
        hostComponent.options.update(opts => [
          ...opts!,
          { type: 'option', value: 'aaa', label: 'aaa' }
        ]);
        await fixture.whenStable();
        const items = await selectHarness.getList().then(list => list!.getAllItemTexts());
        expect(items).not.toContain('a');
        expect(items).not.toContain('b');
        expect(items).not.toContain('ab');
        expect(items).not.toContain('aaa');
        expect(items).toContain('c');
      });
    });
  });

  describe('direct usage with new interface and number value', () => {
    let hostComponent: TestHostNumberComponent;

    beforeEach(async () => {
      TestBed.configureTestingModule({
        imports: [SiSelectModule, TestHostNumberComponent]
      });

      const typedFixture = TestBed.createComponent(TestHostNumberComponent);
      fixture = typedFixture;
      hostComponent = typedFixture.componentInstance;
      hostComponent.value.set(0);
      loader = TestbedHarnessEnvironment.loader(fixture);
      await fixture.whenStable();
      selectHarness = await loader.getHarness(SiSelectHarness);
    });

    it('should display active selection', async () => {
      const [item] = await selectHarness.getSelectedItems();

      expect(await item.getIcon()).toBe('element-face-happy');
      expect(await item.getText()).toContain('Good');
    });

    it('should open dropdown on click', async () => {
      await selectHarness.open('click');
      expect(await selectHarness.getList()).not.toBeNull();
    });

    it('should open dropdown on enter', async () => {
      await selectHarness.open('enter');
      expect(await selectHarness.getList()).not.toBeNull();
    });

    it('should contain specified options', async () => {
      await selectHarness.open();
      const items = await selectHarness.getList().then(list => list!.getAllItems());

      expect(await items[0].getText()).toContain('Good');
      expect(await items[1].getText()).toContain('Average');
      expect(await items[2].getText()).toContain('Poor');
    });

    it('should select item and emit', async () => {
      await selectHarness.clickItemsByText('Poor');

      expect(await selectHarness.getSelectedTexts()).toEqual(['Poor']);
      expect(hostComponent.value()).toBe(2);
      // Ensure placeholder text is not visible when items are selected
      expect(await selectHarness.getPlaceholder()).toBeUndefined();
    });
  });

  describe('with custom input and option templates', () => {
    beforeEach(async () => {
      fixture = TestBed.createComponent(TestHostTemplateComponent);
      loader = TestbedHarnessEnvironment.loader(fixture);
      await fixture.whenStable();
      selectHarness = await loader.getHarness(SiSelectHarness);
    });

    it('uses the input template for the selected value', async () => {
      expect(await selectHarness.getSelectedTexts()).toEqual(['Average input']);
      expect(fixture.nativeElement.querySelector('.input-option')).toBeInTheDocument();
      expect(fixture.nativeElement.querySelector('.dropdown-option')).not.toBeInTheDocument();
    });

    it('uses the option template in the dropdown', async () => {
      await selectHarness.open();
      const list = await selectHarness.getList();

      expect(await list?.getAllItemTexts()).toEqual(['Good', 'Average', 'Poor']);
      expect(document.querySelectorAll('.dropdown-option')).toHaveLength(3);
    });

    it('uses the option template for the selected value when no input template is provided', async () => {
      fixture = TestBed.createComponent(TestHostOptionTemplateComponent);
      loader = TestbedHarnessEnvironment.loader(fixture);
      await fixture.whenStable();
      selectHarness = await loader.getHarness(SiSelectHarness);

      expect(await selectHarness.getSelectedTexts()).toEqual(['Average option']);
      expect(fixture.nativeElement.querySelector('.option-template')).toBeInTheDocument();
    });

    it('uses the input template for multiple selected values', async () => {
      fixture = TestBed.createComponent(TestHostMultiTemplateComponent);
      loader = TestbedHarnessEnvironment.loader(fixture);
      await fixture.whenStable();
      selectHarness = await loader.getHarness(SiSelectHarness);

      expect(await selectHarness.getSelectedTexts()).toEqual(['Good input', 'Average input']);
      expect(fixture.nativeElement.querySelectorAll('.input-option')).toHaveLength(2);
    });
  });

  describe('as form control', () => {
    let component: FormHostComponent;

    beforeEach(async () => {
      const typedFixture = TestBed.createComponent(FormHostComponent);
      fixture = typedFixture;
      loader = TestbedHarnessEnvironment.loader(fixture);
      selectHarness = await loader.getHarness(SiSelectHarness);
      component = typedFixture.componentInstance;
    });

    it('should set the initial value', async () => {
      expect(await selectHarness.getSelectedTexts()).toEqual(['Average']);
    });

    it('updates the value in the form', async () => {
      await selectHarness.clickItemsByText('Poor');
      expect(component.form.controls.input.value).toBe('average'); // form will update after blur

      await selectHarness.blur();
      expect(component.form.controls.input.value).toEqual('poor');
    });

    it('shall be able to update the selected value via formControl', async () => {
      component.form.controls.input.setValue('poor');

      expect(await selectHarness.getSelectedTexts()).toEqual(['Poor']);
    });

    it('clears the selection when the form control is reset', async () => {
      component.form.controls.input.reset();

      expect(await selectHarness.getSelectedTexts()).toEqual([]);
    });

    it('sets the disabled state', async () => {
      component.form.disable();
      expect(await selectHarness.getTabindex()).toBe('-1');
      expect(fixture.nativeElement.querySelector('si-select')).toHaveAttribute(
        'aria-disabled',
        'true'
      );
    });
  });

  describe('as form control with a null-valued option', () => {
    let component: NullValueFormHostComponent;

    beforeEach(async () => {
      const typedFixture = TestBed.createComponent(NullValueFormHostComponent);
      fixture = typedFixture;
      loader = TestbedHarnessEnvironment.loader(fixture);
      selectHarness = await loader.getHarness(SiSelectHarness);
      component = typedFixture.componentInstance;
    });

    it('selects a null-valued option from the list', async () => {
      await selectHarness.clickItemsByText('None');

      expect(await selectHarness.getSelectedTexts()).toEqual(['None']);
      expect(component.form.controls.input.value).toBeNull();
    });

    it('selects a null-valued option when written by the form control', async () => {
      component.form.controls.input.setValue(null);

      expect(await selectHarness.getSelectedTexts()).toEqual(['None']);
    });
  });

  describe('multi select usage', () => {
    let hostComponent: TestHostMultiComponent;

    beforeEach(async () => {
      TestBed.configureTestingModule({
        imports: [SiSelectModule, TestHostMultiComponent]
      });

      const typedFixture = TestBed.createComponent(TestHostMultiComponent);
      fixture = typedFixture;
      hostComponent = typedFixture.componentInstance;
      hostComponent.values.set(['average']);
      await fixture.whenStable();
      loader = TestbedHarnessEnvironment.loader(fixture);
      selectHarness = await loader.getHarness(SiSelectHarness);
    });

    it('should list all selected items', async () => {
      await selectHarness.clickItemsByText('Poor');
      await selectHarness.blur();

      expect(await selectHarness.getSelectedTexts()).toEqual(['Average', 'Poor']);
      expect(hostComponent.values()).toEqual(['average', 'poor']);
      // Ensure placeholder text is not visible when items are selected
      expect(await selectHarness.getPlaceholder()).toBeUndefined();
    });

    it('should keep single selected label visible in narrow container', async () => {
      fixture.debugElement.query(By.css('si-select')).nativeElement.style.width = '80px';
      await fixture.whenStable();

      const selectedOption = fixture.debugElement.query(By.css('si-select-option'));
      expect(selectedOption).toBeTruthy();
      expect(selectedOption.nativeElement).not.toHaveStyle({ visibility: 'hidden' });
      expect(await selectHarness.getSelectedTexts()).toEqual(['Average']);
    });

    it('should display placeholder text when no options are selected/provided', async () => {
      hostComponent.options.set(undefined);
      await fixture.whenStable();
      await selectHarness.open();
      const list = await selectHarness.getList()!;
      expect(list).toBeTruthy();
      const items = await list?.getAllItems();
      expect(items).toEqual([]);
      expect(await selectHarness.getPlaceholder()).toEqual('Select an option');
    });

    it('should show overflow item list', async () => {
      (fixture.debugElement.nativeElement as HTMLElement).style.width = '200px';
      const initialSelection = Object.assign([], hostComponent.values());
      await selectHarness.clickItemsByText(
        OPTIONS_LIST.filter(i => !initialSelection?.includes(i.value)).map(i => i.label ?? '')
      );
      await fixture.whenStable();

      await vi.waitFor(async () => expect(await selectHarness.getOverflowCount()).toBe(3));
    });

    it('should filter in grouped options', async () => {
      hostComponent.hasFilter.set(true);
      hostComponent.options.set([
        {
          type: 'group',
          key: 'x',
          label: 'x',
          options: [
            { type: 'option', value: 'a', label: 'A' },
            { type: 'option', value: 'b', label: 'B' },
            { type: 'option', value: 'c', label: 'C' },
            { type: 'option', value: 'y', label: 'Y' }
          ]
        },
        {
          type: 'group',
          key: 'xy',
          label: 'xy',
          options: [
            { type: 'option', value: 'd', label: 'D' },
            { type: 'option', value: 'ab', label: 'Ab' }
          ]
        }
      ]);
      hostComponent.values.set(['a', 'ab']);
      await fixture.whenStable();

      await selectHarness.open('click');
      await selectHarness.getList().then(list => list!.sendKeys('y'));
      expect(await selectHarness.getList().then(list => list!.getAllItemTexts())).toEqual([
        'Y',
        'D',
        'Ab'
      ]);
      await selectHarness.clickItemsByText('D');
      expect(await selectHarness.getSelectedTexts()).toEqual(['A', 'D', 'Ab']);
    });

    it('should allow undefined options', async () => {
      hostComponent.options.set(undefined);
      await fixture.whenStable();
      await selectHarness.open();
      const list = await selectHarness.getList()!;
      expect(list).toBeTruthy();
      const items = await list?.getAllItems();
      expect(items).toEqual([]);
    });

    it('should update user selected value on option changes', async () => {
      await selectHarness.open();
      await selectHarness.clickItemsByText('Good');
      expect(await selectHarness.getSelectedTexts()).toEqual(['Good', 'Average']);
      hostComponent.options.set([
        { type: 'option', value: 'GOOD', label: 'GOOD' },
        { type: 'option', value: 'aveRAGE', label: 'AveRAGE' },
        { type: 'option', value: 'poor', label: 'poor' }
      ]);
      await fixture.whenStable();

      expect(await selectHarness.getSelectedTexts()).toEqual(['GOOD', 'AveRAGE']);
      // Options were changed after the selection, so si-select does not emit any changes.
      // It should only emit if the user changes something.
      expect(hostComponent.values()).toEqual(['good', 'average']);
    });
  });

  describe('with custom actions', () => {
    let component: TestHostCustomActionComponent;

    beforeEach(async () => {
      const typedFixture = TestBed.createComponent(TestHostCustomActionComponent);
      fixture = typedFixture;
      loader = TestbedHarnessEnvironment.loader(fixture);
      selectHarness = await loader.getHarness(SiSelectHarness);
      component = typedFixture.componentInstance;
    });

    it('should close drop down on custom action click', async () => {
      vi.spyOn(component, 'actionClick');

      await selectHarness.clickActionByText({ text: 'close' });
      expect(await selectHarness.getList()).toBeNull();
      expect(component.actionClick).toHaveBeenCalled();
    });

    it("shouldn't close drop down on custom action click", async () => {
      vi.spyOn(component, 'actionClick');
      await selectHarness.clickActionByText({ text: 'nothing' });
      expect(await selectHarness.getList()).toBeTruthy();
      expect(component.actionClick).toHaveBeenCalled();
    });

    it('should keep the dropdown open on Tab', async () => {
      await selectHarness.open();
      await selectHarness.getList().then(list => list!.sendKeys(TestKey.TAB));

      expect(await selectHarness.getList()).toBeTruthy();
    });
  });
});
