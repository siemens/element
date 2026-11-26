/**
 * Copyright (c) Siemens 2016 - 2026
 * SPDX-License-Identifier: MIT
 */
import { inputBinding, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { type BadgeType, SiBadgeComponent } from './si-badge.component';

describe('SiBadgeComponent', () => {
  it('renders primary and secondary badge variants', async () => {
    const type = signal<BadgeType>('primary');
    const fixture = TestBed.createComponent(SiBadgeComponent, {
      bindings: [inputBinding('type', type)]
    });
    await fixture.whenStable();

    const badge = fixture.nativeElement as HTMLElement;
    expect(badge).toHaveClass('bg-primary');
    expect(badge).not.toHaveClass('bg-secondary');

    type.set('secondary');
    await fixture.whenStable();
    expect(badge).toHaveClass('bg-secondary');
    expect(badge).not.toHaveClass('bg-primary');
  });
});
