/**
 * Copyright (c) Siemens 2016 - 2026
 * SPDX-License-Identifier: MIT
 */
import { Component, computed, ElementRef, inject, input } from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { type SiMarkdownExtensionComponent } from '@siemens/element-ng/markdown';
import { Literal, type Node, type Parent } from 'mdast';
import { render, type RenderOptions } from 'pele';

@Component({
  selector: 'si-markdown-mermaid-pele',
  template: '<div [innerHTML]="svg()"></div>',
  styleUrl: './si-markdown-mermaid-pele.component.scss',
  host: {
    '[attr.data-line]': 'node().position?.start?.line'
  }
})
export class SiMarkdownMermaidPeleComponent implements SiMarkdownExtensionComponent {
  private static idCounter = 1;
  private readonly idPrefix = `si-markdown-mermaid-pele-${SiMarkdownMermaidPeleComponent.idCounter++}`;

  private readonly elementRef = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly sanitizer = inject(DomSanitizer);
  readonly node = input.required<Node>();
  readonly parent = input.required<Parent>();
  readonly options = input<RenderOptions>();

  protected readonly code = computed(() => (this.node() as Literal).value);

  protected readonly svg = computed<SafeHtml>(() => this.render(this.code(), this.options()));

  private render(code: string, options: RenderOptions = {}): SafeHtml {
    if (!code) {
      return '';
    }
    try {
      // Pele's render() measures label widths on canvas using fontFamily/fontFamilyMono and does
      // not read --pele-font/--pele-font-mono from CSS; pass the resolved CSS fonts so measured
      // box sizes match the rendered Element fonts.
      const style =
        typeof getComputedStyle === 'function'
          ? getComputedStyle(this.elementRef.nativeElement)
          : undefined;
      const fontFamily =
        style?.getPropertyValue('--pele-font').trim() || style?.fontFamily || undefined;
      const fontFamilyMono = style?.getPropertyValue('--pele-font-mono').trim() || undefined;
      const ret = render(code, {
        idPrefix: this.idPrefix,
        fontFamily,
        fontFamilyMono,
        ...options
      });
      return this.sanitizer.bypassSecurityTrustHtml(ret.svg);
    } catch {
      return '';
    }
  }
}
