/**
 * Copyright (c) Siemens 2016 - 2026
 * SPDX-License-Identifier: MIT
 */
import {
  FlexibleConnectedPositionStrategy,
  Overlay,
  OverlayRef,
  ScrollStrategy
} from '@angular/cdk/overlay';
import { ComponentPortal } from '@angular/cdk/portal';
import { ScrollDispatcher } from '@angular/cdk/scrolling';
import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import {
  afterNextRender,
  ComponentRef,
  DestroyRef,
  effect,
  ElementRef,
  EffectRef,
  inject,
  Injectable,
  Injector,
  inputBinding,
  PLATFORM_ID
} from '@angular/core';
import { isRTL, positions } from '@siemens/element-ng/common';
import { fromEvent, Subject, Subscription, timer } from 'rxjs';
import { delayWhen, filter, takeUntil } from 'rxjs/operators';

import { TooltipComponent } from './si-tooltip.component';
import { SiTooltipContent } from './si-tooltip.model';

/** @internal */
interface TooltipRef {
  destroy(): void;
}

/**
 * A no-op TooltipRef used on platform server where DOM APIs are unavailable.
 *
 * @internal
 */
class NoopTooltipRef {
  destroy(): void {}
}

/**
 * BrowserTooltipRef is attached to a specific element.
 * Use it to show or hide a tooltip for that element.
 *
 * @internal
 */
class BrowserTooltipRef {
  private readonly document = inject(DOCUMENT);
  private readonly destroyRef = inject(DestroyRef);
  private readonly injector = inject(Injector);
  private readonly scrollDispatcher = inject(ScrollDispatcher);
  private readonly destroy$ = new Subject<void>();
  private readonly detached$ = new Subject<void>();
  private isFocused = false;
  private isHovered = false;
  private overlayRef?: OverlayRef;
  private positionStrategy?: FlexibleConnectedPositionStrategy;
  private positionSubscription?: Subscription;
  private canShowEffect?: EffectRef;
  private placementEffect?: EffectRef;

  constructor(
    private config: {
      describedBy?: string;
      element: ElementRef;
      injector?: Injector;
      overlay: Overlay;
      placement: () => keyof typeof positions;
      canShow?: () => boolean;
      scrollStrategy?: () => ScrollStrategy | undefined;
      tooltip: () => SiTooltipContent;
      tooltipContext: () => unknown;
    }
  ) {
    const nativeElement = this.config.element.nativeElement;
    this.destroyRef.onDestroy(() => this.destroy());

    if (this.config.canShow) {
      this.canShowEffect = effect(() => this.updateCanShow());
    }

    this.placementEffect = effect(() => this.updatePlacement(this.config.placement()));

    fromEvent(nativeElement, 'focus')
      .pipe(
        filter(event => event instanceof FocusEvent),
        takeUntil(this.destroy$)
      )
      .subscribe(event => this.onFocus(event));

    fromEvent(nativeElement, 'mouseenter')
      .pipe(
        delayWhen(() =>
          // UX Guideline: tooltips on hover should be delayed by 500ms
          timer(500).pipe(
            takeUntil(fromEvent(nativeElement, 'mouseleave')),
            takeUntil(fromEvent(nativeElement, 'focusout')), // user started using keyboard
            takeUntil(this.detached$)
          )
        ),
        takeUntil(this.destroy$)
      )
      .subscribe(() => this.onMouseEnter());

    fromEvent(nativeElement, 'focusout')
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => this.onFocusOut());

