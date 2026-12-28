/**
 * Copyright (c) Siemens 2016 - 2026
 * SPDX-License-Identifier: MIT
 */
import { Component, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, RouterLink, RouterOutlet } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import {
  SiApplicationHeaderComponent,
  SiHeaderActionItemComponent,
  SiHeaderActionsDirective,
  SiHeaderBrandDirective,
  SiHeaderLogoDirective
} from '@siemens/element-ng/application-header';
import { NavbarVerticalItem, SiNavbarVerticalComponent } from '@siemens/element-ng/navbar-vertical';
import { injectIsDarkTheme, SiThemeService } from '@siemens/element-ng/theme';

@Component({
  selector: 'app-root',
  imports: [
    SiNavbarVerticalComponent,
    RouterOutlet,
    SiApplicationHeaderComponent,
    RouterLink,
    SiHeaderActionItemComponent,
    SiHeaderActionsDirective,
    SiHeaderBrandDirective,
    SiHeaderLogoDirective
  ],
  templateUrl: './app.component.html'
})
export class AppComponent implements OnInit {
  menuItems: NavbarVerticalItem[] = [
    { type: 'router-link', label: 'Dashboard', routerLink: 'dashboard' },
    { type: 'router-link', label: 'Custom Catalog', routerLink: 'custom-catalog' },
    { type: 'router-link', label: 'Fixed Widgets', routerLink: 'fixed-widgets' },
    { type: 'router-link', label: 'Routed Dashboard 1', routerLink: 'routed-dashboard/1' },
    { type: 'router-link', label: 'Routed Dashboard 2', routerLink: 'routed-dashboard/2' }
  ];

  collapsed = false;
  protected readonly isDark = injectIsDarkTheme();
  readonly currentLang = signal('en');

  private translate = inject(TranslateService);
  private themeService = inject(SiThemeService);
  private route = inject(ActivatedRoute);

  constructor() {
    this.route.queryParams.subscribe(params => {
      this.themeService.applyThemeType(params.theme);
    });
    if (navigator.webdriver) {
      this.collapsed = true;
    }
  }

  ngOnInit(): void {
    this.translate.setFallbackLang('en');
    const browserLang = this.translate.getBrowserLang() ?? 'en';
    const lang = browserLang.startsWith('de') ? 'de' : 'en';
    this.currentLang.set(lang);
    this.translate.use(lang);
  }

  toggleDark(): void {
    this.themeService.applyThemeType(this.isDark() ? 'light' : 'dark');
  }

  switchLanguage(): void {
    const newLang = this.currentLang() === 'en' ? 'de' : 'en';
    this.currentLang.set(newLang);
    this.translate.use(newLang);
  }
}
