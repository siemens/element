/**
 * Copyright (c) Siemens 2016 - 2026
 * SPDX-License-Identifier: MIT
 */
import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';

import { injectSiTranslateService } from './si-translate.inject';
import { getBrowserLanguage, SiTranslateService } from './si-translate.service';

describe('SiNoTranslate', () => {
  let service: SiTranslateService;

  beforeEach(() => {
    service = TestBed.runInInjectionContext(() => injectSiTranslateService());
  });

  it('should translate', () => {
    expect(service.translate('VALUE-1')).toBe('VALUE-1');
  });

  it('should translate multiple keys', () => {
    expect(service.translate(['VALUE-1', 'VALUE-2', 'VALUE-3'])).toEqual({
      'VALUE-1': 'VALUE-1',
      'VALUE-2': 'VALUE-2',
      'VALUE-3': 'VALUE-3'
    });
  });

  it('should translate async', async () => {
    const value = await firstValueFrom(service.translateAsync('VALUE-2'));
    expect(value).toBe('VALUE-2');
  });

  it('should translate sync', () => {
    expect(service.translateSync('VALUE-3')).toBe('VALUE-3');
  });

  it('should translate signal for static keys and params', () => {
    const single = service.translateSignal(
      () => 'Hello {{name}}',
      () => ({ name: 'World' })
    );
    expect(single()).toBe('Hello World');

    const multiple = service.translateSignal(() => ['VALUE-1', 'VALUE-2']);
    expect(multiple()).toEqual({ 'VALUE-1': 'VALUE-1', 'VALUE-2': 'VALUE-2' });

    const emptyArray = service.translateSignal(() => []);
    expect(emptyArray()).toEqual({});

    const emptyKey = service.translateSignal(() => '');
    expect(emptyKey()).toBe('');
  });

  it('should reactively update translateSignal when key or param signals change', () => {
    const key = signal('Hello {{name}}');
    const params = signal<Record<string, unknown>>({ name: 'Alice' });
    const translated = service.translateSignal(key, params);

    expect(translated()).toBe('Hello Alice');

    params.set({ name: 'Bob' });
    expect(translated()).toBe('Hello Bob');

    key.set('Goodbye {{name}}');
    expect(translated()).toBe('Goodbye Bob');
  });

  it('should return language code from different browser locales', () => {
    // Mock different browser languages
    const originalNavigator = window.navigator;

    // Test German
    Object.defineProperty(window, 'navigator', {
      value: { ...originalNavigator, language: 'de-DE' },
      writable: true
    });
    expect(getBrowserLanguage()).toBe('de');

    // Test French
    Object.defineProperty(window, 'navigator', {
      value: { ...originalNavigator, language: 'fr-FR' },
      writable: true
    });
    expect(getBrowserLanguage()).toBe('fr');

    // Restore original navigator
    Object.defineProperty(window, 'navigator', {
      value: originalNavigator,
      writable: true
    });
  });
});
