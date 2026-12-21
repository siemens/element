/**
 * Copyright (c) Siemens 2016 - 2026
 * SPDX-License-Identifier: MIT
 */
import { expect, test } from '../../support/test-helpers';

test('badges/default', ({ si }) => si.static());
test('badges/icon', ({ si }) => si.static());
test('badges/notification', ({ si }) => si.static());
test('buttons/buttons', ({ si }) => si.static());
test('buttons/button-groups', ({ si }) => si.static());
test('buttons/selection-buttons', ({ si }) => si.static());
test('buttons/split-button', ({ si }) => si.static());
test('colors/color-utils', ({ si }) => si.static());
test('custom-form-elements/checkbox', ({ si }) => si.static());
test('custom-form-elements/radio', ({ si }) => si.static());
test('custom-form-elements/select', ({ si }) => si.static());
test('datatable/html-table', ({ si }) => si.static());
test('datatable/html-table-basic', ({ si }) => si.static());
test('datatable/html-table-caption', ({ si }) => si.static());
test('datatable/html-table-responsive', ({ si }) => si.static());
test('datatable/html-table-variants', ({ si }) => si.static());
test('datatable/datatable-footer', async ({ si }) => {
  test.setTimeout(60000);
  await si.static({ disabledA11yRules: ['scrollable-region-focusable'] });
});
test('elevation/elevation', ({ si }) => si.static());
test('icons/icons', ({ si }) => si.static({ skipAriaSnapshot: true }));
test('input-fields/multi-line', ({ si }) => si.static());
test('input-fields/single-line', ({ si }) => si.static());
test('links/links', ({ si }) => si.static());
test('list-group/list-group', ({ si }) => si.static());
test('list-item/list-item', ({ si }) => si.static());
test('list-item/list-item-action', ({ si }) => si.static());
test('list-item/list-variants', ({ si }) => si.static());
test('list-item/list-item-unread', ({ si }) => si.static());
test('shapes/shapes', ({ si }) => si.static());
test('si-about/si-about-api', ({ si }) => si.static());
test('si-about/si-about-text-api', ({ si }) => si.static());
test('si-about/si-about-text', ({ si }) => si.static());
test('si-accordion/si-accordion', ({ si }) => si.static());
test('si-accordion/si-accordion-base-1', ({ si }) => si.static());
test('si-accordion/si-collapsible-panel-icons', ({ si }) => si.static());
test('si-accordion/si-collapsible-panel', ({ si }) => si.static());
test('si-avatar/si-avatar', ({ si }) => si.static());
test('si-circle-status/si-circle-status', ({ si }) => si.static());
test('si-connection-strength/si-connection-strength', ({ si }) => si.static());
test('si-content-action-bar/si-content-action-bar-states', ({ si }) => si.static());
test('si-content-action-bar/si-content-action-bar', ({ si }) => si.static());
test('si-copyright-notice/si-copyright-notice', ({ si }) => si.static());
test('si-card/card-grid', ({ si }) => si.static());
test('si-card/card-group', ({ si }) => si.static());
// Temporary suppression tracked in #3014.
test('si-card/card-variants', ({ si }) =>
  si.static({ disabledA11yRules: ['label-content-name-mismatch'] }));
test('si-card/card-content-types', ({ si }) => si.static());
test('si-card/si-card-multiple', ({ si }) => si.static());
test('si-card/si-card-accent', ({ si }) => si.static());
test('si-card/si-card', ({ si }) => si.static());
test('si-dashboard/si-dashboard-card', ({ si }) => si.static());
test('si-dashboard/si-list-widget-body', ({ si }) => si.static({ fastForward: 2000 }));
test('si-dashboard/si-list-widget', ({ si }) => si.static({ fastForward: 2000 }));
test('si-dashboard/si-timeline-widget', ({ si }) => si.static({ fastForward: 2000 }));
test('si-dashboard/si-timeline-widget-body', ({ si }) => si.static({ fastForward: 2000 }));
test('si-dashboard/si-timeline-widget-css', ({ si }) => si.static());
test('si-dashboard/si-value-widget', ({ si }) => si.static());
test('si-datepicker/si-timepicker', ({ si }) => si.static());
test('si-electron-titlebar/si-electron-titlebar', ({ si }) => si.static());
test('si-electron-titlebar/si-fixed-height-layout-side-panel', ({ si }) => si.static());
test('si-footer/si-footer', ({ si }) => si.static());
test('http-error-pages/http-error-pages', async ({ page, si }) => {
  await si.visitExample('http-error-pages/http-error-pages', true);

  for (const errorCode of ['400', '401', '404', '418', '500', '504']) {
    await page.locator('select').selectOption(errorCode);
    await si.runVisualAndA11yTests(errorCode);
  }
});
test('si-icon/si-icon', ({ si }) => si.static({ skipAriaSnapshot: true }));
test('si-icon/si-icon-composite', ({ si }) => si.static());
test('si-icon/si-status-icon', ({ si }) => si.static());
test('si-icon/si-icon-legacy', ({ si }) => si.static({ skipAriaSnapshot: true }));
test('si-status-counter/si-status-counter', ({ si }) => si.static());
test('si-info-page/si-info-page', ({ si }) => si.static());
test('si-info-page/si-info-page-stacked-icon', ({ si }) => si.static());
test('si-info-page/si-info-page-illustration', ({ si }) => si.static());
test('si-inline-notification/si-inline-notification', ({ si }) =>
  si.static({ viewports: ['default', { name: 'narrow', width: 400, height: 600 }] }));