    fromEvent(nativeElement, 'mouseleave')
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => this.onMouseLeave());

    fromEvent(nativeElement, 'touchstart')
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => this.onTouchStart());

    this.showForCurrentInteraction();
  }

  private updateCanShow(): void {
    if (!this.config.canShow!()) {
      this.isFocused = false;
      this.isHovered = false;
      this.hide();
      return;
    }

    this.showForCurrentInteraction();
  }

  private showForCurrentInteraction(): void {
    const nativeElement = this.config.element.nativeElement;
    // The tooltip may become eligible after the element is already focused or
    // hovered (e.g. validation errors appear on blur while the pointer still
    // hovers the element). In that case show it based on the live interaction state.
    if (nativeElement === this.document.activeElement && nativeElement.matches(':focus-visible')) {
      this.isFocused = true;
      this.show();
    } else if (nativeElement.matches(':hover')) {
      this.onMouseEnter();
    }
  }

  private onFocus(event: FocusEvent): void {
    if (event.target instanceof Element) {
      if (event.target.matches(':focus-visible')) {
        this.isFocused = true;
        this.show();
      }
    }
  }

  private onFocusOut(): void {
    this.isFocused = false;
    this.isHovered = false;
    this.hide();
  }

  private onMouseEnter(): void {
    this.isHovered = true;
    this.show();
  }

  private onMouseLeave(): void {
    this.isHovered = false;
    this.hide();
  }

  private onTouchStart(): void {
    // On touch devices a tooltip is not useful and would obscure the content the
    // user just tapped. Reset the hover/focus state so it is hidden immediately.
    this.isFocused = false;
    this.isHovered = false;
    this.hide();
  }

  private getOrCreateOverlay(): OverlayRef {
    if (!this.overlayRef) {
      this.positionStrategy = this.config.overlay
        .position()
        .flexibleConnectedTo(this.config.element)
        .withPush(false)
        .withGrowAfterOpen(true)
        .withFlexibleDimensions(false)
        .withPositions(positions[this.getPlacement()]);
      this.overlayRef = this.config.overlay.create({
        positionStrategy: this.positionStrategy,
        scrollStrategy:
          this.config.scrollStrategy?.() ?? this.config.overlay.scrollStrategies.reposition(),
        direction: isRTL() ? 'rtl' : 'ltr'
      });
      this.overlayRef
        .detachments()
        .pipe(takeUntil(this.destroy$))
        .subscribe(() => {
          this.detached$.next();
          this.isFocused = false;
          this.isHovered = false;
          this.positionSubscription?.unsubscribe();
        });
    }
    return this.overlayRef;
  }

  private show(): void {
    if (this.config.canShow && !this.config.canShow()) {
      return;
    }

    const overlayRef = this.getOrCreateOverlay();
    if (overlayRef.hasAttached()) {
      return;
    }

    this.positionStrategy?.withScrollableContainers(
      this.scrollDispatcher.getAncestorScrollContainers(this.config.element)
    );

    const injector = Injector.create({
      parent: this.config.injector,
      providers: [{ provide: OverlayRef, useValue: overlayRef }]
    });

    const toolTipPortal = new ComponentPortal(TooltipComponent, undefined, injector, undefined, [
      inputBinding('id', () => this.config.describedBy),
      inputBinding('tooltip', this.config.tooltip),
      inputBinding('tooltipContext', this.config.tooltipContext)
    ]);
    const tooltipRef: ComponentRef<TooltipComponent> = overlayRef.attach(toolTipPortal);

    // Wait until rendering so an Escape press that opens the tooltip (e.g. by
    // restoring focus) does not also dismiss it as the same event bubbles.
    afterNextRender(
      () => {
        if (tooltipRef.hostView.destroyed) {
          return;
        }

        fromEvent<KeyboardEvent>(this.document, 'keydown')
          .pipe(
            filter(event => event.key === 'Escape'),
            takeUntil(overlayRef.detachments()),
            takeUntil(this.destroy$)
          )
          .subscribe(() => {
            this.isFocused = false;
            this.isHovered = false;
            this.hide();
          });
      },
      { injector: this.injector }
    );

    this.positionSubscription?.unsubscribe();
    this.positionSubscription = this.positionStrategy?.positionChanges.subscribe(change => {
      if (change.scrollableViewProperties.isOriginOutsideView) {
        this.isFocused = false;
        this.isHovered = false;
        this.hide();
        return;
      }
      tooltipRef.instance.updateTooltipPosition(change, this.config.element);
    });
  }

  private getPlacement(): keyof typeof positions {
    return this.config.placement();
  }

  private updatePlacement(placement: keyof typeof positions): void {
    if (this.positionStrategy) {
      this.positionStrategy.withPositions(positions[placement]);
      this.overlayRef?.updatePosition();
    }
  }

  private hide(): void {
    if (this.isFocused || this.isHovered) {
      return;
    }
    this.overlayRef?.detach();
    this.positionSubscription?.unsubscribe();
  }

  destroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
    this.detached$.complete();
    this.canShowEffect?.destroy();
    this.placementEffect?.destroy();
    this.overlayRef?.dispose();
    this.positionSubscription?.unsubscribe();
  }
}

/**
 * A service to create tooltips for specific elements.
 * Use this if the tooltip directive is not suitable.
 * Must not be used outside element-ng.
 *
 * @internal
 */
// We cannot provide this in root, as people may override the cdk overlay creation.
@Injectable()
export class SiTooltipService {
  private overlay = inject(Overlay);
  private isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  createTooltip(config: {
    describedBy?: string;
    element: ElementRef;
    placement: () => keyof typeof positions;
    injector?: Injector;
    canShow?: () => boolean;
    tooltip: () => SiTooltipContent;
    tooltipContext: () => unknown;
    scrollStrategy?: () => ScrollStrategy | undefined;
  }): TooltipRef {
    if (!this.isBrowser) {
      return new NoopTooltipRef();
    }

    return new BrowserTooltipRef({
      ...config,
      overlay: this.overlay
    });
  }
}

export type { TooltipRef };
