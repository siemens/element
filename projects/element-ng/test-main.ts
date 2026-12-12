/* eslint-disable headers/header-format */

// In Vitest browser mode, Playwright's real cursor stays parked between specs.
// When a spec dispatches a synthetic mouseenter, Chromium's layout hit-test can
// emit a real mouseover/mouseleave on <html>/<body> and cancel the synthetic hover.
let syntheticHoverActive = false;
document.addEventListener(
  'mouseenter',
  event => {
    syntheticHoverActive = !event.isTrusted;
  },
  true
);
document.addEventListener(
  'mousemove',
  event => {
    if (event.isTrusted) {
      syntheticHoverActive = false;
    }
  },
  true
);
const suppressTrustedLeave = (event: Event): void => {
  if (syntheticHoverActive && event.isTrusted) {
    event.stopImmediatePropagation();
  }
};
for (const type of ['mouseover', 'mouseleave'] as const) {
  document.addEventListener(type, suppressTrustedLeave, true);
}
