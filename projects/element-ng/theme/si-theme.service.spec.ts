/**
 * Copyright (c) Siemens 2016 - 2026
 * SPDX-License-Identifier: MIT
 */
import { Component, inject, ViewEncapsulation } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  SiShadowRootDirective,
  provideShadowRootThemeTarget
} from '@siemens/element-ng/shadow-root';
import { firstValueFrom, of, throwError } from 'rxjs';
import { switchMap } from 'rxjs/operators';
import { type Mock, type MockInstance } from 'vitest';

import { SI_THEME_LOCAL_STORAGE_KEY, SiThemeStore } from './si-theme-store';
import { ELEMENT_THEME_NAME, Theme } from './si-theme.model';
import { SiThemeService as TestService } from './si-theme.service';

describe('SiThemeService', () => {
  @Component({
    selector: 'si-test-shadow-theme-host',
    template: '',
    providers: [provideShadowRootThemeTarget()],
    encapsulation: ViewEncapsulation.ShadowDom,
    hostDirectives: [SiShadowRootDirective]
  })
  class ShadowThemeHostComponent {
    readonly themeService = inject(TestService);
  }

  let service: TestService;
  let matchMediaSpy: MockInstance<typeof window.matchMedia>;
  let themeSwitchSpy: Mock;

  const setupTestBed = (prefersDarkColor: boolean = false, store?: Partial<SiThemeStore>): void => {
    document.documentElement.classList.remove('app--dark');
    matchMediaSpy.mockReturnValue({
      matches: prefersDarkColor,
      media: '',
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn()
    } satisfies MediaQueryList);
    TestBed.configureTestingModule({
      providers: [TestService, { provide: SiThemeStore, useValue: store }]
    });
    service = TestBed.inject(TestService);
    service.resolvedColorScheme$.subscribe(themeSwitchSpy);
  };

  // Keep the `using` spy alive for the test body and always restore shared DOM state afterward.
  aroundEach(async runTest => {
    using spy = vi.spyOn(window, 'matchMedia');
    matchMediaSpy = spy;
    const rootClassName = document.documentElement.className;
    try {
      await runTest();
    } finally {
      document.documentElement.className = rootClassName;
      document.querySelectorAll('style[id^="__theme-"]').forEach(style => style.remove());
    }
  });

  beforeEach(() => (themeSwitchSpy = vi.fn()));
  afterEach(() => localStorage.removeItem(SI_THEME_LOCAL_STORAGE_KEY));

  it('should remove its custom and preview theme styles and classes on destroy', () => {
    setupTestBed();
    const unrelatedStyle = document.createElement('style');
    unrelatedStyle.id = '__theme-unrelated';
    document.body.append(unrelatedStyle);
    service.applyTheme({ name: 'first', schemes: { light: {} } });
    service.applyTheme({ name: 'second', schemes: { dark: {} } });
    service.applyTheme({ name: 'second', schemes: { dark: {} } }, undefined, true);
    service.updateProperty('--element-base-0', '#fff', 'light');
    expect(document.querySelectorAll('style[id^="__theme-"]')).toHaveLength(4);

    TestBed.resetTestingModule();

    expect(document.getElementById('__theme-first')).toBeNull();
    expect(document.getElementById('__theme-second')).toBeNull();
    expect(document.getElementById('__theme-__preview')).toBeNull();
    expect(document.getElementById('__theme-unrelated')).toBe(unrelatedStyle);
    expect(document.documentElement.classList).not.toContain('theme-second');
    expect(document.documentElement.classList).not.toContain('theme-__preview');
  });

  describe('with theme type auto', () => {
    it('should set theme to `light` if preferred', () => {
      setupTestBed();
      service.applyThemeType('auto');
      expect(document.documentElement.classList).not.toContain('app--dark');
      expect(themeSwitchSpy).toHaveBeenCalledWith('light');
    });

    it('should set theme to `dark` if preferred', () => {
      setupTestBed(true);
      service.applyThemeType('auto');
      expect(document.documentElement.classList).toContain('app--dark');
      expect(themeSwitchSpy).toHaveBeenCalledWith('dark');
    });
  });

  describe('with fixed theme type values', () => {
    beforeEach(() => setupTestBed());

    it('should not set `app--dark` class on `light` mode', () => {
      service.applyThemeType('light');
      expect(document.documentElement.classList).not.toContain('app--dark');
      expect(themeSwitchSpy).not.toHaveBeenCalled(); // because light is the default
    });

    it('should set `app--dark` class on `dark` mode', () => {
      service.applyThemeType('dark');
      expect(document.documentElement.classList).toContain('app--dark');
      expect(themeSwitchSpy).toHaveBeenCalledWith('dark');
    });
  });

  describe('with a shadow root target', () => {
    it('should apply the color scheme only to the shadow host', () => {
      setupTestBed();
      const fixture = TestBed.createComponent(ShadowThemeHostComponent);

      fixture.componentInstance.themeService.applyThemeType('dark');

      expect(fixture.nativeElement.classList).toContain('app--dark');
      expect(document.documentElement.classList).not.toContain('app--dark');
    });

    it('should add custom theme styles to the shadow root with host selectors', () => {
      setupTestBed();
      const fixture = TestBed.createComponent(ShadowThemeHostComponent);
      const theme: Theme = {
        name: 'example',
        schemes: {
          light: { '--element-base-0': '#fff' },
          dark: { '--element-base-0': '#000' }
        }
      };

      fixture.componentInstance.themeService.applyTheme(theme, 'dark', true);

      const style = fixture.nativeElement.shadowRoot.getElementById('__theme-example');
      expect(fixture.nativeElement.classList).toContain('theme-example');
      expect(style.textContent).toContain(':host(.theme-example)');
      expect(style.textContent).toContain(':host(.theme-example.app--dark)');
      expect(document.getElementById('__theme-example')).toBeNull();
    });
  });

  describe('without custom theme', () => {
    let theme: Theme;
    let store: Record<string, Mock>;

    beforeEach(() => {
      theme = { name: 'example', schemes: { light: {}, dark: {} } };
      store = {
        loadActiveTheme: vi.fn(() => of(undefined)),
        loadThemeNames: vi.fn(() => of([])),
        saveTheme: vi.fn(() => of(true))
      };
    });

    it('setActiveTheme of unknown theme should return false', async () => {
      setupTestBed();
      const result = await firstValueFrom(service.setActiveTheme('any'));
      expect(result).toBe(false);
    });

    it('should initially return undefined as active theme', async () => {
      setupTestBed();
      const result = await firstValueFrom(service.getActiveTheme());
      expect(result).toBeUndefined();
    });

    it('should use element as initial active theme', async () => {
      setupTestBed();
      expect(service.activeThemeName).toBe(ELEMENT_THEME_NAME);
      expect(service.hasTheme(ELEMENT_THEME_NAME)).toBe(true);
      expect(service.themeNames).toHaveLength(1);
      const result = await firstValueFrom(service.getActiveTheme());
      expect(result).toBeUndefined();
    });

    it('getTheme should return element theme by name', async () => {
      setupTestBed();
      const result = await firstValueFrom(service.getTheme(ELEMENT_THEME_NAME));
      expect(result).toBeUndefined();
    });

    it('getTheme should return undefined for unknown theme name', async () => {
      setupTestBed();
      const result = await firstValueFrom(service.getTheme('any'));
      expect(result).toBeUndefined();
    });

    it('addOrUpdateTheme should saveTheme on store', async () => {
      setupTestBed(false, store);
      const result = await firstValueFrom(service.addOrUpdateTheme(theme));
      expect(result).toBe(true);
      expect(store.saveTheme).toHaveBeenCalledTimes(1);
      expect(store.saveTheme).toHaveBeenCalledWith(theme);
    });

    it('addOrUpdateTheme should return false on storage failure', async () => {
      store.saveTheme.mockImplementation(() => of(false));
      setupTestBed(false, store);
      const ok = await firstValueFrom(service.addOrUpdateTheme(theme));
      expect(ok).toBe(false);
    });

    it('addOrUpdateTheme should return error on storage errors', async () => {
      store.saveTheme.mockImplementation(() => throwError(() => 'no network'));
      setupTestBed(false, store);
      await expect(firstValueFrom(service.addOrUpdateTheme(theme))).rejects.toBe('no network');
    });
  });

  describe('with custom active theme', () => {
    let theme: Theme;
    let store: Record<string, Mock>;

    beforeEach(() => {
      theme = { name: 'example', schemes: { light: {}, dark: {} } };
      store = {
        loadActiveTheme: vi.fn(() => of(theme)),
        loadThemeNames: vi.fn(() => of([theme.name])),
        deleteTheme: vi.fn(),
        deactivateTheme: vi.fn(),
        loadTheme: vi.fn(() => of(theme))
      };
    });

    it('getActiveTheme should return other then element', async () => {
      setupTestBed(false, store);
      const result = await firstValueFrom(service.getActiveTheme());
      expect(result).toBeDefined();
      expect(result!.name).toBe('example');
    });

    it('deleteTheme with unknown theme should return false', async () => {
      store.deleteTheme.mockImplementation(() => of(true));
      setupTestBed(false, store);
      const result = await firstValueFrom(service.deleteTheme('any'));
      expect(result).toBe(false);
      expect(store.deleteTheme).not.toHaveBeenCalled();
    });

    it('deleteTheme should call storage deleteTheme', async () => {
      store.deleteTheme.mockImplementation(() => of(true));
      setupTestBed(false, store);
      const result = await firstValueFrom(service.deleteTheme(theme.name));
      expect(result).toBe(true);
      expect(store.deleteTheme).toHaveBeenCalledWith(theme.name);
    });

    it('deleteTheme should return false on storage failures', async () => {
      store.deleteTheme.mockImplementation(() => of(false));
      setupTestBed(false, store);
      const result = await firstValueFrom(service.deleteTheme(theme.name));
      expect(result).toBe(false);
      expect(store.deleteTheme).toHaveBeenCalledWith(theme.name);
    });

    it('deleteTheme should return error on storage errors', async () => {
      store.deleteTheme.mockImplementation(() => throwError(() => 'no network'));
      setupTestBed(false, store);
      await expect(firstValueFrom(service.deleteTheme(theme.name))).rejects.toBe('no network');
    });

    it('setActiveTheme with element should call deactivate theme on storage', async () => {
      store.deactivateTheme.mockImplementation(() => of(true));
      setupTestBed(false, store);
      const result = await firstValueFrom(service.setActiveTheme(ELEMENT_THEME_NAME));
      expect(result).toBe(true);
      expect(store.deactivateTheme).toHaveBeenCalledTimes(1);
    });

    it('setActiveTheme should return false on theme on storage failure', async () => {
      store.deactivateTheme.mockImplementation(() => of(false));
      setupTestBed(false, store);
      expect(service.activeThemeName).toBe('example');
      const result = await firstValueFrom(service.setActiveTheme(ELEMENT_THEME_NAME));
      expect(result).toBe(false);
      expect(store.deactivateTheme).toHaveBeenCalledTimes(1);
    });
  });

  describe('with custom inactive theme', () => {
    let theme: Theme;
    let store: Record<string, Mock>;

    beforeEach(() => {
      theme = { name: 'example', schemes: { light: {}, dark: {} } };
      store = {
        loadActiveTheme: vi.fn(() => of(undefined)),
        loadThemeNames: vi.fn(() => of([theme.name])),
        activateTheme: vi.fn(() => of(true)),
        loadTheme: vi.fn(() => of(theme))
      };

      setupTestBed(false, store);
    });

    it('getTheme should return cached theme on second call', async () => {
      const result = await firstValueFrom(
        service.getTheme('example').pipe(switchMap(() => service.getTheme('example')))
      );
      expect(result).toBeDefined();
      expect(result!.name).toBe('example');
      expect(store.loadTheme).toHaveBeenCalledTimes(1);
    });

    it('getTheme should load theme from store', async () => {
      const result = await firstValueFrom(service.getTheme('example'));
      expect(result).toBeDefined();
      expect(result!.name).toBe('example');
    });

    it('setActiveTheme should invoke activateTheme on store', async () => {
      const result = await firstValueFrom(service.setActiveTheme(theme.name));
      expect(result).toBe(true);
      expect(store.activateTheme).toHaveBeenCalledTimes(1);
    });

    it('setActiveTheme of current active theme should return true', async () => {
      const result = await firstValueFrom(service.setActiveTheme(ELEMENT_THEME_NAME));
      expect(result).toBe(true);
      expect(store.activateTheme).toHaveBeenCalledTimes(0);
    });
  });
});
