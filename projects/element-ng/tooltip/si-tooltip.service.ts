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
 * Coordinates active tooltips within a document so that global listeners are
 * attached only while at least one tooltip is pending or open, and at most one
 * hover tooltip is active at a time.
 *
 * @internal
 */
@Injectable({ providedIn: 'root' })
class TooltipCoordinator {
  private readonly document = inject(DOCUMENT);
  private readonly destroyRef = inject(DestroyRef);

  private readonly activeTooltips = new Set<BrowserTooltipRef>();
  private readonly hoverTooltips = new Set<BrowserTooltipRef>();
  private activeHoverTooltip?: BrowserTooltipRef;
  private windowListenersSubscription?: Subscription;
  private pointerListenersSubscription?: Subscription;

  constructor() {
    this.destroyRef.onDestroy(() => {
      this.windowListenersSubscription?.unsubscribe();
      this.pointerListenersSubscription?.unsubscribe();
      this.activeTooltips.clear();
      this.hoverTooltips.clear();
      this.activeHoverTooltip = undefined;
    });
  }

  claimHover(ref: BrowserTooltipRef): void {
    if (this.activeHoverTooltip && this.activeHoverTooltip !== ref) {
      this.activeHoverTooltip.clearHover();
    }
    this.activeHoverTooltip = ref;
  }

  releaseHover(ref: BrowserTooltipRef): void {
    if (this.activeHoverTooltip === ref) {
      this.activeHoverTooltip = undefined;
    }
  }

  setActive(ref: BrowserTooltipRef, active: boolean): void {
    if (active) {
      this.activeTooltips.add(ref);
      this.ensureWindowListeners();
    } else {
      this.activeTooltips.delete(ref);
      if (this.activeTooltips.size === 0) {
        this.windowListenersSubscription?.unsubscribe();
        this.windowListenersSubscription = undefined;
      }
    }
  }

  setHoverActive(ref: BrowserTooltipRef, active: boolean): void {
    if (active) {
      this.hoverTooltips.add(ref);
      this.ensurePointerListeners();
    } else {
      this.hoverTooltips.delete(ref);
      if (this.hoverTooltips.size === 0) {
        this.pointerListenersSubscription?.unsubscribe();
        this.pointerListenersSubscription = undefined;
      }
    }
  }

  private ensureWindowListeners(): void {
    if (this.windowListenersSubscription) {
      return;
    }

    const subscription = new Subscription();
    const defaultView = this.document.defaultView;
    if (defaultView) {
      subscription.add(
        fromEvent(defaultView, 'blur').subscribe(() => {
          for (const tooltip of [...this.activeTooltips]) {
            tooltip.dismiss();
          }
        })
      );
    }

    subscription.add(
      fromEvent(this.document, 'visibilitychange').subscribe(() => {
        if (this.document.hidden) {
          for (const tooltip of [...this.activeTooltips]) {
            tooltip.dismiss();
          }
        }
      })
    );

    this.windowListenersSubscription = subscription;
  }

  private ensurePointerListeners(): void {
    if (this.pointerListenersSubscription) {
      return;
    }

    const subscription = new Subscription();
    subscription.add(
      fromEvent<PointerEvent>(this.document, 'pointermove', {
        capture: true,
        passive: true
      }).subscribe(event => {
        for (const tooltip of [...this.hoverTooltips]) {
          tooltip.onDocumentPointerMove(event);
        }
      })
    );
    subscription.add(
      fromEvent<PointerEvent>(this.document, 'pointerdown', {
        capture: true,
        passive: true
      }).subscribe(event => {
        for (const tooltip of [...this.hoverTooltips]) {
          tooltip.onDocumentPointerDown(event);
        }
      })
    );

    this.pointerListenersSubscription = subscription;
  }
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
  private readonly coordinator = inject(TooltipCoordinator);
  private readonly destroy$ = new Subject<void>();
  private isFocused = false;
  private isHovered = false;
  private isDestroyed = false;
  private overlayRef?: OverlayRef;
  private positionStrategy?: FlexibleConnectedPositionStrategy;
  private positionSubscription?: Subscription;
  private hoverTimerSubscription?: Subscription;
  private pendingEscapeSubscription?: Subscription;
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

