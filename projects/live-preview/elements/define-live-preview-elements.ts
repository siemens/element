/**
 * Copyright (c) Siemens 2016 - 2026
 * SPDX-License-Identifier: MIT
 */
import { Injector } from '@angular/core';
import { createCustomElement } from '@angular/elements';
import { SI_LIVE_PREVIEW_APPLICATION_URL, SiDocsComponentComponent } from '@siemens/live-preview';

/** Options for {@link defineLivePreviewElements}. */
export interface LivePreviewElementsOptions {
  /**
   * Base URL of the live-preview application used to resolve iframe routes and example sources
   * when `<si-docs-component>` is embedded into another page.
   *
   * Defaults to the module directory. Pass `new URL('.', new URL(import.meta.url)).href` from the
   * application's entry point when serving with Vite (`ng serve`) so pre-bundled dependencies do
   * not resolve into Vite's cache directory, or include `index.html` when hosted without
   * directory-index resolution.
   */
  applicationUrl?: string;
}

/** Registers the existing documentation markup as live-preview custom elements. */
export const defineLivePreviewElements = (
  injector: Injector,
  options?: LivePreviewElementsOptions
): void => {
  const elementInjector = Injector.create({
    parent: injector,
    providers: [
      {
        provide: SI_LIVE_PREVIEW_APPLICATION_URL,
        // Keep resolution at runtime to avoid Vite rewriting '.' as a filesystem asset.
        useValue: options?.applicationUrl ?? new URL('.', new URL(import.meta.url)).href
      }
    ]
  });
  customElements.define('si-docs-tab', class extends HTMLElement {});
  customElements.define(
    'si-docs-component',
    createCustomElement(SiDocsComponentComponent, { injector: elementInjector })
  );
};
