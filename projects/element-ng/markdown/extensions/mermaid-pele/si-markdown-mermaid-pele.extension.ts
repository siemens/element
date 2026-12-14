/**
 * Copyright (c) Siemens 2016 - 2026
 * SPDX-License-Identifier: MIT
 */
import { type SiMarkdownExtension } from '@siemens/element-ng/markdown';
import { type RenderOptions } from 'pele';

import { SiMarkdownMermaidPeleComponent } from './si-markdown-mermaid-pele.component';

/**
 * An extension to render Mermaid diagrams using Pele.
 *
 * The integration trusts Pele's generated SVG output. Keep `options` in trusted application code
 * and do not allow untrusted diagram authors to supply `options`, `icons`, or `math` callbacks.
 *
 * @param options - trusted application configuration passed to Pele
 */
export const siMarkdownMermaidPele = (options?: RenderOptions): SiMarkdownExtension => {
  return {
    codeTypes: [{ type: 'mermaid', component: SiMarkdownMermaidPeleComponent, options }]
  };
};
