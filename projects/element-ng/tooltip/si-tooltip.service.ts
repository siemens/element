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
import { fromEvent, merge, Subject, Subscription, timer } from 'rxjs';
import { filter, takeUntil } from 'rxjs/operators';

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
  private readonly deactivation$ = merge(
    fromEvent(this.document, 'visibilitychange').pipe(filter(() => this.document.hidden)),
    fromEvent(this.document.defaultView!, 'blur')
  );
  private pendingHover?: Subscription;
  private hoverSession?: Subscription;
  private isFocused = false;
  private isHovered = false;
  private overlayRef?: OverlayRef;
  private positionStrategy?: FlexibleConnectedPositionStrategy;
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
    const host: HTMLElement = this.config.element.nativeElement;
    this.destroyRef.onDestroy(() => this.destroy());

    if (this.config.canShow) {
      this.canShowEffect = effect(() => this.updateCanShow());
    }

    this.placementEffect = effect(() => this.updatePlacement(this.config.placement()));

    fromEvent(host, 'focus')
      .pipe(
        filter(event => event instanceof FocusEvent),
        takeUntil(this.destroy$)
      )
      .subscribe(event => this.onFocus(event));

    fromEvent<MouseEvent>(host, 'mouseenter')
      .pipe(takeUntil(this.destroy$))
      .subscribe(event => {
        this.endHover();
        this.trackHoverEnd(event.isTrusted);
        // UX Guideline: tooltips on hover should be delayed by 500ms.
        this.pendingHover = timer(500).subscribe(() => {
          this.pendingHover = undefined;
          if (
            !this.document.hidden &&
            (!event.isTrusted || host.matches(':hover')) &&
            this.canShowHover()
          ) {
            this.isHovered = true;
            this.show();
          } else {
            this.endHover();
          }
        });
      });

    merge(
      fromEvent(host, 'focusout'),
      // On touch devices a tooltip would obscure the content the user just tapped.
      fromEvent(host, 'touchstart', { passive: true })
    )
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => this.dismiss());

    this.showForCurrentInteraction();
  }

  private isHostEligible(): boolean {
    const host: HTMLElement = this.config.element.nativeElement;
    return host.isConnected && !host.matches(':disabled');
  }

  private canShowHover(): boolean {
    return this.isHostEligible() && (!this.config.canShow || this.config.canShow());
  }

  private trackHoverEnd(trusted?: boolean): void {
    this.hoverSession?.unsubscribe();
    const host: HTMLElement = this.config.element.nativeElement;
    this.hoverSession = merge(
      fromEvent(this.document, 'mouseleave', { passive: true }),
      // mouseleave is not emitted when the host is moved/re-inserted under a
      // stationary pointer; the element now under the pointer still gets mouseover.
      fromEvent<MouseEvent>(this.document, 'mouseover', { capture: true, passive: true }).pipe(
        filter(e => !e.composedPath().includes(host))
      )
    )
      .pipe(filter(e => trusted === undefined || e.isTrusted === trusted))
      .subscribe(() => this.endHover());
  }

  private startHover(): void {
    if (!this.canShowHover()) {
      return;
    }

    this.trackHoverEnd();
    this.isHovered = true;
    this.show();
  }

  private endHover(): void {
    this.pendingHover?.unsubscribe();
    this.pendingHover = undefined;
    this.hoverSession?.unsubscribe();
    this.hoverSession = undefined;
    if (!this.isHovered) {
      return;
    }
    this.isHovered = false;
    this.hide();
  }

  private resetInteraction(): void {
    this.pendingHover?.unsubscribe();
    this.pendingHover = undefined;
    this.hoverSession?.unsubscribe();
    this.hoverSession = undefined;
    this.isFocused = false;
    this.isHovered = false;
  }

  private dismiss(): void {
    this.resetInteraction();
    this.hide();
  }

  private updateCanShow(): void {
    if (!this.config.canShow!()) {
      this.dismiss();
      return;
    }

    this.showForCurrentInteraction();
  }

  private showForCurrentInteraction(): void {
    if (!this.isHostEligible()) {
      return;
    }
    const nativeElement = this.config.element.nativeElement;
    // The tooltip may become eligible after the element is already focused or
    // hovered (e.g. validation errors appear on blur while the pointer still
    // hovers the element). In that case show it based on the live interaction state.
    if (nativeElement === this.document.activeElement && nativeElement.matches(':focus-visible')) {
      this.isFocused = true;
      this.show();
    } else if (nativeElement.matches(':hover')) {
      this.startHover();
    }
  }

  private onFocus(event: FocusEvent): void {
    if (
      event.target instanceof Element &&
      event.target.matches(':focus-visible') &&
      this.isHostEligible()
    ) {
      this.isFocused = true;
      this.show();
    }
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
        .subscribe(() => this.resetInteraction());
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

    this.deactivation$
      .pipe(takeUntil(overlayRef.detachments()), takeUntil(this.destroy$))
      .subscribe(() => this.dismiss());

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
          .subscribe(() => this.dismiss());
      },
      { injector: this.injector }
    );

    this.positionStrategy?.positionChanges
      .pipe(takeUntil(overlayRef.detachments()), takeUntil(this.destroy$))
      .subscribe(change => {
        if (change.scrollableViewProperties.isOriginOutsideView) {
          this.dismiss();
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
  }

  destroy(): void {
    this.resetInteraction();
    this.destroy$.next();
    this.destroy$.complete();
    this.canShowEffect?.destroy();
    this.placementEffect?.destroy();
    this.overlayRef?.dispose();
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
