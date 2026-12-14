/**
 * Copyright (c) Siemens 2016 - 2026
 * SPDX-License-Identifier: MIT
 */
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SiMarkdownOptions } from '../../si-markdown-options';
import { SiMarkdownComponent } from '../../si-markdown.component';
import { siMarkdownMermaidPele } from './si-markdown-mermaid-pele.extension';

describe('SiMarkdownMermaidPeleComponent', () => {
  let fixture: ComponentFixture<SiMarkdownComponent>;
  let element: HTMLElement;

  beforeEach(() => {
    fixture = TestBed.createComponent(SiMarkdownComponent);
    element = fixture.nativeElement;
  });

  it('renders a Mermaid fenced code block when the extension is installed', async () => {
    fixture.componentRef.setInput(
      'options',
      new SiMarkdownOptions().installExtension(siMarkdownMermaidPele())
    );
    fixture.componentRef.setInput('markdown', '```mermaid\ngraph TD\n  Start --> End\n```');
    await fixture.whenStable();

    await vi.waitFor(() => {
      expect(element.querySelector('si-markdown-mermaid-pele svg')).not.toBeNull();
    });

    const mermaid = element.querySelector('si-markdown-mermaid-pele');

    expect(mermaid).not.toBeNull();
    expect(mermaid?.querySelector('svg')).toMatchTextContent(/Start.*End/);
    expect(element.querySelector('si-markdown-code')).toBeNull();
  });

  it('renders nothing for invalid Mermaid syntax', async () => {
    fixture.componentRef.setInput(
      'options',
      new SiMarkdownOptions().installExtension(siMarkdownMermaidPele())
    );
    fixture.componentRef.setInput('markdown', '```mermaid\nnot a valid diagram\n```');
    await fixture.whenStable();

    await vi.waitFor(() => {
      expect(element.querySelector('si-markdown-mermaid-pele')).not.toBeNull();
    });

    const mermaid = element.querySelector('si-markdown-mermaid-pele');

    expect(mermaid?.querySelector('svg')).toBeNull();
  });

  it('passes RenderOptions to Pele', async () => {
    fixture.componentRef.setInput(
      'options',
      new SiMarkdownOptions().installExtension(siMarkdownMermaidPele({ links: false }))
    );
    fixture.componentRef.setInput(
      'markdown',
      '```mermaid\nflowchart LR\n  A --> B\n  click A "https://example.com"\n```'
    );
    await fixture.whenStable();

    await vi.waitFor(() => {
      expect(element.querySelector('si-markdown-mermaid-pele svg')).not.toBeNull();
    });

    const svg = element.querySelector('si-markdown-mermaid-pele svg');

    expect(svg?.querySelector('a')).toBeNull();
  });
});
