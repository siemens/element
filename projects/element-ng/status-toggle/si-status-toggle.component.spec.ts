/**
 * Copyright (c) Siemens 2016 - 2026
 * SPDX-License-Identifier: MIT
 */
import { Component, viewChild } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';

import { SiStatusToggleComponent } from './si-status-toggle.component';
import { StatusToggleItem } from './status-toggle.model';

@Component({
  imports: [SiStatusToggleComponent],
  template: `<si-status-toggle #toggle [items]="items" [disabled]="disabled" [(value)]="value" />`
})
class HostComponent {
  disabled = false;
  value = 'A';
  items: StatusToggleItem[] = [
    { text: 'Val #1', value: 'A', icon: 'element-not-checked' },
    { text: 'Val #2', value: 'B', icon: 'element-issue' },
    { text: 'Val #3', value: 'D', icon: 'element-checked', disabled: true }
  ];
  readonly toggle = viewChild.required<SiStatusToggleComponent>('toggle');
}

@Component({
  imports: [SiStatusToggleComponent, ReactiveFormsModule],
  template: `<si-status-toggle #toggle [items]="items" [formControl]="formControl" />`
})
class FormHostComponent {
  readonly formControl = new FormControl('A');

  items: StatusToggleItem[] = [
    { text: 'Val #1', value: 'A', icon: 'element-not-checked' },
    { text: 'Val #2', value: 'B', icon: 'element-issue' },
    { text: 'Val #3', value: 'D', icon: 'element-checked', disabled: true }
  ];

  readonly toggle = viewChild.required<SiStatusToggleComponent>('toggle');
}

