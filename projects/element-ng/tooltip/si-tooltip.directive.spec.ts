/**
 * Copyright (c) Siemens 2016 - 2026
 * SPDX-License-Identifier: MIT
 */
import { Overlay } from '@angular/cdk/overlay';
import { CdkScrollable } from '@angular/cdk/scrolling';
import {
  Component,
  ElementRef,
  inject,
  Injector,
  runInInjectionContext,
  signal,
  viewChild
} from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { defaultConnectedOverlayScrollStrategy } from '@siemens/element-ng/common';
import { page, userEvent } from 'vitest/browser';

import { SiTooltipModule } from './si-tooltip.module';
import { SiTooltipService } from './si-tooltip.service';

describe('SiTooltipDirective', () => {
  // NOTE: Do NOT use `userEvent.hover()` to trigger hover behavior here. In browser
  // mode it moves the real OS cursor and parks it over the element. Because the
  // cursor position persists across tests, a button rendered at the same
  // coordinates in a later test receives a spurious real `mouseenter`, which starts
  // the hover tooltip timer and makes the focus-based tests flaky. Dispatch a
  // synthetic `new MouseEvent('mouseenter')` instead (the `:hover` state is mocked
  // via `button.matches`, so real hover is not needed).
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setTimerTickMode('nextTimerAsync');
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  describe('with text', () => {
    let fixture: ComponentFixture<TestHostComponent>;
    let component: TestHostComponent;
    let button: HTMLButtonElement;

    @Component({
      imports: [SiTooltipModule],
      template: `<fieldset [disabled]="fieldsetDisabled()">
        <button type="button" [siTooltip]="tooltipText()" [isDisabled]="isDisabled()">
          <span>Test</span>
        </button>
      </fieldset>`
    })
    class TestHostComponent {
      readonly isDisabled = signal(false);
      readonly fieldsetDisabled = signal(false);
      readonly tooltipText = signal('test tooltip');
    }

    const openHover = async (): Promise<void> => {
      button.dispatchEvent(new MouseEvent('mouseenter'));
      await vi.advanceTimersByTimeAsync(500);
      await fixture.whenStable();
      await expect.element(page.getByRole('tooltip', { name: 'test tooltip' })).toBeInTheDocument();
    };

    beforeEach(() => {
      fixture = TestBed.createComponent(TestHostComponent);
      component = fixture.componentInstance;
      button = fixture.nativeElement.querySelector('button') as HTMLButtonElement;
      button.style.pointerEvents = 'none';
      const matches = button.matches.bind(button);
      vi.spyOn(button, 'matches').mockImplementation(
        selector => selector === ':focus-visible' || matches(selector)
      );
      fixture.detectChanges();
    });

    it('should open on focus', async () => {
      button.dispatchEvent(new FocusEvent('focus'));
      await vi.advanceTimersByTimeAsync(0);
      await fixture.whenStable();

      await expect.element(page.getByRole('tooltip', { name: 'test tooltip' })).toBeInTheDocument();

      button.dispatchEvent(new FocusEvent('focusout'));
      await vi.advanceTimersByTimeAsync(500);
      await fixture.whenStable();

      await expect.element(page.getByRole('tooltip')).not.toBeInTheDocument();
    });

    it('should hide a hover-visible tooltip on global Escape', async () => {
      await openHover();

      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
      await fixture.whenStable();

      await expect.element(page.getByRole('tooltip')).not.toBeInTheDocument();
    });

    it('should keep the tooltip visible on other global key presses', async () => {
      button.dispatchEvent(new FocusEvent('focus'));
      await fixture.whenStable();

      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
      await fixture.whenStable();

      await expect.element(page.getByRole('tooltip', { name: 'test tooltip' })).toBeInTheDocument();
    });

    it('should not close the tooltip on the Escape press that opened it', async () => {
      button.addEventListener('keydown', () => button.dispatchEvent(new FocusEvent('focus')), {
        once: true
      });

      button.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      await fixture.whenStable();

      await expect.element(page.getByRole('tooltip', { name: 'test tooltip' })).toBeInTheDocument();

      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
      await fixture.whenStable();

      await expect.element(page.getByRole('tooltip')).not.toBeInTheDocument();
    });

    it.each(['focusout', 'destroy'])(
      'should listen only while visible and remove the global key listener on %s',
      async close => {
        using addListener = vi.spyOn(document, 'addEventListener');
        using removeListener = vi.spyOn(document, 'removeEventListener');
        await fixture.whenStable();
        expect(addListener.mock.calls.filter(([type]) => type === 'keydown')).toHaveLength(0);

        button.dispatchEvent(new FocusEvent('focus'));
        await fixture.whenStable();
        const keydownListeners = addListener.mock.calls.filter(([type]) => type === 'keydown');
        expect(keydownListeners).toHaveLength(1);

        if (close === 'destroy') {
          fixture.destroy();
        } else {
          button.dispatchEvent(new FocusEvent('focusout'));
          await fixture.whenStable();
        }

        expect(removeListener).toHaveBeenCalledWith('keydown', keydownListeners[0][1], undefined);
      }
    );

    it('should not show tooltip when disabled', async () => {
      component.isDisabled.set(true);
      await fixture.whenStable();

      button.dispatchEvent(new FocusEvent('focus'));
      await fixture.whenStable();
      await expect.element(page.getByRole('tooltip')).not.toBeInTheDocument();
    });

    it('should hide a visible tooltip when disabled', async () => {
      button.dispatchEvent(new FocusEvent('focus'));
      await vi.advanceTimersByTimeAsync(0);
      await fixture.whenStable();
      await expect.element(page.getByRole('tooltip', { name: 'test tooltip' })).toBeInTheDocument();

      component.isDisabled.set(true);
      await fixture.whenStable();

      await expect.element(page.getByRole('tooltip')).not.toBeInTheDocument();
    });

    it('should cancel pending tooltip when disabled while waiting', async () => {
      button.dispatchEvent(new MouseEvent('mouseenter'));
      await vi.advanceTimersByTimeAsync(0);
      await fixture.whenStable();
      await expect.element(page.getByRole('tooltip')).not.toBeInTheDocument();

      component.isDisabled.set(true);
      await fixture.whenStable();

      await vi.advanceTimersByTimeAsync(500);
      await fixture.whenStable();
      await expect.element(page.getByRole('tooltip')).not.toBeInTheDocument();
    });

    it('should show tooltip on mouse over', async () => {
      button.dispatchEvent(new MouseEvent('mouseenter'));
      await expect.element(page.getByRole('tooltip')).not.toBeInTheDocument();

      await vi.advanceTimersByTimeAsync(500);
      await fixture.whenStable();
      await expect.element(page.getByRole('tooltip', { name: 'test tooltip' })).toBeInTheDocument();

      document.body.dispatchEvent(new MouseEvent('mouseover', { bubbles: true }));
      await fixture.whenStable();
      await expect.element(page.getByRole('tooltip')).not.toBeInTheDocument();
    });

    it('should hide a hover-visible tooltip on focusout', async () => {
      await openHover();

      button.dispatchEvent(new Event('focusout'));

      await expect.element(page.getByRole('tooltip')).not.toBeInTheDocument();
    });

    it('should hide the tooltip on touchstart', async () => {
      await openHover();

      button.dispatchEvent(new Event('touchstart'));

      await expect.element(page.getByRole('tooltip')).not.toBeInTheDocument();
    });

    it('should update tooltip content while open', async () => {
      button.dispatchEvent(new FocusEvent('focus'));
      await vi.advanceTimersByTimeAsync(0);
      await fixture.whenStable();
      await expect.element(page.getByRole('tooltip')).toHaveTextContent('test tooltip');

      component.tooltipText.set('updated tooltip');
      await fixture.whenStable();

      await expect.element(page.getByRole('tooltip')).toHaveTextContent('updated tooltip');
    });

    it('should reposition the overlay when content changes while open', async () => {
      using createSpy = vi.spyOn(Overlay.prototype, 'create');

      button.dispatchEvent(new FocusEvent('focus'));
      await vi.advanceTimersByTimeAsync(0);
      await fixture.whenStable();

      const overlayRef = createSpy.mock.results.at(-1)!.value as ReturnType<Overlay['create']>;
      const repositionSpy = vi.spyOn(overlayRef, 'updatePosition');

      component.tooltipText.set('a much longer tooltip text that changes the width');
      await fixture.whenStable();

      expect(repositionSpy).toHaveBeenCalled();
    });

    it('should close open hover tooltip on outside mouseover or document leave and stay open on child mouseover', async () => {
      await openHover();

      button.querySelector('span')!.dispatchEvent(new MouseEvent('mouseover', { bubbles: true }));
      await fixture.whenStable();
      await expect.element(page.getByRole('tooltip')).toBeInTheDocument();

      const outside = fixture.nativeElement as HTMLElement;
      outside.addEventListener('mouseover', e => e.stopPropagation(), { once: true });
      outside.dispatchEvent(new MouseEvent('mouseover', { bubbles: true }));
      await fixture.whenStable();
      await expect.element(page.getByRole('tooltip')).not.toBeInTheDocument();

      await openHover();
      document.dispatchEvent(new MouseEvent('mouseleave'));
      await fixture.whenStable();
      await expect.element(page.getByRole('tooltip')).not.toBeInTheDocument();
    });

    it('should keep a focus tooltip open on outside mouseover when both focused and hovered', async () => {
      button.dispatchEvent(new FocusEvent('focus'));
      await openHover();

      document.body.dispatchEvent(new MouseEvent('mouseover', { bubbles: true }));
      await fixture.whenStable();
      await expect.element(page.getByRole('tooltip')).toBeInTheDocument();
    });

    it.each([
      ['focusout', () => button.dispatchEvent(new Event('focusout'))],
      ['touchstart', () => button.dispatchEvent(new Event('touchstart'))],
      ['disconnect', () => button.remove()],
      [
        'outside mouseover',
        () => document.body.dispatchEvent(new MouseEvent('mouseover', { bubbles: true }))
      ],
      ['document mouseleave', () => document.dispatchEvent(new MouseEvent('mouseleave'))]
    ])('should cancel pending hover tooltip on %s', async (_, cancel) => {
      vi.setTimerTickMode('manual');
      button.dispatchEvent(new MouseEvent('mouseenter'));
      vi.advanceTimersByTime(250);
      cancel();
      vi.advanceTimersByTime(500);
      await fixture.whenStable();
      await expect.element(page.getByRole('tooltip')).not.toBeInTheDocument();
    });

    it('should not show a pending tooltip while the document is hidden', async () => {
      using hidden = vi.spyOn(document, 'hidden', 'get');
      hidden.mockReturnValue(true);
      vi.setTimerTickMode('manual');
      button.dispatchEvent(new MouseEvent('mouseenter'));
      vi.advanceTimersByTime(500);
      await fixture.whenStable();
      await expect.element(page.getByRole('tooltip')).not.toBeInTheDocument();
    });

    it.each(['visibilitychange', 'blur'] as const)(
      'should dismiss open tooltips on %s',
      async trigger => {
        await openHover();

        if (trigger === 'visibilitychange') {
          using hidden = vi.spyOn(document, 'hidden', 'get');
          hidden.mockReturnValue(true);
          document.dispatchEvent(new Event('visibilitychange'));
        } else {
          window.dispatchEvent(new Event('blur'));
        }

        await fixture.whenStable();
        await expect.element(page.getByRole('tooltip')).not.toBeInTheDocument();
      }
    );

    it('should not show pending hover tooltip if host becomes disabled via fieldset during delay', async () => {
      button.dispatchEvent(new MouseEvent('mouseenter'));
      await vi.advanceTimersByTimeAsync(250);
      component.fieldsetDisabled.set(true);
      await fixture.whenStable();
      await vi.advanceTimersByTimeAsync(300);
      await fixture.whenStable();
      await expect.element(page.getByRole('tooltip')).not.toBeInTheDocument();
    });
  });

  describe('with template', () => {
    let fixture: ComponentFixture<TestHostComponent>;
    let button: HTMLButtonElement;

    @Component({
      imports: [SiTooltipModule],
      template: `<button type="button" [siTooltip]="template" [tooltipContext]="tooltipContext()">
          Test
        </button>
        <ng-template #template let-tooltip="tooltip">Template content {{ tooltip }}</ng-template>`
    })
    class TestHostComponent {
      readonly tooltipContext = signal<Record<string, unknown>>({});
    }

    beforeEach(() => {
      fixture = TestBed.createComponent(TestHostComponent);
      button = fixture.nativeElement.querySelector('button') as HTMLButtonElement;
      button.style.pointerEvents = 'none';
      vi.spyOn(button, 'matches').mockImplementation(selector => selector === ':focus-visible');
      fixture.detectChanges();
    });

    it('should render the template', async () => {
      button.dispatchEvent(new FocusEvent('focus'));
      await vi.advanceTimersByTimeAsync(500);
      await fixture.whenStable();
      await expect.element(page.getByRole('tooltip')).toHaveTextContent('Template content');
      button.dispatchEvent(new FocusEvent('focusout'));
      await vi.advanceTimersByTimeAsync(500);
      await fixture.whenStable();
      await expect.element(page.getByRole('tooltip')).not.toBeInTheDocument();
    });

    it('should render the template with context', async () => {
      fixture.componentInstance.tooltipContext.set({ tooltip: 'test' });
      await fixture.whenStable();
      button.dispatchEvent(new FocusEvent('focus'));
      await vi.advanceTimersByTimeAsync(0);
      await fixture.whenStable();
      await expect.element(page.getByRole('tooltip')).toHaveTextContent('Template content test');
      button.dispatchEvent(new FocusEvent('focusout'));
      await vi.advanceTimersByTimeAsync(500);
      await fixture.whenStable();
      await expect.element(page.getByRole('tooltip')).not.toBeInTheDocument();
    });
  });

  describe('with ElementRef', () => {
    let fixture: ComponentFixture<TestHostComponent>;
    let component: TestHostComponent;
    let button: HTMLButtonElement;

    @Component({
      template: `<button #anchor type="button">Test</button>
        <div #content>{{ contentText() }}</div>`,
      providers: [SiTooltipService]
    })
    class TestHostComponent {
      readonly contentText = signal('node tooltip');
      readonly anchor = viewChild.required<ElementRef<HTMLButtonElement>>('anchor');
      readonly content = viewChild.required<ElementRef<HTMLDivElement>>('content');
      private readonly tooltipService = inject(SiTooltipService);
      private readonly injector = inject(Injector);

      createTooltip(): void {
        runInInjectionContext(this.injector, () =>
          this.tooltipService.createTooltip({
            element: this.anchor(),
            placement: () => 'auto',
            tooltip: this.content,
            tooltipContext: () => undefined
          })
        );
      }
    }

    beforeEach(() => {
      fixture = TestBed.createComponent(TestHostComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
      button = component.anchor().nativeElement;
      button.style.pointerEvents = 'none';
      vi.spyOn(button, 'matches').mockImplementation(selector => selector === ':focus-visible');
      component.createTooltip();
    });

    it('should read the referenced node text content when shown and re-read after updates', async () => {
      // show tooltip
      button.dispatchEvent(new FocusEvent('focus'));
      await vi.advanceTimersByTimeAsync(0);
      await fixture.whenStable();

      // confirm correct content
      await expect.element(page.getByRole('tooltip', { name: 'node tooltip' })).toBeInTheDocument();

      // hide tooltip
      button.dispatchEvent(new FocusEvent('focusout'));
      await vi.advanceTimersByTimeAsync(500);
      await fixture.whenStable();
      await expect.element(page.getByRole('tooltip')).not.toBeInTheDocument();

      // update dom node text
      component.contentText.set('updated node tooltip');
      await fixture.whenStable();

      // show tooltip again
      button.dispatchEvent(new FocusEvent('focus'));
      await vi.advanceTimersByTimeAsync(0);
      await fixture.whenStable();

      // confirm updated content
      await expect
        .element(page.getByRole('tooltip', { name: 'updated node tooltip' }))
        .toBeInTheDocument();
    });

    it('should reposition on scroll by default', async () => {
      const overlay = TestBed.inject(Overlay);
      const reposition = vi.spyOn(overlay.scrollStrategies, 'reposition');

      button.dispatchEvent(new FocusEvent('focus'));
      await vi.advanceTimersByTimeAsync(0);
      await fixture.whenStable();

      expect(reposition).toHaveBeenCalledOnce();
    });
  });

  describe('with scrollStrategy', () => {
    let fixture: ComponentFixture<TestHostComponent>;
    let button: HTMLButtonElement;

    @Component({
      imports: [SiTooltipModule],
      template: `<button type="button" siTooltip="test" [tooltipScrollStrategy]="scrollStrategy()"
        >Test</button
      >`
    })
    class TestHostComponent {
      readonly scrollStrategy = signal(defaultConnectedOverlayScrollStrategy());
    }

    beforeEach(() => {
      fixture = TestBed.createComponent(TestHostComponent);
      button = fixture.nativeElement.querySelector('button') as HTMLButtonElement;
      vi.spyOn(button, 'matches').mockImplementation(selector => selector === ':focus-visible');
      fixture.detectChanges();
    });

    it('should close tooltip on scroll when custom close scroll strategy is provided', async () => {
      const overlay = TestBed.inject(Overlay);
      fixture.componentInstance.scrollStrategy.set(overlay.scrollStrategies.close());
      await fixture.whenStable();

      button.dispatchEvent(new FocusEvent('focus'));
      await vi.advanceTimersByTimeAsync(0);
      await fixture.whenStable();
      await expect.element(page.getByRole('tooltip', { name: 'test' })).toBeInTheDocument();

      vi.setTimerTickMode('manual');
      button.dispatchEvent(new MouseEvent('mouseenter'));
      vi.advanceTimersByTime(250);

      document.dispatchEvent(new Event('scroll', { bubbles: true }));
      vi.advanceTimersByTime(500);
      await fixture.whenStable();
      await expect.element(page.getByRole('tooltip')).not.toBeInTheDocument();

      vi.setTimerTickMode('nextTimerAsync');
      button.dispatchEvent(new MouseEvent('mouseenter'));
      await vi.advanceTimersByTimeAsync(500);
      await fixture.whenStable();
      await expect.element(page.getByRole('tooltip', { name: 'test' })).toBeInTheDocument();

      document.body.dispatchEvent(new MouseEvent('mouseover', { bubbles: true }));
      await fixture.whenStable();
      await expect.element(page.getByRole('tooltip')).not.toBeInTheDocument();
    });
  });

  describe('inside cdkScrollable', () => {
    @Component({
      imports: [CdkScrollable, SiTooltipModule],
      template: `
        <div
          cdkScrollable
          class="scroll-container"
          style="height: 100px; overflow: auto; position: relative;"
        >
          <div style="height: 400px; padding-top: 20px;">
            <button type="button" siTooltip="test">Test</button>
          </div>
        </div>
      `
    })
    class ScrollableHostComponent {}

    it('should keep tooltip visible while trigger stays in view and close when scrolled out of view', async () => {
      const fixture = TestBed.createComponent(ScrollableHostComponent);
      await fixture.whenStable();

      const container = fixture.nativeElement.querySelector('.scroll-container') as HTMLDivElement;
      const button = fixture.nativeElement.querySelector('button') as HTMLButtonElement;
      vi.spyOn(button, 'matches').mockImplementation(selector => selector === ':focus-visible');

      button.dispatchEvent(new FocusEvent('focus'));
      await vi.advanceTimersByTimeAsync(0);
      await fixture.whenStable();

      await expect.element(page.getByRole('tooltip', { name: 'test' })).toBeInTheDocument();

      // Scroll slightly while button is still inside the scrollable container
      container.scrollTop = 10;
      container.dispatchEvent(new Event('scroll'));
      await vi.advanceTimersByTimeAsync(0);
      await fixture.whenStable();

      await expect.element(page.getByRole('tooltip', { name: 'test' })).toBeInTheDocument();

      // Scroll button completely out of the scrollable container
      container.scrollTop = 200;
      container.dispatchEvent(new Event('scroll'));
      await vi.advanceTimersByTimeAsync(0);
      await fixture.whenStable();

      await expect.element(page.getByRole('tooltip')).not.toBeInTheDocument();
    });
  });
});

describe('SiTooltipDirective with a real pointer', () => {
  @Component({
    imports: [SiTooltipModule],
    template: `
      <div>
        <button type="button" siTooltip="First tooltip">First</button>
        <button type="button">Second</button>
      </div>
    `
  })
  class TestHostComponent {}

  it('closes a tooltip when its trigger is reordered away from the pointer', async () => {
    const fixture = TestBed.createComponent(TestHostComponent);
    await fixture.whenStable();
    const container = fixture.nativeElement.querySelector('div') as HTMLDivElement;
    const first = container.querySelector('button')!;
    const second = first.nextElementSibling!;

    try {
      await userEvent.hover(first);
      await expect
        .element(page.getByRole('tooltip', { name: 'First tooltip' }))
        .toBeInTheDocument();

      container.insertBefore(second, first);
      await expect.element(page.getByRole('tooltip')).not.toBeInTheDocument();
    } finally {
      await userEvent.unhover(second);
    }
  });
});
