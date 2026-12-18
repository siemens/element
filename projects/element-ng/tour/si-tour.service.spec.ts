/**
 * Copyright (c) Siemens 2016 - 2026
 * SPDX-License-Identifier: MIT
 */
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

  it('should ignore arrow keys while a step is loading', async () => {
    const pressArrowRight = (): boolean =>
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight' }));
    component.tourService.addSteps([
      { title: 'Step 1' },
      { title: 'Step 2', beforeShowPromise: async () => new Promise(r => setTimeout(r, 100)) },
      { title: 'Step 3' }
    ]);
    component.tourService.start();
    await fixture.whenStable();

    const title = (): Element | null => document.querySelector('#__si-tour-step-title');
    await vi.waitFor(() => expect(title()).toHaveTextContent('Step 1'));

    pressArrowRight();
    await new Promise(r => setTimeout(r));
    pressArrowRight();
    await vi.waitFor(() => expect(title()).toHaveTextContent('Step 2'));
    await fixture.whenStable();

    document.querySelector<HTMLButtonElement>('si-tour button.btn-primary')?.click();
    await vi.waitFor(() => expect(title()).toHaveTextContent('Step 3'));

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
