/**
 * Copyright (c) Siemens 2016 - 2026
 * SPDX-License-Identifier: MIT
 */
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SiPaginationComponent as TestComponent } from '.';

describe('SiPaginationComponent', () => {
  let component: TestComponent;
  let fixture: ComponentFixture<TestComponent>;
  let element: HTMLElement;

  const getItems = (): NodeListOf<HTMLElement> =>
    element.querySelectorAll('li:not(:is(:first-child, :last-child)) .page-item:not(.separator)');
  const getNavButtons = (): NodeListOf<HTMLButtonElement> =>
    element.querySelectorAll('li:is(:first-child, :last-child) .page-item');
  const getSeparators = (): NodeListOf<HTMLElement> => element.querySelectorAll('.separator');
  const getCurrentItem = (): HTMLElement =>
    element.querySelector('.page-item.active') as HTMLElement;

  beforeEach(() => {
    fixture = TestBed.createComponent(TestComponent);
    component = fixture.componentInstance;
    element = fixture.nativeElement;
    fixture.componentRef.setInput('forwardButtonText', 'forward');
    fixture.componentRef.setInput('backButtonText', 'back');
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('show all items when <= 7 pages', () => {
    fixture.componentRef.setInput('totalPages', 7);
    fixture.componentRef.setInput('currentPage', 3);

    fixture.detectChanges();

    expect(getItems()).toHaveLength(7);
    expect(getSeparators()).toHaveLength(0);
  });

  it('show separator on end', () => {
    fixture.componentRef.setInput('totalPages', 20);
    fixture.componentRef.setInput('currentPage', 4);

    fixture.detectChanges();

    expect(getItems()).toHaveLength(6);
    expect(getSeparators()).toHaveLength(1);
    expect(getCurrentItem()).toHaveTextContent('4');
  });

  it('show separator on end (many)', () => {
    fixture.componentRef.setInput('totalPages', 20);
    fixture.componentRef.setInput('currentPage', 17);

    fixture.detectChanges();

    expect(getItems()).toHaveLength(6);
    expect(getSeparators()).toHaveLength(1);
    expect(getCurrentItem()).toHaveTextContent('17');
  });

  it('show separator on both sides', () => {
    fixture.componentRef.setInput('totalPages', 20);
    fixture.componentRef.setInput('currentPage', 9);

    fixture.detectChanges();

    expect(getItems()).toHaveLength(5);
    expect(getSeparators()).toHaveLength(2);
    expect(getCurrentItem()).toHaveTextContent('9');
  });

  it('should enable/disable buttons', () => {
    fixture.componentRef.setInput('totalPages', 3);
    fixture.componentRef.setInput('currentPage', 1);

    fixture.detectChanges();

    let buttons = getNavButtons();

    expect(buttons.item(0)).toBeDisabled();
    expect(buttons.item(1)).toBeEnabled();
    expect(getCurrentItem()).toHaveTextContent('1');

    (buttons.item(1) as HTMLElement).click();
    fixture.detectChanges();

    buttons = getNavButtons();
    expect(buttons.item(0)).toBeEnabled();
    expect(buttons.item(1)).toBeEnabled();
    expect(getCurrentItem()).toHaveTextContent('2');

    (buttons.item(1) as HTMLElement).click();
    fixture.detectChanges();

    buttons = getNavButtons();
    expect(buttons.item(0)).toBeEnabled();
    expect(buttons.item(1)).toBeDisabled();
    expect(getCurrentItem()).toHaveTextContent('3');
  });

  it('should keep navigation within range when currentPage exceeds totalPages', () => {
    fixture.componentRef.setInput('totalPages', 3);
    fixture.componentRef.setInput('currentPage', 10);
    fixture.detectChanges();

    const buttons = getNavButtons();
    expect(buttons.item(1)).toBeDisabled();

    buttons.item(0).click();
    fixture.detectChanges();

    expect(component.currentPage()).toBe(3);
    expect(getCurrentItem()).toHaveTextContent('3');
  });

  it('should disable navigation when totalPages and currentPage are zero', async () => {
    fixture.componentRef.setInput('totalPages', 0);
    fixture.componentRef.setInput('currentPage', 0);
    await fixture.whenStable();

    const buttons = getNavButtons();
    expect(buttons.item(0)).toBeDisabled();
    expect(buttons.item(1)).toBeDisabled();
  });

  it('should disable navigation when totalRowCount is zero and currentPage is one', async () => {
    fixture.componentRef.setInput('totalRowCount', 0);
    fixture.componentRef.setInput('currentPage', 1);
    await fixture.whenStable();

    const buttons = getNavButtons();
    expect(buttons.item(0)).toBeDisabled();
    expect(buttons.item(1)).toBeDisabled();
  });

  it('should calculate total pages from pageSize and totalRowCount', () => {
    fixture.componentRef.setInput('pageSize', 10);
    fixture.componentRef.setInput('totalRowCount', 45);
    fixture.componentRef.setInput('currentPage', 1);

    fixture.detectChanges();

    expect(getItems()).toHaveLength(5);
    expect(getSeparators()).toHaveLength(0);
  });

  it('should treat a page size of zero as one item per page', () => {
    fixture.componentRef.setInput('pageSize', 0);
    fixture.componentRef.setInput('totalRowCount', 3);
    fixture.componentRef.setInput('currentPage', 1);

    fixture.detectChanges();

    expect(getItems()).toHaveLength(3);
    expect(getSeparators()).toHaveLength(0);
    expect(getCurrentItem()).toHaveTextContent('1');
  });
});
