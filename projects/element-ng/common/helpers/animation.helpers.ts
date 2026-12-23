/**
 * Copyright (c) Siemens 2016 - 2026
 * SPDX-License-Identifier: MIT
 */
/**
 * Checks whether animations are disabled via the Element CSS custom property
 * (set by an application on low-end devices or when `prefers-reduced-motion` matches).
 *
 * @param element - Element whose computed animation setting is checked. Defaults to the document root.
 * @returns Whether animations are disabled.
 */
export const areAnimationsDisabled = (element: Element = document.documentElement): boolean => {
  const style = getComputedStyle(element);
  const flag = style.getPropertyValue('--element-animations-enabled');
  return parseInt(flag, 10) === 0;
};
