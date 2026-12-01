/**
 * Copyright (c) Siemens 2016 - 2026
 * SPDX-License-Identifier: MIT
 */
import { DOCUMENT, inject, Injectable, InjectionToken } from '@angular/core';

import { SI_LIVE_PREVIEW_CONFIG } from '../interfaces/live-preview-config';
import { LivePreviewStateService } from './live-preview-state.service';

/**
 * Live-preview application URL used to resolve iframe routes and example sources.
 * @internal
 */
export const SI_LIVE_PREVIEW_APPLICATION_URL = new InjectionToken<string>(
  'SI_LIVE_PREVIEW_APPLICATION_URL',
  {
    factory: () => inject(DOCUMENT).location.href
  }
);

@Injectable({ providedIn: 'root' })
export class LivePreviewUrlService {
  private readonly config = inject(SI_LIVE_PREVIEW_CONFIG);
  private readonly state = inject(LivePreviewStateService);
  private readonly document = inject(DOCUMENT);
  private readonly applicationUrl = new URL(
    inject(SI_LIVE_PREVIEW_APPLICATION_URL),
    this.document.baseURI
  );

  readonly origin = this.applicationUrl.origin;
  readonly applicationBaseUrl = this.applicationUrl.href;
  readonly iframeUrl = this.routeUrl(
    'iframe',
    new URLSearchParams({ parentOrigin: this.document.location.origin })
  );
  readonly examplesBaseUrl = new URL(this.config.examplesBaseUrl || '.', this.applicationUrl).href;

  sourceUrl(path: string): string {
    return new URL(path, this.examplesBaseUrl).href;
  }

  viewerUrl(
    mode: 'editor' | 'viewer' | 'plain',
    options: { skipTemplate?: boolean; deviceMode?: string } = {}
  ): string {
    const parameters = new URLSearchParams({ theme: this.state.theme() });
    if (this.state.isRTL()) {
      parameters.set('isRTL', 'true');
    }
    const locale = this.state.locale();
    if (locale) {
      parameters.set('locale', locale);
    }
    const rootFontSize = this.state.rootFontSize();
    if (rootFontSize) {
      parameters.set('rfs', String(rootFontSize));
    }
    if (options.deviceMode) {
      parameters.set('mode', options.deviceMode);
    }
    if (!options.skipTemplate) {
      const framework = this.state.framework();
      if (framework !== 'angular') {
        parameters.set('t', this.state.activeWebComponentTemplate());
        parameters.set('framework', framework);
      } else if (this.state.templateModified()) {
        parameters.set('t', this.state.template());
      }
    }
    const example = this.state.example();
    if (example) {
      parameters.set('e', example);
    }
    return this.routeUrl(`viewer/${mode}`, parameters);
  }

  issueUrl(template: 'Bug' | 'Feature Request'): string {
    const url = new URL(this.config.ticketBaseUrl, this.document.baseURI);
    url.searchParams.set('issue[title]', `<${this.state.example()}>:`);
    url.searchParams.set('issuable_template', template);
    return url.href;
  }

  private routeUrl(route: string, parameters = new URLSearchParams()): string {
    const url = new URL(this.applicationUrl);
    url.hash = `/${route}${parameters.size ? '?' + parameters : ''}`;
    return url.href;
  }
}
