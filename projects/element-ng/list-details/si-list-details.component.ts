/**
 * Copyright (c) Siemens 2016 - 2026
 * SPDX-License-Identifier: MIT
 */
import { NgTemplateOutlet } from '@angular/common';
import {
  booleanAttribute,
  Component,
  computed,
  DOCUMENT,
  ElementRef,
  inject,
  input,
  model,
  OnChanges,
  OnDestroy,
  OnInit,
  signal,
  SimpleChanges,
  viewChild
} from '@angular/core';
import { areAnimationsDisabled } from '@siemens/element-ng/common';
import {
  BOOTSTRAP_BREAKPOINTS,
  ElementDimensions,
  ResizeObserverService
} from '@siemens/element-ng/resize-observer';
import { SiSplitComponent, SiSplitPartComponent, SplitUnit } from '@siemens/element-ng/split';
import { BehaviorSubject, Subject, Subscription } from 'rxjs';

const DEFAULT_LIST_WIDTH_PERCENT = 32;

/**
 * @figmaMainComponentId 52106:112364
 */
@Component({
  selector: 'si-list-details',
  imports: [NgTemplateOutlet, SiSplitComponent, SiSplitPartComponent],
  templateUrl: './si-list-details.component.html',
  styleUrl: './si-list-details.component.scss',
  host: {
    class: 'si-layout-inner list-details-layout d-flex flex-column',
    '[class.animations-disabled]': 'animationsGloballyDisabled',
    '[class.expanded]': 'hasLargeSize()',
    '[style.opacity]': 'opacity()'
  }
})
export class SiListDetailsComponent implements OnInit, OnChanges, OnDestroy {
  private readonly document = inject(DOCUMENT);
  private resizeSubs?: Subscription;
  private elementRef = inject<ElementRef<HTMLElement>>(ElementRef);
  private resizeObserver = inject(ResizeObserverService);
  private readonly listDetailsContainer = viewChild.required<ElementRef>('listDetailsContainer');
  private readonly listPart = viewChild('listSplitPart', {
    read: SiSplitPartComponent
  });
  private readonly split = viewChild(SiSplitComponent, {
    read: ElementRef<HTMLElement>
  });
  protected readonly animationsGloballyDisabled = areAnimationsDisabled();

  /**
   * A numeric value defining the minimum width in px, which the component needs
   * to be displayed in its large layout. Whenever smaller than
   * this threshold, the small layout will be used. Default is
   * value is BOOTSTRAP_BREAKPOINTS.mdMinimum.
   *
   * @defaultValue BOOTSTRAP_BREAKPOINTS.mdMinimum
   */
  readonly expandBreakpoint = input(BOOTSTRAP_BREAKPOINTS.mdMinimum);

  readonly hasLargeSize = computed(() => {
    const dimensions = this.resizeDimensions();
    return !!dimensions && dimensions.width >= this.expandBreakpoint();
  });

  /**
   * Whether the details are currently active or not, mostly relevant in the
   * responsive scenario when the viewport only shows either the list or the detail.
   *
   * @defaultValue false
   */
  readonly detailsActive = model(false);

  /**
   * Whether the list and detail parts should be resizable by a splitter or not.
   * This is only supported in the 'large' scenario (when `hasLargeSize` is `true`).
   * Default value is `false`.
   *
   * @defaultValue false
   */
  readonly disableResizing = input(false, { transform: booleanAttribute });

  /**
   * The list pane size, updated when the split is resized or restored.
   * With resizing enabled, the value uses {@link listWidthUnit}: pixels for `px`,
   * or a percentage-based fractional weight for `fr`. With resizing disabled,
   * the value is always interpreted as a percentage.
   * Percentage values must be in the inclusive range 0-100; values outside this
   * range fall back to a 32/68 list/details split.
   *
   * @defaultValue 300
   */
  readonly listWidth = model<number>(300);

  /**
   * Unit used for the list split part when resizing is enabled.
   *
   * @defaultValue 'px'
   */
  readonly listWidthUnit = input<SplitUnit>('px');

  /**
   * Sets the minimal width of the list component in pixel.
   *
   * @defaultValue 300
   */
  readonly minListSize = input(300);

  /**
   * Sets the minimal width of the detail component in pixel.
   *
   * @defaultValue 300
   */
  readonly minDetailsSize = input(300);

  /**
   * An optional stateId to uniquely identify a component instance.
   * Required for persistence of ui state.
   */
  readonly stateId = input<string>();

