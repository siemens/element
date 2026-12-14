/**
 * Copyright (c) Siemens 2016 - 2026
 * SPDX-License-Identifier: MIT
 */
import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { page } from 'vitest/browser';

import { SiNavbarVerticalItemComponent } from './si-navbar-vertical-item.component';
import { SI_NAVBAR_VERTICAL } from './si-navbar-vertical.provider';

@Component({
  imports: [SiNavbarVerticalItemComponent],
  template: `<a [si-navbar-vertical-item]="item">A long navigation label for testing</a>`
})
class TestHostComponent {
  readonly item = { type: 'link' as const, label: 'Unused', href: '#' };
}

describe('vertical navbar item tooltip', () => {
  const collapsed = signal(false);

  beforeEach(() => {
    vi.useFakeTimers();
    vi.setTimerTickMode('nextTimerAsync');
    collapsed.set(false);
    TestBed.configureTestingModule({
      providers: [
        {
          provide: SI_NAVBAR_VERTICAL,
          useValue: { collapsed, textOnly: signal(false), itemTriggered: vi.fn() }
        }
      ]
    });
  });

  afterEach(() => vi.useRealTimers());

  it('shows projected text on hover only while it is truncated', async () => {
    const fixture = TestBed.createComponent(TestHostComponent);
    await fixture.whenStable();
    const link = fixture.nativeElement.querySelector('a') as HTMLAnchorElement;
    const title = link.querySelector('.item-title') as HTMLElement;
    title.style.width = '50px';

    link.dispatchEvent(new MouseEvent('mouseenter'));
    await vi.advanceTimersByTimeAsync(500);
    await fixture.whenStable();
    await expect
      .element(page.getByRole('tooltip'))
      .toHaveTextContent('A long navigation label for testing');

    document.dispatchEvent(new MouseEvent('mouseleave'));
    title.style.width = '1000px';
    link.dispatchEvent(new MouseEvent('mouseenter'));
    await vi.advanceTimersByTimeAsync(500);
    await fixture.whenStable();
    await expect.element(page.getByRole('tooltip')).not.toBeInTheDocument();
  });

  it('shows the label when collapsed even when it fits', async () => {
    collapsed.set(true);
    const fixture = TestBed.createComponent(TestHostComponent);
    await fixture.whenStable();
    const link = fixture.nativeElement.querySelector('a') as HTMLAnchorElement;
    link.dispatchEvent(new MouseEvent('mouseenter'));
    await vi.advanceTimersByTimeAsync(500);
    await fixture.whenStable();
    await expect
      .element(page.getByRole('tooltip'))
      .toHaveTextContent('A long navigation label for testing');
  });
});