    fromEvent<MouseEvent>(nativeElement, 'mouseenter')
      .pipe(takeUntil(this.destroy$))
      .subscribe(event => this.onMouseEnterEvent(event));

    fromEvent(nativeElement, 'focusout')
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => this.onFocusOut());

    fromEvent(nativeElement, 'mouseleave')
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => this.onMouseLeave());

    fromEvent(nativeElement, 'touchstart', { passive: true })
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => this.onTouchStart());

    fromEvent<MouseEvent>(nativeElement, 'click')
      .pipe(takeUntil(this.destroy$))
      .subscribe(event => this.onClick(event));

    this.showForCurrentInteraction();
  }

  dismiss(): void {
    this.cancelPendingHover();
    this.isFocused = false;
    this.isHovered = false;
    this.hide();
    this.updateCoordinatorState();
  }

  clearHover(): void {
    this.cancelPendingHover();
    this.isHovered = false;
    this.hide();
    this.updateCoordinatorState();
  }

  onDocumentPointerMove(event: PointerEvent): void {
    if (!this.isEventInsideHost(event)) {
      this.clearHover();
    }
  }

  onDocumentPointerDown(event: PointerEvent): void {
    if (this.hoverTimerSubscription) {
      this.cancelPendingHover();
      this.updateCoordinatorState();
    }
    if (!this.isEventInsideHost(event)) {
      this.clearHover();
    }
  }

  private updateCanShow(): void {
    if (!this.config.canShow!()) {
      this.dismiss();
      return;
    }

    this.showForCurrentInteraction();
  }

  private showForCurrentInteraction(): void {
    const nativeElement = this.config.element.nativeElement;
    if (this.document.hidden || !nativeElement.isConnected) {
      return;
    }
    // The tooltip may become eligible after the element is already focused or
    // hovered (e.g. validation errors appear on blur while the pointer still
    // hovers the element). In that case show it based on the live interaction state.
    if (nativeElement === this.document.activeElement && nativeElement.matches(':focus-visible')) {
      this.isFocused = true;
      this.show();
      this.updateCoordinatorState();
    } else if (!this.hoverTimerSubscription && !this.isHovered && this.canHoverShow(true)) {
      this.onMouseEnter();
    }
  }

  private onFocus(event: FocusEvent): void {
    if (
      event.target instanceof Element &&
      event.target.matches(':focus-visible') &&
      !this.document.hidden &&
      (!this.config.canShow || this.config.canShow())
    ) {
      this.isFocused = true;
      this.show();
      this.updateCoordinatorState();
    }
  }

  private onFocusOut(): void {
    this.dismiss();
  }

  private onMouseEnterEvent(event: MouseEvent): void {
    if (this.config.canShow && !this.config.canShow()) {
      return;
    }
    if (this.isHovered) {
      return;
    }

    const nativeElement = this.config.element.nativeElement;
    // Trusted mouseenter events reflect live browser hover state, so re-check
    // `:hover` when the delay elapses. Also re-check if `:hover` matched at
    // enter time (e.g. mocked in tests), while remaining compatible with
    // synthetic mouseenter events where `:hover` is never set.
    const validateHover = event.isTrusted || nativeElement.matches(':hover');

    this.coordinator.claimHover(this);
    this.cancelPendingHover();

    this.pendingEscapeSubscription = fromEvent<KeyboardEvent>(this.document, 'keydown')
      .pipe(
        filter(keyEvent => keyEvent.key === 'Escape'),
        takeUntil(this.destroy$)
      )
      .subscribe(() => {
        this.cancelPendingHover();
        this.updateCoordinatorState();
      });

    // UX Guideline: tooltips on hover should be delayed by 500ms
    this.hoverTimerSubscription = timer(500)
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        this.cancelPendingHover();
        if (!this.canHoverShow(validateHover)) {
          this.updateCoordinatorState();
          return;
        }
        this.onMouseEnter();
      });

    this.updateCoordinatorState();
  }

  private onMouseEnter(): void {
    if (this.config.canShow && !this.config.canShow()) {
      this.updateCoordinatorState();
      return;
    }
    this.coordinator.claimHover(this);
    this.isHovered = true;
    this.show();
    this.updateCoordinatorState();
  }

  private onMouseLeave(): void {
    this.clearHover();
  }

  private onTouchStart(): void {
    // On touch devices a tooltip is not useful and would obscure the content the
    // user just tapped. Reset the hover/focus state so it is hidden immediately.
    this.dismiss();
  }

  private onClick(event: MouseEvent): void {
    if (!this.isHovered) {
      return;
    }
    const { clientX, clientY, detail } = event;
    // Keyboard-triggered clicks (Enter/Space) have detail === 0 and (0, 0) coordinates.
    const hasPointerCoords = detail > 0 && (clientX !== 0 || clientY !== 0);

    // If clicking the trigger moves or disables it (e.g. a re-sorted list where
    // browsers do not emit mouseleave), clear hover once the DOM settles.
    afterNextRender(
      () => {
        if (this.isDestroyed || !this.isHovered) {
          return;
        }
        const nativeElement = this.config.element.nativeElement;
        if (!nativeElement.isConnected || nativeElement.matches(':disabled')) {
          this.clearHover();
          return;
        }
        if (hasPointerCoords) {
          const rect = nativeElement.getBoundingClientRect();
          if (
            rect.width > 0 &&
            rect.height > 0 &&
            (clientX < rect.left ||
              clientX > rect.right ||
              clientY < rect.top ||
              clientY > rect.bottom)
          ) {
            this.clearHover();
          }
        }
      },
      { injector: this.injector }
    );
  }

  private canHoverShow(validateHover: boolean): boolean {
    if (this.document.hidden) {
      return false;
    }
    if (this.config.canShow && !this.config.canShow()) {
      return false;
    }
    const nativeElement = this.config.element.nativeElement;
    if (!nativeElement.isConnected || nativeElement.matches(':disabled')) {
      return false;
    }
    if (validateHover && !nativeElement.matches(':hover')) {
      return false;
    }
    return true;
  }

  private cancelPendingHover(): void {
    this.hoverTimerSubscription?.unsubscribe();
    this.hoverTimerSubscription = undefined;
    this.pendingEscapeSubscription?.unsubscribe();
    this.pendingEscapeSubscription = undefined;
  }

  private isEventInsideHost(event: Event): boolean {
    const nativeElement = this.config.element.nativeElement;
    if (event.target instanceof Node && nativeElement.contains(event.target)) {
      return true;
    }
    const path = event.composedPath();
    if (path.includes(nativeElement)) {
      return true;
    }
    // For a closed ShadowRoot, composedPath() observed on document stops at the shadow host.
    const root = nativeElement.getRootNode();
    return root instanceof ShadowRoot && root.mode === 'closed' && path.includes(root.host);
  }

  private updateCoordinatorState(): void {
    const isPendingHover = !!this.hoverTimerSubscription;
    const isOpen = !!this.overlayRef?.hasAttached();
    const isHoverActive = isPendingHover || this.isHovered;
    const isActive = isPendingHover || isOpen || this.isHovered || this.isFocused;

    this.coordinator.setActive(this, isActive);
    this.coordinator.setHoverActive(this, isHoverActive);
    if (!isHoverActive) {
      this.coordinator.releaseHover(this);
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
        .subscribe(() => {
          this.cancelPendingHover();
          this.isFocused = false;
          this.isHovered = false;
          this.positionSubscription?.unsubscribe();
          this.updateCoordinatorState();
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
          .subscribe(() => this.dismiss());
      },
      { injector: this.injector }
    );

    this.positionSubscription?.unsubscribe();
    this.positionSubscription = this.positionStrategy?.positionChanges.subscribe(change => {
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
    this.positionSubscription?.unsubscribe();
  }

  destroy(): void {
    this.isDestroyed = true;
    this.dismiss();
    this.destroy$.next();
    this.destroy$.complete();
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