describe('SiStatusToggleComponent', () => {
  let element: HTMLElement;

  const touchClick = (fixture: ComponentFixture<any>, el: HTMLElement, touch: boolean): void => {
    const rect = el.getBoundingClientRect();
    const clientX = Math.floor(rect.x + rect.width / 2);
    const clientY = Math.floor(rect.y + rect.height / 2);

    if (touch) {
      const makeTouches = (): Touch[] => [
        new Touch({ clientX, clientY, identifier: 0, target: el })
      ];

      el.dispatchEvent(
        new TouchEvent('touchstart', {
          bubbles: true,
          touches: makeTouches(),
          changedTouches: makeTouches()
        })
      );
      fixture.detectChanges();
      el.dispatchEvent(
        new TouchEvent('touchmove', {
          bubbles: true,
          cancelable: true,
          changedTouches: makeTouches()
        })
      );
      fixture.detectChanges();
      el.dispatchEvent(
        new TouchEvent('touchend', {
          bubbles: true,
          cancelable: true,
          changedTouches: makeTouches()
        })
      );
      fixture.detectChanges();
    } else {
      el.dispatchEvent(
        new MouseEvent('mousedown', {
          bubbles: true,
          clientX,
          clientY,
          relatedTarget: el,
          buttons: 1
        })
      );
      fixture.detectChanges();
      el.dispatchEvent(
        new MouseEvent('mousemove', {
          bubbles: true,
          cancelable: true,
          clientX,
          clientY,
          relatedTarget: el,
          buttons: 1
        })
      );
      fixture.detectChanges();
      el.dispatchEvent(
        new MouseEvent('mouseup', {
          bubbles: true,
          cancelable: true,
          clientX,
          clientY,
          relatedTarget: el,
          buttons: 1
        })
      );
      fixture.detectChanges();
    }
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HostComponent, FormHostComponent]
    });
  });

  describe('direct usage', () => {
    let component: HostComponent;
    let fixture: ComponentFixture<HostComponent>;

    beforeEach(() => {
      fixture = TestBed.createComponent(HostComponent);
      component = fixture.componentInstance;
      element = fixture.nativeElement;
      component.value = 'A';
    });

    it('should create', () => {
      expect(component).toBeTruthy();
    });

    it('should be able to disable all buttons', () => {
      component.disabled = true;
      fixture.detectChanges();

      const container = element.querySelector<HTMLElement>('.status-toggle-container')!;
      expect(container).toHaveClass('disabled');
    });

    it('should be able to disable a single button (3th)', () => {
      fixture.detectChanges();
      const items = element.querySelectorAll('.status-toggle-item');
      expect(items[2]).toHaveClass('disabled');
    });

    if ('TouchEvent' in window) {
      it('should emit clicked button value with touch', () => {
        fixture.detectChanges();

        vi.spyOn(component.toggle().itemClick, 'emit');

        touchClick(fixture, element.querySelectorAll<HTMLElement>('.status-toggle-item')[1], true);
        expect(component.toggle().value()).toEqual('B');
        expect(component.toggle().itemClick.emit).toHaveBeenCalledWith('B');
      });
    }

    it('should emit clicked button value with mouse', () => {
      fixture.detectChanges();

      vi.spyOn(component.toggle().itemClick, 'emit');

      touchClick(fixture, element.querySelectorAll<HTMLElement>('.status-toggle-item')[1], false);
      expect(component.toggle().value()).toEqual('B');
      expect(component.toggle().itemClick.emit).toHaveBeenCalledWith('B');
    });

    it('should select an item via its native radio input', () => {
      fixture.detectChanges();
      vi.spyOn(component.toggle().itemClick, 'emit');

      const radios = element.querySelectorAll<HTMLInputElement>('input[type="radio"]');
      expect(radios).toHaveLength(3);
      expect(radios[0].checked).toBe(true);
      expect(radios[2].disabled).toBe(true);

      radios[1].click();
      fixture.detectChanges();
      expect(component.toggle().value()).toBe('B');
      expect(radios[1].checked).toBe(true);
      expect(component.toggle().itemClick.emit).toHaveBeenCalledExactlyOnceWith('B');
    });

    it('should leave pointer selection to the drag handling', () => {
      fixture.detectChanges();

      element.querySelectorAll<HTMLElement>('.status-toggle-item .text-truncate')[1].click();
      fixture.detectChanges();

      expect(component.toggle().value()).toBe('A');
    });
  });

  describe('as form control', () => {
    let fixture: ComponentFixture<FormHostComponent>;
    let component: FormHostComponent;

    beforeEach(() => {
      fixture = TestBed.createComponent(FormHostComponent);
      component = fixture.componentInstance;
      element = fixture.nativeElement;
    });

    it('should set the initial value', () => {
      fixture.detectChanges();
      expect(component.toggle().value()).toBe('A');
    });

    it('updates the value in the form', () => {
      fixture.detectChanges();

      touchClick(fixture, element.querySelectorAll<HTMLElement>('.status-toggle-item')[1], false);

      expect(component.formControl.value).toBe('B');
    });

    it('marks the control as touched when selecting via the radio input', () => {
      fixture.detectChanges();

      element.querySelectorAll<HTMLInputElement>('input[type="radio"]')[1].click();

      expect(component.formControl.value).toBe('B');
      expect(component.formControl.touched).toBe(true);
    });

    it('sets the disabled state', () => {
      component.formControl.disable();
      fixture.detectChanges();

      const container = element.querySelector<HTMLElement>('.status-toggle-container')!;
      expect(container).toHaveClass('disabled');
    });

    it('should not block touch scrolling when the control is disabled', () => {
      component.formControl.disable();
      fixture.detectChanges();

      const touches = { touches: [{ clientX: 0 }], changedTouches: [{ clientX: 0 }] };
      const item = element.querySelector<HTMLElement>('.status-toggle-item')!;
      item.dispatchEvent(
        Object.assign(new Event('touchstart', { bubbles: true, cancelable: true }), touches)
      );
      const touchMove = Object.assign(
        new Event('touchmove', { bubbles: true, cancelable: true }),
        touches
      );
      document.dispatchEvent(touchMove);

      expect(touchMove.defaultPrevented).toBe(false);
    });
  });
});