test('si-landing-page/si-landing-page-custom', ({ si }) =>
  si.static({ viewports: [{ name: 'desktop', width: 1000, height: 794 }] }));
test('si-landing-page/si-landing-page-change-password', ({ si }) =>
  si.static({ viewports: [{ name: 'desktop', width: 1000, height: 794 }] }));
test('si-landing-page/si-landing-page-eula', ({ si }) =>
  si.static({ viewports: [{ name: 'desktop', width: 1000, height: 794 }] }));
test('si-landing-page/si-landing-page-basic-login', ({ si }) =>
  si.static({ viewports: [{ name: 'desktop', width: 1000, height: 794 }] }));
test('si-landing-page/si-landing-page-single-sign-on-login', ({ si }) =>
  si.static({ viewports: [{ name: 'desktop', width: 1000, height: 794 }] }));
test('si-language-switcher/si-language-switcher', ({ si }) => si.static());
test('si-layouts/content-full-layout-fixed-height', ({ si }) => si.static());
test('si-layouts/content-tile-layout-full-scroll', ({ si }) => si.static());
test('si-loading-spinner/si-loading-spinner', ({ si }) => si.static());
test('si-navbar-vertical/si-navbar-vertical-text', ({ si }) => si.static());
test('si-navbar-vertical-next/si-navbar-vertical-next-text', ({ si }) => si.static());
test('si-ncharts/si-micro-charts', ({ si }) => si.static());
test('si-pagination/si-pagination', ({ si }) => si.static());
test('si-phone-number-input/si-phone-number-input', ({ si }) => si.static());
test('si-progressbar/si-progressbar-dynamic', ({ si }) => si.static());
test('si-result-details-list/si-result-details-list', ({ si }) => si.static());
test('si-result-details-list/si-result-details-list-horizontal', ({ si }) => si.static());
test('si-search-bar/si-search-bar-value', ({ si }) => si.static());
test('si-search-bar/si-search-bar', ({ si }) => si.static());
test('si-slider/si-slider', ({ si }) => si.static());
test('si-slider/si-slider-icon', ({ si }) => si.static());
test('si-split/si-split-hide-header', ({ si }) => si.static());
test('si-split/si-split-mixed', ({ si }) => si.static());
test('si-summary-chip/si-summary-chip', ({ si }) => si.static());
test('si-summary-widget/si-summary-widget', ({ si }) => si.static());
test('si-status-toggle/si-status-toggle', ({ si }) => si.static());
test('si-switch/si-switch', ({ si }) => si.static());
test('si-tree-view/si-tree-view', ({ si }) => si.static());
test('si-wizard/si-wizard-cancel-button', ({ si }) => si.static());
test('si-wizard/si-wizard-dynamical', ({ si }) => si.static());
test('si-wizard/si-wizard', ({ si }) => si.static());
test('si-system-banner/si-system-banner', ({ si }) => si.static());
test('spacing/spacing', ({ si }) => si.static());
test('text/text-font-size', ({ si }) => si.static());
test('text/text-font-weight', ({ si }) => si.static());
test('text/text-line-height', ({ si }) => si.static());
test('typography/semantic-elements', ({ si }) => si.static());
test('typography/color-variants', ({ si }) => si.static());
test('typography/body-styles', ({ si }) => si.static());
test('typography/code-styles', ({ si }) => si.static());
test('typography/display-styles', ({ si }) => si.static());
test('typography/typography', ({ si }) => si.static());
test('si-chat-messages/si-ai-message', ({ si }) => si.static());
test('si-chat-messages/si-user-message', ({ si }) => si.static());
test('si-chat-messages/si-chat-message', ({ si }) => si.static());
test('si-chat-messages/si-attachment-list', ({ si }) => si.static());
test('si-chat-messages/si-chat-input', ({ si }) => si.static());
test('si-chat-messages/si-chat-input empty', async ({ page, si }) => {
  await si.visitExample('si-chat-messages/si-chat-input');
  await page.getByRole('button', { name: 'Remove project-spec.pdf' }).click();
  await page.getByRole('button', { name: 'Remove mockup.png' }).click();
  await expect(page.getByRole('button', { name: 'Send Message' })).toBeDisabled();
  await si.runVisualAndA11yTests('empty');
});
test('si-chat-messages/si-activity-message', ({ si }) => si.static());
// FIXME: test is unstable
test.skip('si-chat-messages/si-chat-container', ({ si }) => si.static());
test('si-chat-messages/si-ai-welcome-screen', ({ si }) => si.static());
test('si-chat-messages/si-chat-history', async ({ page, si }) => {
  await si.visitExample('si-chat-messages/si-chat-history');
  await si.runVisualAndA11yTests();

  await page.locator('button[aria-label="Chat history"]').click();
  await expect(page.locator('.header-title')).toHaveText('Chat history');
  await si.runVisualAndA11yTests('history');
});
test('si-chat-messages/si-ai-chat', ({ si }) => si.static());
test('ag-grid/ag-grid-empty-state', async ({ si }) => {
  await si.static({ disabledA11yRules: ['aria-required-children'] });
});
test('ag-grid/ag-grid-pagination', ({ si }) => si.static());
test('ag-grid/ag-grid-row-pinning', ({ si }) => si.static());
test('ag-grid/ag-grid-column-pinning', ({ si }) => si.static());
test('ag-grid/ag-grid-loading-skeleton', ({ si }) => si.static());
