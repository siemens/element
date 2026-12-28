/**
 * Copyright (c) Siemens 2016 - 2026
 * SPDX-License-Identifier: MIT
 */
import { ComponentPortal, DomPortalOutlet } from '@angular/cdk/portal';
import {
  booleanAttribute,
  ChangeDetectorRef,
  computed,
  Directive,
  ElementRef,
  inject,
  input,
  inputBinding,
  OnChanges,
  OnDestroy,
  OnInit,
  ViewContainerRef
} from '@angular/core';
import { TranslatableString } from '@siemens/element-translate-ng/translate';
import { BehaviorSubject, combineLatest, merge, Subscription, timer } from 'rxjs';
import { filter, map, switchMap, takeUntil } from 'rxjs/operators';

import { SiLoadingSpinnerComponent } from './si-loading-spinner.component';
/**
 * @figmaMainComponentId 123:19743
 */
@Directive({
  selector: '[siLoading]',
  host: {
    class: 'position-relative'
  }
})
export class SiLoadingSpinnerDirective implements OnInit, OnChanges, OnDestroy {
  /**
   * Displays the loading spinner when the value is either true or non-zero.
   */
  readonly siLoading = input.required<boolean | number>();

  /**
   * Displays semi-transparent backdrop for the spinner, default is false.
   *
   * @defaultValue false
   */
  readonly blocking = input(false, { transform: booleanAttribute });

  /**
   * Specifies if the spinner should be displayed after a delay, default is true.
   *
   * @defaultValue true
   */
  readonly initialDelay = input(true, { transform: booleanAttribute });

  /**
   * Optional text to be displayed below the spinner.
   */
  readonly loadingText = input<TranslatableString>();

  private el = inject(ElementRef);
  private readonly viewRef = inject(ViewContainerRef);
  private cdRef = inject(ChangeDetectorRef);

  private sub?: Subscription;
  private progressSubject = new BehaviorSubject(false);
  private off$ = this.progressSubject.pipe(filter(val => !val));
  private on$ = this.progressSubject.pipe(filter(val => val));
  private readonly initialWaitTime = computed(() => (this.initialDelay() ? 500 : 0));
  private minSpinTime = 500;
  private portalOutlet?: DomPortalOutlet;
  private readonly compPortal = new ComponentPortal(
    SiLoadingSpinnerComponent,
    this.viewRef,
    undefined,
    null,
    [
      inputBinding('isBlockingSpinner', this.blocking),
      inputBinding('isSpinnerOverlay', () => true),
      inputBinding('loadingText', this.loadingText)
    ]
  );

  // this makes sure the spinner only displays with a delay of 500ms and stays for 500ms so
  // that it doesn't flicker
  protected readonly spinner$ = this.on$.pipe(
    switchMap(() =>
      merge(
        timer(this.initialWaitTime()).pipe(
          map(() => true),
          takeUntil(this.off$)
        ),
        combineLatest([this.off$, timer(this.initialWaitTime() + this.minSpinTime)]).pipe(
          map(() => false)
        )
      )
    )
  );

  private createPortal(): void {
    this.portalOutlet ??= new DomPortalOutlet(this.el.nativeElement);
    this.compPortal.attach(this.portalOutlet);
  }

  ngOnInit(): void {
    this.sub = this.spinner$.subscribe(val => {
      if (val) {
        if (!this.compPortal.isAttached) {
          this.createPortal();
        }
      } else if (this.compPortal.isAttached) {
        this.compPortal.detach();
      }
      this.cdRef.markForCheck();
    });
  }

  ngOnChanges(): void {
    const newState = !!this.siLoading();
    if (newState !== this.progressSubject.value) {
      this.progressSubject.next(newState);
    }
  }

  ngOnDestroy(): void {
    this.sub?.unsubscribe();
    if (this.compPortal.isAttached) {
      this.compPortal.detach();
    }
    this.portalOutlet?.dispose();
  }
}
