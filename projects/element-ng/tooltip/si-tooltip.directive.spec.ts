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
  viewChild,
  ViewEncapsulation
} from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { defaultConnectedOverlayScrollStrategy } from '@siemens/element-ng/common';
import { page } from 'vitest/browser';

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
      template: `<button type="button" [siTooltip]="tooltipText()" [isDisabled]="isDisabled()">
        Test
      </button>`
    })
    class TestHostComponent {
      readonly isDisabled = signal(false);
      readonly tooltipText = signal('test tooltip');
    }

    beforeEach(() => {
      fixture = TestBed.createComponent(TestHostComponent);
      component = fixture.componentInstance;
      button = fixture.nativeElement.querySelector('button') as HTMLButtonElement;
      button.style.pointerEvents = 'none';
      vi.spyOn(button, 'matches').mockImplementation(selector => selector === ':focus-visible');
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
      button.dispatchEvent(new MouseEvent('mouseenter'));
      await vi.advanceTimersByTimeAsync(500);
      await fixture.whenStable();
      await expect.element(page.getByRole('tooltip', { name: 'test tooltip' })).toBeInTheDocument();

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

      button.dispatchEvent(new MouseEvent('mouseleave'));
      await fixture.whenStable();
      await expect.element(page.getByRole('tooltip')).not.toBeInTheDocument();
    });

    it('should cancel the pending hover tooltip on focusout', async () => {
      vi.setTimerTickMode('manual');
      button.dispatchEvent(new MouseEvent('mouseenter'));
      vi.advanceTimersByTime(250);
      await fixture.whenStable();
      await expect.element(page.getByRole('tooltip')).not.toBeInTheDocument();

      // focusout (e.g. user switched to keyboard navigation) must stop the
      // pending hover timer so the tooltip never appears.
      button.dispatchEvent(new Event('focusout'));
      vi.advanceTimersByTime(500);
      await fixture.whenStable();

      await expect.element(page.getByRole('tooltip')).not.toBeInTheDocument();
    });

    it('should hide a hover-visible tooltip on focusout', async () => {
      button.dispatchEvent(new MouseEvent('mouseenter'));
      await vi.advanceTimersByTimeAsync(500);
      await fixture.whenStable();
      await expect.element(page.getByRole('tooltip', { name: 'test tooltip' })).toBeInTheDocument();

      button.dispatchEvent(new Event('focusout'));

      await expect.element(page.getByRole('tooltip')).not.toBeInTheDocument();
    });

    it('should hide the tooltip on touchstart', async () => {
      button.dispatchEvent(new MouseEvent('mouseenter'));
      await vi.advanceTimersByTimeAsync(500);
      await fixture.whenStable();
      await expect.element(page.getByRole('tooltip', { name: 'test tooltip' })).toBeInTheDocument();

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

      document.dispatchEvent(new Event('scroll', { bubbles: true }));
      await vi.advanceTimersByTimeAsync(0);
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

  describe('stale-hover prevention', () => {
    @Component({
      imports: [SiTooltipModule],
      template: `
        <button
          #first
          type="button"
          [siTooltip]="firstTooltip()"
          [isDisabled]="isDisabled()"
          [disabled]="buttonDisabled()"
          [style.margin-top.px]="offsetTop()"
        >
          First
        </button>
        <button #second type="button" siTooltip="second tooltip">Second</button>
        <div class="outside">Outside</div>
      `
    })
    class StaleHoverHostComponent {
      readonly firstTooltip = signal('first tooltip');
      readonly isDisabled = signal(false);
      readonly buttonDisabled = signal(false);
      readonly offsetTop = signal(0);
    }

    let fixture: ComponentFixture<StaleHoverHostComponent>;
    let component: StaleHoverHostComponent;
    let firstButton: HTMLButtonElement;
    let secondButton: HTMLButtonElement;
    let outside: HTMLDivElement;

    beforeEach(async () => {
      fixture = TestBed.createComponent(StaleHoverHostComponent);
      component = fixture.componentInstance;
      await fixture.whenStable();
      const buttons = fixture.nativeElement.querySelectorAll('button');
      firstButton = buttons[0] as HTMLButtonElement;
      secondButton = buttons[1] as HTMLButtonElement;
      outside = fixture.nativeElement.querySelector('.outside') as HTMLDivElement;
      // Prevent the real browser cursor from interfering with synthetic hover tests.
      firstButton.style.pointerEvents = 'none';
      secondButton.style.pointerEvents = 'none';
    });

    it('should cancel pending hover timer on Escape', async () => {
      firstButton.dispatchEvent(new MouseEvent('mouseenter'));
      await vi.advanceTimersByTimeAsync(250);
      await fixture.whenStable();

      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
      await vi.advanceTimersByTimeAsync(500);
      await fixture.whenStable();

      await expect.element(page.getByRole('tooltip')).not.toBeInTheDocument();
    });

    it('should cancel pending hover timer on touchstart', async () => {
      firstButton.dispatchEvent(new MouseEvent('mouseenter'));
      await vi.advanceTimersByTimeAsync(250);
      await fixture.whenStable();

      firstButton.dispatchEvent(new Event('touchstart'));
      await vi.advanceTimersByTimeAsync(500);
      await fixture.whenStable();

      await expect.element(page.getByRole('tooltip')).not.toBeInTheDocument();
    });

    it('should cancel pending hover timer on window blur', async () => {
      firstButton.dispatchEvent(new MouseEvent('mouseenter'));
      await vi.advanceTimersByTimeAsync(250);
      await fixture.whenStable();

      window.dispatchEvent(new Event('blur'));
      await vi.advanceTimersByTimeAsync(500);
      await fixture.whenStable();

      await expect.element(page.getByRole('tooltip')).not.toBeInTheDocument();
    });

    it('should cancel pending hover timer when document becomes hidden', async () => {
      using hiddenSpy = vi.spyOn(document, 'hidden', 'get').mockReturnValue(false);

      firstButton.dispatchEvent(new MouseEvent('mouseenter'));
      await vi.advanceTimersByTimeAsync(200);
      await fixture.whenStable();

      // visibilitychange while still visible must not cancel the timer
      document.dispatchEvent(new Event('visibilitychange'));
      await vi.advanceTimersByTimeAsync(100);

      hiddenSpy.mockReturnValue(true);
      document.dispatchEvent(new Event('visibilitychange'));
      await vi.advanceTimersByTimeAsync(500);
      await fixture.whenStable();

      await expect.element(page.getByRole('tooltip')).not.toBeInTheDocument();
    });

    it('should cancel pending hover timer when canShow turns false and stays cancelled if re-enabled', async () => {
      firstButton.dispatchEvent(new MouseEvent('mouseenter'));
      await vi.advanceTimersByTimeAsync(200);
      await fixture.whenStable();

      component.isDisabled.set(true);
      await fixture.whenStable();

      component.isDisabled.set(false);
      await fixture.whenStable();

      await vi.advanceTimersByTimeAsync(500);
      await fixture.whenStable();

      await expect.element(page.getByRole('tooltip')).not.toBeInTheDocument();
    });

    it('should cancel pending hover timer on pointermove outside the trigger', async () => {
      firstButton.dispatchEvent(new MouseEvent('mouseenter'));
      await vi.advanceTimersByTimeAsync(200);
      await fixture.whenStable();

      // Pointer moving inside the trigger must keep the pending timer alive
      firstButton.dispatchEvent(new PointerEvent('pointermove', { bubbles: true }));
      await vi.advanceTimersByTimeAsync(100);

      // Pointer moving outside the trigger cancels the pending timer
      outside.dispatchEvent(new PointerEvent('pointermove', { bubbles: true }));
      await vi.advanceTimersByTimeAsync(500);
      await fixture.whenStable();

      await expect.element(page.getByRole('tooltip')).not.toBeInTheDocument();
    });

    it('should cancel pending hover timer on pointerdown', async () => {
      firstButton.dispatchEvent(new MouseEvent('mouseenter'));
      await vi.advanceTimersByTimeAsync(250);
      await fixture.whenStable();

      firstButton.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
      await vi.advanceTimersByTimeAsync(500);
      await fixture.whenStable();

      await expect.element(page.getByRole('tooltip')).not.toBeInTheDocument();
    });

    it('should cancel pending hover timer and remove listeners when destroyed while waiting', async () => {
      using windowAdd = vi.spyOn(window, 'addEventListener');
      using windowRemove = vi.spyOn(window, 'removeEventListener');
      using docAdd = vi.spyOn(document, 'addEventListener');
      using docRemove = vi.spyOn(document, 'removeEventListener');

      firstButton.dispatchEvent(new MouseEvent('mouseenter'));
      await vi.advanceTimersByTimeAsync(250);
      await fixture.whenStable();

      const blurListener = windowAdd.mock.calls.find(([type]) => type === 'blur')?.[1];
      const pointerMoveListener = docAdd.mock.calls.find(([type]) => type === 'pointermove')?.[1];
      expect(blurListener).toBeDefined();
      expect(pointerMoveListener).toBeDefined();

      fixture.destroy();
      await vi.advanceTimersByTimeAsync(500);

      await expect.element(page.getByRole('tooltip')).not.toBeInTheDocument();
      expect(windowRemove).toHaveBeenCalledWith('blur', blurListener, undefined);
      expect(docRemove).toHaveBeenCalledWith('pointermove', pointerMoveListener, {
        capture: true,
        passive: true
      });
    });

    it('should not show hover tooltip if host no longer matches :hover when timer fires', async () => {
      let hovered = true;
      vi.spyOn(firstButton, 'matches').mockImplementation(
        selector => selector === ':hover' && hovered
      );

      firstButton.dispatchEvent(new MouseEvent('mouseenter'));
      await vi.advanceTimersByTimeAsync(250);
      await fixture.whenStable();

      hovered = false;
      await vi.advanceTimersByTimeAsync(300);
      await fixture.whenStable();

      await expect.element(page.getByRole('tooltip')).not.toBeInTheDocument();
    });

    it('should not show hover tooltip if host becomes disabled before timer fires', async () => {
      firstButton.dispatchEvent(new MouseEvent('mouseenter'));
      await vi.advanceTimersByTimeAsync(250);
      await fixture.whenStable();

      component.buttonDisabled.set(true);
      await fixture.whenStable();

      await vi.advanceTimersByTimeAsync(300);
      await fixture.whenStable();

      await expect.element(page.getByRole('tooltip')).not.toBeInTheDocument();
    });

    it('should not show hover tooltip if host is disconnected before timer fires', async () => {
      firstButton.dispatchEvent(new MouseEvent('mouseenter'));
      await vi.advanceTimersByTimeAsync(250);
      await fixture.whenStable();

      firstButton.remove();
      await vi.advanceTimersByTimeAsync(300);
      await fixture.whenStable();

      await expect.element(page.getByRole('tooltip')).not.toBeInTheDocument();
    });

    it('should dismiss open hover and focus tooltips on window blur', async () => {
      firstButton.dispatchEvent(new MouseEvent('mouseenter'));
      await vi.advanceTimersByTimeAsync(500);
      await fixture.whenStable();
      await expect
        .element(page.getByRole('tooltip', { name: 'first tooltip' }))
        .toBeInTheDocument();

      window.dispatchEvent(new Event('blur'));
      await fixture.whenStable();
      await expect.element(page.getByRole('tooltip')).not.toBeInTheDocument();

      // Re-hovering after returning to the window should work cleanly
      vi.spyOn(firstButton, 'matches').mockImplementation(
        selector => selector === ':focus-visible'
      );
      firstButton.dispatchEvent(new FocusEvent('focus'));
      await fixture.whenStable();
      await expect
        .element(page.getByRole('tooltip', { name: 'first tooltip' }))
        .toBeInTheDocument();

      window.dispatchEvent(new Event('blur'));
      await fixture.whenStable();
      await expect.element(page.getByRole('tooltip')).not.toBeInTheDocument();
    });

    it('should dismiss open tooltip on visibilitychange when hidden and ignore when visible', async () => {
      using hiddenSpy = vi.spyOn(document, 'hidden', 'get').mockReturnValue(false);

      firstButton.dispatchEvent(new MouseEvent('mouseenter'));
      await vi.advanceTimersByTimeAsync(500);
      await fixture.whenStable();
      await expect
        .element(page.getByRole('tooltip', { name: 'first tooltip' }))
        .toBeInTheDocument();

      document.dispatchEvent(new Event('visibilitychange'));
      await fixture.whenStable();
      await expect
        .element(page.getByRole('tooltip', { name: 'first tooltip' }))
        .toBeInTheDocument();

      hiddenSpy.mockReturnValue(true);
      document.dispatchEvent(new Event('visibilitychange'));
      await fixture.whenStable();
      await expect.element(page.getByRole('tooltip')).not.toBeInTheDocument();
    });

    it('should attach global blur/visibility/pointer listeners only while active and remove them when idle', async () => {
      using windowAdd = vi.spyOn(window, 'addEventListener');
      using windowRemove = vi.spyOn(window, 'removeEventListener');
      using docAdd = vi.spyOn(document, 'addEventListener');
      using docRemove = vi.spyOn(document, 'removeEventListener');

      expect(windowAdd.mock.calls.filter(([type]) => type === 'blur')).toHaveLength(0);
      expect(
        docAdd.mock.calls.filter(
          ([type]) =>
            type === 'visibilitychange' || type === 'pointermove' || type === 'pointerdown'
        )
      ).toHaveLength(0);

      firstButton.dispatchEvent(new MouseEvent('mouseenter'));
      await vi.advanceTimersByTimeAsync(500);
      await fixture.whenStable();

      const blurListener = windowAdd.mock.calls.find(([type]) => type === 'blur')?.[1];
      const visibilityListener = docAdd.mock.calls.find(
        ([type]) => type === 'visibilitychange'
      )?.[1];
      const pointerMoveListener = docAdd.mock.calls.find(([type]) => type === 'pointermove')?.[1];
      const pointerDownListener = docAdd.mock.calls.find(([type]) => type === 'pointerdown')?.[1];

      expect(blurListener).toBeDefined();
      expect(visibilityListener).toBeDefined();
      expect(pointerMoveListener).toBeDefined();
      expect(pointerDownListener).toBeDefined();

      firstButton.dispatchEvent(new MouseEvent('mouseleave'));
      await fixture.whenStable();

      expect(windowRemove).toHaveBeenCalledWith('blur', blurListener, undefined);
      expect(docRemove).toHaveBeenCalledWith('visibilitychange', visibilityListener, undefined);
      expect(docRemove).toHaveBeenCalledWith('pointermove', pointerMoveListener, {
        capture: true,
        passive: true
      });
      expect(docRemove).toHaveBeenCalledWith('pointerdown', pointerDownListener, {
        capture: true,
        passive: true
      });
    });

    it('should dismiss open hover tooltip on pointermove outside trigger without mouseleave', async () => {
      firstButton.dispatchEvent(new MouseEvent('mouseenter'));
      await vi.advanceTimersByTimeAsync(500);
      await fixture.whenStable();
      await expect
        .element(page.getByRole('tooltip', { name: 'first tooltip' }))
        .toBeInTheDocument();

      // Pointer moving inside trigger keeps tooltip open
      firstButton.dispatchEvent(new PointerEvent('pointermove', { bubbles: true }));
      await fixture.whenStable();
      await expect
        .element(page.getByRole('tooltip', { name: 'first tooltip' }))
        .toBeInTheDocument();

      // Pointer moving outside trigger dismisses stale hover tooltip
      outside.dispatchEvent(new PointerEvent('pointermove', { bubbles: true }));
      await fixture.whenStable();
      await expect.element(page.getByRole('tooltip')).not.toBeInTheDocument();
    });

    it('should keep a keyboard-focused tooltip open when pointer moves outside', async () => {
      vi.spyOn(firstButton, 'matches').mockImplementation(
        selector => selector === ':focus-visible'
      );

      firstButton.dispatchEvent(new FocusEvent('focus'));
      await fixture.whenStable();
      await expect
        .element(page.getByRole('tooltip', { name: 'first tooltip' }))
        .toBeInTheDocument();

      outside.dispatchEvent(new PointerEvent('pointermove', { bubbles: true }));
      await fixture.whenStable();
      await expect
        .element(page.getByRole('tooltip', { name: 'first tooltip' }))
        .toBeInTheDocument();
    });

    it('should dismiss open hover tooltip on pointerdown outside trigger', async () => {
      firstButton.dispatchEvent(new MouseEvent('mouseenter'));
      await vi.advanceTimersByTimeAsync(500);
      await fixture.whenStable();
      await expect
        .element(page.getByRole('tooltip', { name: 'first tooltip' }))
        .toBeInTheDocument();

      outside.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
      await fixture.whenStable();
      await expect.element(page.getByRole('tooltip')).not.toBeInTheDocument();
    });

    it('should dismiss open hover tooltip if clicking trigger moves it away from click point', async () => {
      firstButton.dispatchEvent(new MouseEvent('mouseenter'));
      await vi.advanceTimersByTimeAsync(500);
      await fixture.whenStable();
      await expect
        .element(page.getByRole('tooltip', { name: 'first tooltip' }))
        .toBeInTheDocument();

      const rect = firstButton.getBoundingClientRect();
      const clickX = rect.left + rect.width / 2;
      const clickY = rect.top + rect.height / 2;

      // Clicking while trigger stays in place keeps tooltip open (e.g. text update)
      firstButton.dispatchEvent(
        new MouseEvent('click', { detail: 1, clientX: clickX, clientY: clickY })
      );
      component.firstTooltip.set('updated tooltip');
      await fixture.whenStable();
      await expect
        .element(page.getByRole('tooltip', { name: 'updated tooltip' }))
        .toBeInTheDocument();

      // Keyboard-triggered click (detail === 0, coordinates (0, 0)) must not dismiss hover tooltip
      firstButton.dispatchEvent(new MouseEvent('click', { detail: 0, clientX: 0, clientY: 0 }));
      await fixture.whenStable();
      await expect
        .element(page.getByRole('tooltip', { name: 'updated tooltip' }))
        .toBeInTheDocument();

      // Clicking when trigger moves out from under the click point dismisses tooltip
      firstButton.dispatchEvent(
        new MouseEvent('click', { detail: 1, clientX: clickX, clientY: clickY })
      );
      component.offsetTop.set(200);
      await fixture.whenStable();
      await expect.element(page.getByRole('tooltip')).not.toBeInTheDocument();
    });

    it('should keep at most one hover tooltip open at a time without breaking keyboard focus', async () => {
      firstButton.dispatchEvent(new MouseEvent('mouseenter'));
      await vi.advanceTimersByTimeAsync(500);
      await fixture.whenStable();
      await expect
        .element(page.getByRole('tooltip', { name: 'first tooltip' }))
        .toBeInTheDocument();

      // Entering a second trigger without mouseleave on the first immediately closes the first
      secondButton.dispatchEvent(new MouseEvent('mouseenter'));
      await fixture.whenStable();
      await expect
        .element(page.getByRole('tooltip', { name: 'first tooltip' }))
        .not.toBeInTheDocument();

      await vi.advanceTimersByTimeAsync(500);
      await fixture.whenStable();
      await expect
        .element(page.getByRole('tooltip', { name: 'second tooltip' }))
        .toBeInTheDocument();

      // Keyboard-focused first trigger stays open even when hovering a second trigger
      secondButton.dispatchEvent(new MouseEvent('mouseleave'));
      await fixture.whenStable();

      vi.spyOn(firstButton, 'matches').mockImplementation(
        selector => selector === ':focus-visible'
      );
      firstButton.dispatchEvent(new FocusEvent('focus'));
      await fixture.whenStable();
      await expect
        .element(page.getByRole('tooltip', { name: 'first tooltip' }))
        .toBeInTheDocument();

      secondButton.dispatchEvent(new MouseEvent('mouseenter'));
      await vi.advanceTimersByTimeAsync(500);
      await fixture.whenStable();
      await expect
        .element(page.getByRole('tooltip', { name: 'first tooltip' }))
        .toBeInTheDocument();
      await expect
        .element(page.getByRole('tooltip', { name: 'second tooltip' }))
        .toBeInTheDocument();
    });

    it('should handle pointermove inside and outside a trigger in open Shadow DOM', async () => {
      @Component({
        imports: [SiTooltipModule],
        template: `
          <button type="button" siTooltip="shadow tooltip">Shadow</button>
          <div class="shadow-outside">Outside</div>
        `,
        encapsulation: ViewEncapsulation.ShadowDom
      })
      class ShadowDomHostComponent {}

      const shadowFixture = TestBed.createComponent(ShadowDomHostComponent);
      await shadowFixture.whenStable();

      const shadowRoot = shadowFixture.nativeElement.shadowRoot!;
      const shadowButton = shadowRoot.querySelector('button') as HTMLButtonElement;
      const shadowOutside = shadowRoot.querySelector('.shadow-outside') as HTMLDivElement;
      shadowButton.style.pointerEvents = 'none';

      shadowButton.dispatchEvent(new MouseEvent('mouseenter'));
      await vi.advanceTimersByTimeAsync(500);
      await shadowFixture.whenStable();
      await expect
        .element(page.getByRole('tooltip', { name: 'shadow tooltip' }))
        .toBeInTheDocument();

      // Pointer moving inside Shadow DOM trigger keeps tooltip open
      shadowButton.dispatchEvent(
        new PointerEvent('pointermove', { bubbles: true, composed: true })
      );
      await shadowFixture.whenStable();
      await expect
        .element(page.getByRole('tooltip', { name: 'shadow tooltip' }))
        .toBeInTheDocument();

      // Pointer moving to a sibling inside the same open Shadow DOM dismisses tooltip
      shadowOutside.dispatchEvent(
        new PointerEvent('pointermove', { bubbles: true, composed: true })
      );
      await shadowFixture.whenStable();
      await expect.element(page.getByRole('tooltip')).not.toBeInTheDocument();
    });
  });
});