  /**
   * Percentage width shared by static and resizable `fr` layouts.
   * The migration sets `listWidthUnit="fr"` without setting `listWidth`, so the default
   * pixel width of 300 must fall back to 32 to preserve the legacy 32/68 split.
   * @internal
   */
  readonly listWidthPercent = computed(() => {
    const listWidth = this.listWidth();
    return listWidth >= 0 && listWidth <= 100 ? listWidth : DEFAULT_LIST_WIDTH_PERCENT;
  });

  protected readonly splitSizes = computed<[number, number]>(() => {
    if (this.listWidthUnit() === 'fr') {
      const relativeListWidth = this.listWidthPercent();
      return [relativeListWidth, 100 - relativeListWidth];
    }

    return [this.listWidth(), 1];
  });

  protected readonly listStateId = computed(() => {
    const stateId = this.stateId();
    return stateId ? `${stateId}-list` : undefined;
  });

  protected readonly detailsStateId = computed(() => {
    const stateId = this.stateId();
    return stateId ? `${stateId}-details` : undefined;
  });

  protected readonly opacity = computed(() => (this.resizeDimensions() ? '' : '0'));

  /** @internal */
  readonly detailsExpandedAnimation = computed(() => {
    if (!this.hasLargeSize()) {
      return this.detailsActive() ? 'details-active expanded' : 'collapsed';
    } else {
      return 'disabled';
    }
  });

  // Used for focus transfer, can not use a focus trap for this.
  private hadLargeSizePreviously: boolean | undefined;
  private detailsActivePreviously: boolean | undefined;
  private previouslyFocusedElementInList: HTMLElement | undefined;

  /** @internal */
  readonly transferFocusToList = new Subject<HTMLElement | undefined>();
  /**
   * A behavior subject because the details component may only be created when details are visible.
   * @internal
   */
  readonly transferFocusToDetails = new BehaviorSubject<boolean>(false);

  private animationDone?: () => void;

  ngOnChanges(changes: SimpleChanges<this>): void {
    if (changes.detailsActive) {
      this.transferFocus();
    }
  }

  ngOnInit(): void {
    this.resizeSubs = this.resizeObserver
      .observe(this.elementRef.nativeElement, 100, true)
      .subscribe(dimensions => {
        this.resizeDimensions.set(dimensions);
        this.transferFocus();
      });
  }

  ngOnDestroy(): void {
    this.resizeSubs?.unsubscribe();
  }

  private readonly resizeDimensions = signal<ElementDimensions | undefined>(undefined);

  protected onSplitSizesChange(sizes: number[]): void {
    if (this.listWidthUnit() === 'px') {
      this.listWidth.set(this.getListSizePx(sizes[0]));
    } else {
      this.listWidth.set(sizes[0]);
    }
  }

  private getListSizePx(fallbackPercentage: number): number {
    const listWidth = this.listPart()?.expandedSize();
    if (listWidth !== undefined) {
      return listWidth;
    }

    const splitWidth = this.split()?.nativeElement.getBoundingClientRect().width;
    return splitWidth ? (splitWidth * fallbackPercentage) / 100 : this.minListSize();
  }

  /** @internal */
  detailsBackClicked(options?: { animationDone?: () => void }): void {
    this.detailsActive.set(false);
    // Directly call the done callback if animations are disabled.
    if (this.animationsGloballyDisabled) {
      options?.animationDone?.();
    } else {
      // This callback is used to route after the animation is done.
      this.animationDone = options?.animationDone;
    }
  }

  protected detailsExpandedAnimationDone(event: TransitionEvent): void {
    // Since the 'transitionend' event bubbles up from child elements,
    // ensure the event target is the container itself.
    if (this.animationDone && this.listDetailsContainer().nativeElement === event.target) {
      this.animationDone();
      this.animationDone = undefined;
    }
  }

  // Transfer focus onto child panes if they would be inaccessible.

  private transferFocus(): void {
    // Check if dimensions have even been evaluated.
    const hasLargeSize = this.resizeDimensions() ? this.hasLargeSize() : undefined;
    const detailsActive = this.detailsActive();
    if (this.hadLargeSizePreviously !== undefined && this.detailsActivePreviously !== undefined) {
      if (
        detailsActive &&
        !hasLargeSize &&
        (!this.detailsActivePreviously || this.hadLargeSizePreviously)
      ) {
        if (!this.hadLargeSizePreviously) {
          this.previouslyFocusedElementInList =
            (this.document.activeElement as HTMLElement | null) ?? undefined;
        }
        this.transferFocusToDetails.next(true);
      }
      if (!detailsActive && this.detailsActivePreviously) {
        this.transferFocusToList.next(this.previouslyFocusedElementInList);
        this.previouslyFocusedElementInList = undefined;
      }
    }
    this.hadLargeSizePreviously = hasLargeSize;
    this.detailsActivePreviously = detailsActive;
  }
}
