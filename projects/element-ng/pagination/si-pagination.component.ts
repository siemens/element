/**
 * Copyright (c) Siemens 2016 - 2026
 * SPDX-License-Identifier: MIT
 */
import { Component, computed, input, model } from '@angular/core';
import { elementLeft3, elementRight3 } from '@siemens/element-icons';
import { addIcons, SiIconComponent } from '@siemens/element-ng/icon';
import { SiTranslatePipe, t } from '@siemens/element-translate-ng/translate';

/**
 * @figmaMainComponentId 56:4759
 */
@Component({
  selector: 'si-pagination',
  imports: [SiIconComponent, SiTranslatePipe],
  templateUrl: './si-pagination.component.html'
})
export class SiPaginationComponent {
  private static maxItems = 7;

  /**
   * The total number of pages.
   * Alternatively use `itemsPerPage` and `totalItems`
   */
  readonly totalPages = input<number>();
  /**
   * The current active page, counting starts from 1
   *
   * @defaultValue 1
   */
  readonly currentPage = model<number>(1);
  /**
   * The number of items per page.
   * Used to calculate the total number of page if `totalPages` is not available
   */
  readonly pageSize = input<number>();
  /**
   * The total number of items.
   * Used to calculate the total number of page if `totalPages` is not available
   */
  readonly totalRowCount = input<number>();

  /**
   * The text of the back button for pagination. Required for a11y.
   *
   * @defaultValue
   * ```
   * t(() => $localize`:@@SI_PAGINATION.BACK:Back`)
   * ```
   */
  readonly backButtonText = input(t(() => $localize`:@@SI_PAGINATION.BACK:Back`));

  /**
   * The text of the forward button for pagination. Required for a11y.
   *
   * @defaultValue
   * ```
   * t(() => $localize`:@@SI_PAGINATION.FORWARD:Forward`)
   * ```
   */
  readonly forwardButtonText = input(t(() => $localize`:@@SI_PAGINATION.FORWARD:Forward`));
  /**
   * When multiple paginations are used on the same page each pagination needs a distinct aria label.
   * Required for a11y.
   *
   * @defaultValue
   * ```
   * t(() => $localize`:@@SI_PAGINATION.NAV_LABEL:Pagination`)
   * ```
   */
  readonly navAriaLabel = input(t(() => $localize`:@@SI_PAGINATION.NAV_LABEL:Pagination`));

  private readonly calculatedTotalPages = computed(() => {
    const safePageSize = Math.max(this.pageSize() ?? 0, 1);
    return this.totalPages() ?? Math.ceil((this.totalRowCount() ?? 0) / safePageSize);
  });

  protected readonly prevDisabled = computed(
    () => this.calculatedTotalPages() <= 0 || this.currentPage() <= 1
  );

  protected readonly nextDisabled = computed(
    () => this.calculatedTotalPages() <= 0 || this.currentPage() >= this.calculatedTotalPages()
  );

  protected readonly pageButtons = computed(() => {
    const pageButtons: { page: number; sep: boolean }[] = [];
    const totalPages = this.calculatedTotalPages();
    const currentPage = this.currentPage();

    if (totalPages <= SiPaginationComponent.maxItems) {
      for (let i = 0; i < totalPages; i++) {
        pageButtons.push({ page: i + 1, sep: false });
      }
    } else if (currentPage < SiPaginationComponent.maxItems - 2) {
      // separator only on the right (in LTR)
      for (let i = 0; i < SiPaginationComponent.maxItems - 2; i++) {
        pageButtons.push({ page: i + 1, sep: false });
      }
      pageButtons.push({ page: 0, sep: true });
      pageButtons.push({ page: totalPages, sep: false });
    } else if (currentPage >= totalPages - 3) {
      // separator only on the left (in LTR)
      pageButtons.push({ page: 1, sep: false });
      pageButtons.push({ page: 0, sep: true });
      for (let i = totalPages - SiPaginationComponent.maxItems + 2; i < totalPages; i++) {
        pageButtons.push({ page: i + 1, sep: false });
      }
    } else {
      // separator on both sides
      pageButtons.push({ page: 1, sep: false });
      pageButtons.push({ page: 0, sep: true });
      for (let i = -1; i <= 1; i++) {
        pageButtons.push({ page: currentPage + i, sep: false });
      }
      pageButtons.push({ page: 0, sep: true });
      pageButtons.push({ page: totalPages, sep: false });
    }

    return pageButtons;
  });

  protected readonly icons = addIcons({ elementLeft3, elementRight3 });

  protected direction(event: Event, delta: number): void {
    const page = Math.min(Math.max(this.currentPage() + delta, 1), this.calculatedTotalPages());
    this.setPage(event, page);
  }

  protected setPage(event: Event, page: number): void {
    if (page === this.currentPage()) {
      return;
    }
    (event.currentTarget as HTMLElement).blur();
    this.currentPage.set(page);
  }
}
