/**
 * Copyright (c) Siemens 2016 - 2026
 * SPDX-License-Identifier: MIT
 */
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { page } from 'vitest/browser';

import { SiMarkdownComponent } from '../../si-markdown.component';

describe('SiMarkdownCodeComponent', () => {
  let fixture: ComponentFixture<SiMarkdownComponent>;
  let element: HTMLElement;

  beforeEach(() => {
    fixture = TestBed.createComponent(SiMarkdownComponent);
    element = fixture.nativeElement;
  });

  afterEach(() => vi.useRealTimers());

  it('shows the copy tooltip on keyboard focus', async () => {
    fixture.componentRef.setInput('markdown', '```typescript\nconst answer = 42;\n```');
    await fixture.whenStable();

    const copy = page.elementLocator(element).getByRole('button', { name: 'Copy code' });
    await expect.element(copy).toBeVisible();
    const button = copy.element();
    using matches = vi.spyOn(button, 'matches');
    matches.mockImplementation(selector => selector === ':focus-visible');
    button.dispatchEvent(new FocusEvent('focus'));
    await fixture.whenStable();

    await expect.element(page.getByRole('tooltip', { name: 'Copy code' })).toBeVisible();
  });

  it('renders a fenced code block without a highlighter', async () => {
    fixture.componentRef.setInput('markdown', '```typescript\nconst answer = 42;\n```');
    await fixture.whenStable();
    await expect.poll(() => element.querySelector('si-markdown-code')).toBeInTheDocument();

    const codeBlock = element.querySelector('si-markdown-code');

    expect(codeBlock).toHaveClass('d-flex', 'flex-column');
    expect(codeBlock?.querySelector('.code-language')).toHaveTextContent('typescript');
    expect(codeBlock?.querySelector('pre code')).toHaveTextContent('const answer = 42;');
  });

  it('shows a copied confirmation for 1.5 seconds after copying the code block content', async () => {
    vi.useFakeTimers();
    using writeText = vi.spyOn(navigator.clipboard, 'writeText').mockResolvedValue();
    fixture.componentRef.setInput('markdown', '```typescript\nconst answer = 42;\n```');
    fixture.detectChanges();
    await vi.runAllTimersAsync();
    await fixture.whenStable();

    const copyButton = element.querySelector('si-markdown-code button') as HTMLButtonElement;
    copyButton.click();
    await Promise.resolve();
    fixture.detectChanges();

    const copied = element.querySelector<HTMLElement>('si-markdown-code .copied');
    expect(writeText).toHaveBeenCalledWith('const answer = 42;');
    expect(copied).toHaveTextContent('Copied');

    await vi.advanceTimersByTimeAsync(1500);
    fixture.detectChanges();

    const restoredCopyButton = element.querySelector('si-markdown-code button');

    expect(restoredCopyButton).toHaveAccessibleName('Copy code');
  });

  it('cancels the copied confirmation timeout when destroyed', async () => {
    vi.useFakeTimers();
    using clearTimeoutSpy = vi.spyOn(globalThis, 'clearTimeout');
    using writeText = vi.spyOn(navigator.clipboard, 'writeText').mockResolvedValue();
    fixture.componentRef.setInput('markdown', '```typescript\nconst answer = 42;\n```');
    fixture.detectChanges();
    await vi.runAllTimersAsync();
    await fixture.whenStable();

    using setTimeoutSpy = vi.spyOn(globalThis, 'setTimeout');

    const copyButton = element.querySelector('si-markdown-code button') as HTMLButtonElement;
    copyButton.click();
    await Promise.resolve();
    const copyTimeout = setTimeoutSpy.mock.results.at(-1)?.value;

    fixture.destroy();

    expect(writeText).toHaveBeenCalled();
    expect(clearTimeoutSpy).toHaveBeenCalledWith(copyTimeout);
  });
});
