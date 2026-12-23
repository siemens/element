/**
 * Copyright (c) Siemens 2016 - 2026
 * SPDX-License-Identifier: MIT
 */
import { Overlay } from '@angular/cdk/overlay';
import { Component, inject } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SiTourService } from './si-tour.service';

@Component({
  template: `<div class="h-10">Test</div>`
})
class TestHostComponent {
  readonly tourService = inject(SiTourService);
}

describe('SiTourService', () => {
  let component: TestHostComponent;
  let fixture: ComponentFixture<TestHostComponent>;

  beforeEach(() => {
    fixture = TestBed.createComponent(TestHostComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should show/hide modal', async () => {
    fixture.detectChanges();
    component.tourService.addSteps([
      {
        attachTo: {
          element: '.h-10'
        },
        id: 'test1',
        title: 'Div element',
        text: 'Information about div element'
      },
      {
        id: 'test2',
        title: 'No element',
        text: 'Modal should be in centre'
      }
    ]);
    component.tourService.start();
    await fixture.whenStable();
    fixture.detectChanges();

    const tour = document.querySelector('si-tour');
    expect(tour).not.toBeNull();
    expect(tour?.querySelector('img')).toBeNull();

    const title = tour?.querySelector<HTMLDivElement>('div.si-h4');
    expect(title).toHaveTextContent('Div element');
    const next = tour?.querySelector<HTMLButtonElement>('button.btn-primary');
    expect(next).toHaveTextContent('Next');
    const skip = tour?.querySelector<HTMLButtonElement>('button.btn-tertiary');
    expect(skip).toHaveTextContent('Skip tour');

    component.tourService.complete();
  });

  it('should attach to the anchor again after it was hidden', async () => {
    const anchor = document.querySelector<HTMLElement>('.h-10')!;
    component.tourService.addSteps([{ title: 'Anchored', attachTo: { element: anchor } }]);
    component.tourService.start();
    const arrow = (): Element | null => document.querySelector('si-tour .popover-arrow');
    const dialogTop = (): number =>
      document.querySelector('si-tour .tour-content')!.getBoundingClientRect().top;
    await vi.waitFor(() => expect(arrow()).not.toBeNull());
    const attachedTop = dialogTop();

    anchor.style.display = 'none';
    await vi.waitFor(() => expect(arrow()).toBeNull());
    expect(dialogTop()).not.toBeCloseTo(attachedTop, 0);

    anchor.style.display = '';
    await vi.waitFor(() => expect(arrow()).not.toBeNull());
    expect(dialogTop()).toBeCloseTo(attachedTop, 0);

    component.tourService.complete();
  });

  it('should only update the position when the anchor is resized', async () => {
    const anchor = document.querySelector<HTMLElement>('.h-10')!;
    component.tourService.addSteps([{ title: 'Anchored', attachTo: { element: anchor } }]);
    component.tourService.start();
    const dialogTop = (): number =>
      document.querySelector('si-tour .tour-content')!.getBoundingClientRect().top;
    await vi.waitFor(() => expect(document.querySelector('si-tour .popover-arrow')).not.toBeNull());
    const initialTop = dialogTop();
    const createPositionStrategy = vi.spyOn(TestBed.inject(Overlay), 'position');

    anchor.style.setProperty('height', '100px', 'important');
    await vi.waitFor(() => expect(dialogTop()).toBeGreaterThan(initialTop + 10));
    expect(createPositionStrategy).not.toHaveBeenCalled();

    component.tourService.complete();
  });

  it.each([
    { imgObjectFit: undefined, imgClass: undefined },
    { imgObjectFit: 'cover', imgClass: 'background-0' }
  ] as const)(
    'should display a step image with object fit $imgObjectFit and class $imgClass',
    async ({ imgObjectFit, imgClass }) => {
      const imgSrc =
        'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
      component.tourService.addSteps([
        {
          title: 'Image step',
          text: 'Step with an image',
          imgSrc,
          imgAlt: 'Tour illustration',
          imgObjectFit,
          imgClass
        },
        {
          title: 'Text step',
          text: 'Step without an image'
        }
      ]);
      component.tourService.start();
      await fixture.whenStable();
      fixture.detectChanges();

      const tour = document.querySelector('si-tour');
      const image = tour?.querySelector('img');
      expect(image).toHaveAttribute('src', imgSrc);
      expect(image).toHaveAttribute('alt', 'Tour illustration');
      expect(image?.style.objectFit).toBe(imgObjectFit ?? 'scale-down');
      expect(image?.classList.contains('background-0')).toBe(imgClass === 'background-0');

      tour?.querySelector<HTMLButtonElement>('button.btn-primary')?.click();
      await fixture.whenStable();

      expect(tour?.querySelector('#__si-tour-step-title')).toHaveTextContent('Text step');
      expect(tour?.querySelector('img')).toBeNull();

      component.tourService.complete();
    }
  );
});
