/**
 * Copyright (c) Siemens 2016 - 2026
 * SPDX-License-Identifier: MIT
 */
import { computed, isDevMode, isSignal, Signal, signal, WritableSignal } from '@angular/core';
import { MissingTranslationHandler, TranslateService } from '@ngx-translate/core';
import { SiTranslateService, TranslationResult } from '@siemens/element-translate-ng/translate';
import { merge, Observable, of } from 'rxjs';
import { map } from 'rxjs/operators';

import { SiMissingTranslateService } from './si-missing-translate.service';

/**
 * {@link SiTranslateService} wrapper around ngx-translate
 *
 * @internal
 */
export class SiTranslateNgxTService extends SiTranslateService {
  private ngxTranslateService: TranslateService;
  private readonly fallbackTranslations?: SiMissingTranslateService;
  private readonly translationVersion?: WritableSignal<number>;

  constructor(
    ngxTranslateService: TranslateService,
    missingTranslateHandler: MissingTranslationHandler | null
  ) {
    super();
    this.ngxTranslateService = ngxTranslateService;
    if (missingTranslateHandler instanceof SiMissingTranslateService) {
      this.fallbackTranslations = missingTranslateHandler;
    } else if (isDevMode()) {
      console.warn(
        'SiMissingTranslateService not provided as missingTranslateHandler, default translations will not work.'
      );
    }

    const translationChanges = merge(
      this.ngxTranslateService.onTranslationChange,
      this.ngxTranslateService.onLangChange
    );
    this.translationChange$ = translationChanges.pipe(map(() => {}));

    if (typeof this.ngxTranslateService.translate !== 'function') {
      const translationVersion = signal(0);
      this.translationVersion = translationVersion;
      merge(translationChanges, this.ngxTranslateService.onFallbackLangChange).subscribe(() => {
        translationVersion.update(version => version + 1);
      });
    }
  }

  override get currentLanguage(): string | null {
    // Ensure that @ngx-translate/core@17 is still supported
    return isSignal(this.ngxTranslateService.currentLang)
      ? this.ngxTranslateService.currentLang()
      : this.ngxTranslateService.currentLang;
  }

  override get availableLanguages(): readonly string[] {
    return this.ngxTranslateService.getLangs();
  }

  override set availableLanguages(languages: string[]) {
    this.ngxTranslateService.addLangs(languages);
  }

  override setCurrentLanguage(lang: string): Observable<void> {
    this.setDocumentLanguage(lang);
    return this.ngxTranslateService.use(lang).pipe(map(() => {}));
  }

  override getDefaultLanguage(): string | null {
    return this.ngxTranslateService.getFallbackLang();
  }

  override setDefaultLanguage(lang: string): void {
    this.setDocumentLanguage(lang);
    this.ngxTranslateService.setFallbackLang(lang);
  }

  override translate<T extends string | string[]>(
    keys: T,
    params?: Record<string, unknown>
  ): Observable<TranslationResult<T>> | TranslationResult<T> {
    if (Array.isArray(keys) && !keys.length) {
      return of({} as TranslationResult<T>);
    }
    return this.ngxTranslateService.stream(keys, params);
  }

  override translateAsync<T extends string | string[]>(
    keys: T,
    params?: Record<string, unknown>
  ): Observable<TranslationResult<T>> {
    if (Array.isArray(keys) && !keys.length) {
      return of({} as TranslationResult<T>);
    }
    return this.ngxTranslateService.stream(keys, params);
  }

  override translateSync<T extends string | string[]>(
    keys: T,
    params?: Record<string, unknown>
  ): TranslationResult<T> {
    if (Array.isArray(keys) && !keys.length) {
      return {} as TranslationResult<T>;
    }
    return this.ngxTranslateService.instant(keys, params);
  }

  override translateSignal<T extends string | string[]>(
    keys: () => T,
    params?: () => Record<string, unknown> | undefined
  ): Signal<TranslationResult<T>> {
    // Ensure that @ngx-translate/core@17 is still supported
    if (typeof this.ngxTranslateService.translate === 'function') {
      const currentKeys = computed(keys);
      const translated = this.ngxTranslateService.translate(currentKeys, params);
      return computed(() => {
        const keyValues = currentKeys();
        if (Array.isArray(keyValues) && !keyValues.length) {
          return {} as TranslationResult<T>;
        }
        return translated() as TranslationResult<T>;
      });
    }
    const version = this.translationVersion!;

    return computed(() => {
      version();
      return this.translateSync(keys(), params?.());
    });
  }

  override setTranslation(key: string, value: string): void {
    this.fallbackTranslations?.setTranslation(key, value);
  }
}
