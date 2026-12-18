/**
 * Copyright (c) Siemens 2016 - 2026
 * SPDX-License-Identifier: MIT
 */
import { LiveAnnouncer } from '@angular/cdk/a11y';
import { NgTemplateOutlet } from '@angular/common';
import {
  AfterViewInit,
  Component,
  ComponentRef,
  computed,
  DestroyRef,
  ElementRef,
  EnvironmentInjector,
  inject,
  Injector,
  input,
  InputSignalWithTransform,
  isSignal,
  OnChanges,
  output,
  runInInjectionContext,
  signal,
  SimpleChanges,
  TemplateRef,
  viewChild,
  ViewContainerRef
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { elementApps } from '@siemens/element-icons';
import { SiActionDialogService } from '@siemens/element-ng/action-modal';
// We need one import from the main entry.
// Otherwise, module federation is confused.
// I don't know why.
import type { MenuItem as MenuItemLegacy } from '@siemens/element-ng/common';
import { ContentActionBarMainItem, ViewType } from '@siemens/element-ng/content-action-bar';
import { SiDashboardCardComponent } from '@siemens/element-ng/dashboard';
import { SiEmptyStateComponent } from '@siemens/element-ng/empty-state';
import { addIcons, SiIconComponent } from '@siemens/element-ng/icon';
import { MenuItem } from '@siemens/element-ng/menu';
import {
  injectSiTranslateService,
  SiTranslatePipe,
  t
} from '@siemens/element-translate-ng/translate';
import { GridStack, GridItemHTMLElement, GridStackNode } from 'gridstack';
import { first } from 'rxjs';

import {
  WidgetComponentFactory,
  WidgetConfig,
  WidgetConfigEvent,
  WidgetInstance,
  WidgetSlotTargets
} from '../../model/widgets.model';
import { setupWidgetInstance } from '../../widget-loader';

type InputValueType<T> =
  T extends InputSignalWithTransform<infer _T, infer TransformT> ? TransformT : never;

type DashboardCardInputKeys = {
  [
    K in keyof SiDashboardCardComponent
  ]: SiDashboardCardComponent[K] extends InputSignalWithTransform<infer _T, infer _TransformT>
    ? K
    : never;
}[keyof SiDashboardCardComponent];

/**
 * Exhaustive input contract for {@link SiDashboardCardComponent} (including
 * inherited inputs and models from `SiCardComponent` and `SiCardBaseDirective`).
 *
 * Every input must either be wired in `cardInputs` or explicitly set to `null`
 * (with a comment explaining why it is omitted). Adding a new input/model to
 * `SiDashboardCardComponent` or leaving a removed key here fails compilation.
 */
type DashboardCardBoundInputs = {
  [K in DashboardCardInputKeys]: InputValueType<SiDashboardCardComponent[K]> | null;
};

@Component({
  selector: 'si-widget-host',
  imports: [
    SiDashboardCardComponent,
    SiEmptyStateComponent,
    NgTemplateOutlet,
    SiTranslatePipe,
    SiIconComponent
  ],
  templateUrl: './si-widget-host.component.html',
  styleUrl: './si-widget-host.component.scss',
  host: {
    class: 'grid-stack-item',
    // In non-edit mode, expose each widget as a labeled list item so screen
    // readers group the widgets and let users jump between them. In edit mode
    // the inner card carries the interactive `application` role instead.
    '[attr.role]': "editable() ? null : 'listitem'",
    '[attr.aria-roledescription]': "editable() ? null : 'widget'",
    '[attr.aria-label]': 'editable() || !widgetAriaLabel() ? null : widgetAriaLabel()'
  }
})
export class SiWidgetHostComponent implements AfterViewInit, OnChanges {
  private readonly siModal = inject(SiActionDialogService);
  private readonly injector = inject(Injector);
  private readonly envInjector = inject(EnvironmentInjector);
  private readonly destroyRef = inject(DestroyRef);
  private readonly translateService = injectSiTranslateService();
  private readonly liveAnnouncer = inject(LiveAnnouncer);
  private readonly elementAppsIcon = addIcons({ elementApps }).elementApps;
  /** @internal */
  readonly elementRef = inject<ElementRef<GridItemHTMLElement>>(ElementRef).nativeElement;

  /** @defaultValue false */
  readonly keyboardActive = signal(false);

  readonly widgetConfig = input.required<WidgetConfig>();
  readonly grid = input<GridStack>();

  /**
   * The component factory for this widget's type.
   */
  readonly componentFactory = input<WidgetComponentFactory>();

  /**
   * Icon for the widget, displayed in the configuration placeholder.
   *
   * @defaultValue this.elementAppsIcon
   */
  readonly widgetIcon = input<string>();

  /**
   * Sets the widget host into editable mode.
   *
   * @defaultValue false
   */
  readonly editable = input(false);

  readonly remove = output<string>();
  readonly edit = output<WidgetConfig>();
  readonly gridEvent = output<Event>();

  readonly card = viewChild.required<SiDashboardCardComponent>('card');

  readonly widgetHost = viewChild.required('widgetHost', { read: ViewContainerRef });
  private readonly widgetFooterHost =
    viewChild.required<ElementRef<HTMLElement>>('widgetFooterHost');

  protected labelEdit = t(() => $localize`:@@DASHBOARD.WIDGET.EDIT:Edit`);
  protected labelRemove = t(() => $localize`:@@DASHBOARD.WIDGET.REMOVE:Remove`);
  protected labelSetup = t(() => $localize`:@@DASHBOARD.WIDGET.SETUP:Setup required`);
  protected labelSetupMessage = t(
    () => $localize`:@@DASHBOARD.WIDGET.SETUP_MESSAGE:Edit widget to display data`
  );
  protected labelExpand = t(() => $localize`:@@DASHBOARD.WIDGET.EXPAND:Expand`);
  protected labelRestore = t(() => $localize`:@@DASHBOARD.WIDGET.RESTORE:Restore`);
  protected labelDialogMessage = t(
    () =>
      $localize`:@@DASHBOARD.REMOVE_WIDGET_CONFIRMATION_DIALOG.MESSAGE:Do you really want to remove the widget?`
  );
  protected labelDialogHeading = t(
    () => $localize`:@@DASHBOARD.REMOVE_WIDGET_CONFIRMATION_DIALOG.HEADING:Remove widget`
  );
  protected labelDialogRemove = t(
    () => $localize`:@@DASHBOARD.REMOVE_WIDGET_CONFIRMATION_DIALOG.REMOVE:Remove`
  );
  protected labelDialogCancel = t(
    () => $localize`:@@DASHBOARD.REMOVE_WIDGET_CONFIRMATION_DIALOG.CANCEL:Cancel`
  );
  private a11yWidgetMovedMessage = t(
    () => $localize`:@@DASHBOARD.WIDGET.A11Y.MOVED:Widget moved to column {{column}}, row {{row}}.`
  );
  private a11yWidgetResizedMessage = t(
    () =>
      $localize`:@@DASHBOARD.WIDGET.A11Y.RESIZED:Widget resized to {{columns}} columns wide, {{rows}} rows tall.`
  );
  private a11yWidgetActivatedMessage = t(
    () =>
      $localize`:@@DASHBOARD.WIDGET.A11Y.ACTIVATED:Widget activated. Use arrow keys to move, Shift+arrow keys to resize, Escape to exit.`
  );
  private a11yWidgetDeactivatedMessage = t(
    () => $localize`:@@DASHBOARD.WIDGET.A11Y.DEACTIVATED:Widget deactivated.`
  );
  protected a11yWidgetDescription = t(
    () =>
      $localize`:@@DASHBOARD.WIDGET.A11Y.DESCRIPTION:Press Enter or Space to activate. Then use arrow keys to move, Shift+arrow keys to resize, Escape to exit.`
  );
  protected readonly widgetAriaLabel = computed(() => {
    const widgetHeading = this.widgetConfig().heading;
    if (widgetHeading) {
      return this.translateService.translateSync(widgetHeading);
    }
    return null;
  });
  protected readonly emptyStateIcon = computed(() => this.widgetIcon() ?? this.elementAppsIcon);

  widgetInstance?: WidgetInstance;
  widgetRef?: ComponentRef<WidgetInstance>;
  private attaching = false;
  /** @defaultValue [] */
  protected readonly primaryActions = signal<(MenuItemLegacy | ContentActionBarMainItem)[]>([]);
  /** @defaultValue [] */
  protected readonly secondaryActions = signal<(MenuItemLegacy | MenuItem)[]>([]);
  /** @defaultValue 'expanded' */
  protected readonly actionBarViewType = signal<ViewType>('expanded');
  /** @defaultValue [] */
  private readonly editablePrimaryActions = signal<(MenuItemLegacy | ContentActionBarMainItem)[]>(
    []
  );
  /** @defaultValue [] */
  private readonly editableSecondaryActions = signal<(MenuItemLegacy | MenuItem)[]>([]);

  /**
   * @defaultValue
   * ```
   * {
   *   type: 'action',
   *   label: this.labelEdit,
   *   icon: 'element-edit',
   *   iconOnly: true,
   *   action: () => this.onEdit()
   * }
   * ```
   */
  private readonly editAction: ContentActionBarMainItem = {
    type: 'action',
    label: this.labelEdit,
    icon: 'element-edit',
    iconOnly: true,
    action: () => this.onEdit()
  };
  /**
   * @defaultValue
   * ```
   * {
   *   type: 'action',
   *   label: this.labelRemove,
   *   icon: 'element-delete',
   *   iconOnly: true,
   *   action: () => this.onRemove()
   * }
   * ```
   */
  removeAction: ContentActionBarMainItem = {
    type: 'action',
    label: this.labelRemove,
    icon: 'element-delete',
    iconOnly: true,
    action: () => this.onRemove()
  };
  protected readonly widgetInstanceFooter = signal<TemplateRef<unknown> | undefined>(undefined);

  protected readonly accentLine = computed(() => {
    const { accentLine } = this.widgetConfig();
    return accentLine && !this.setupPending() ? 'accent-' + accentLine : '';
  });
  protected readonly setupPending = computed(() => !!this.widgetConfig().setupPending);
  protected readonly headingIconName = computed(() => {
    const icon = this.widgetConfig().headingIcon;
    return typeof icon === 'string' ? icon : icon && Object.keys(icon)[0];
  });
  protected readonly cardInputs = computed(() => {
    const config = this.widgetConfig();
    const image = config.image;
    return {
      heading: config.heading,
      subHeading: config.subHeading,
      imgSrc: !this.setupPending() ? image?.src : '',
      imgAlt: image?.alt,
      imgDir: image?.dir,
      imgObjectFit: image?.objectFit,
      imgObjectPosition: image?.objectPosition,
      primaryActions: this.primaryActions(),
      secondaryActions: this.secondaryActions(),
      actionBarViewType: this.actionBarViewType(),
      restoreText: this.labelRestore,
      expandText: this.labelExpand,
      enableExpandInteraction: config.expandable,
      // Intentionally not wired:
      // Widgets create their own action callbacks in WidgetInstance / WidgetConfigEvent.
      actionParam: null,
      // Action bar title/tooltip is handled internally by SiDashboardCardComponent for expand/restore.
      actionBarTitle: null,
      // Flexible dashboard owns toolbar/menubar visibility rather than per-widget configuration.
      showMenubar: null
    } satisfies DashboardCardBoundInputs;
  });

  private moveInProgress = false;

  ngOnChanges(changes: SimpleChanges<this>): void {
    if (changes.widgetConfig) {
      const headingIcon = this.widgetConfig().headingIcon;
      if (headingIcon && typeof headingIcon !== 'string') {
        runInInjectionContext(this.injector, () => addIcons(headingIcon));
      }
      const options = {
        ...this.widgetConfig(),
        w: this.widgetConfig().width,
        h: this.widgetConfig().height,
        x: this.widgetConfig().x,
        y: this.widgetConfig().y,
        minW: this.widgetConfig().minWidth,
        minH: this.widgetConfig().minHeight
      };
      if (!changes.widgetConfig.firstChange) {
        this.grid()?.update(this.elementRef, options);
      } else {
        this.grid()?.makeWidget(this.elementRef, options);
      }
    }
    if (changes.componentFactory && !changes.componentFactory.firstChange) {
      this.detachWidgetInstance();
      this.syncWidgetAttachment();
    }

    if (changes.widgetConfig && !changes.widgetConfig.firstChange) {
      this.syncWidgetAttachment();
      if (this.widgetRef) {
        if (isSignal(this.widgetRef.instance.config)) {
          this.widgetRef.setInput('config', this.widgetConfig());
        } else {
          this.widgetRef.instance.config = this.widgetConfig();
        }
      }
    }

    if (changes.editable && !changes.editable.firstChange) {
      this.setupEditable(this.editable());
    }
  }

  ngAfterViewInit(): void {
    this.syncWidgetAttachment();
  }

  private syncWidgetAttachment(): void {
    if (this.widgetConfig().setupPending) {
      this.detachWidgetInstance();
      this.setupEditable(this.editable());
      return;
    }

    if (!this.widgetRef) {
      this.attachWidgetInstance();
    }
  }

  protected onToggleActive(event: Event): void {
    if (!this.editable() || this.card().isExpanded() || event.target !== event.currentTarget) {
      return;
    }
    event.preventDefault();
    const active = !this.keyboardActive();
    this.keyboardActive.set(active);
    this.announceTranslated(
      active ? this.a11yWidgetActivatedMessage : this.a11yWidgetDeactivatedMessage,
      {}
    );
  }

  protected onDeactivate(event: Event): void {
    if (!this.keyboardActive()) {
      return;
    }
    event.preventDefault();
    this.keyboardActive.set(false);
    this.announceTranslated(this.a11yWidgetDeactivatedMessage, {});
  }

  protected onFocusOut(): void {
    if (this.keyboardActive() && !this.moveInProgress) {
      this.keyboardActive.set(false);
    }
  }

  protected onArrowKey(event: Event): void {
    if (!this.keyboardActive()) {
      return;
    }

    const el = this.elementRef;
    const node = el?.gridstackNode;
    if (!node?.grid) {
      return;
    }

    const keyEvent = event as KeyboardEvent;
    this.moveInProgress = true;
    if (keyEvent.shiftKey) {
      this.handleResize(keyEvent, node);
    } else {
      this.handleMove(keyEvent, node);
    }
    this.card().element.nativeElement.focus();
    this.moveInProgress = false;
  }

  private handleResize(event: KeyboardEvent, node: GridStackNode): void {
    const el = this.elementRef;
    let { w, h } = node;
    switch (event.key) {
      case 'ArrowRight':
        w = (w ?? 1) + 1;
        break;
      case 'ArrowLeft':
        w = Math.max(node.minW ?? 1, (w ?? 1) - 1);
        break;
      case 'ArrowDown':
        h = (h ?? 1) + 1;
        break;
      case 'ArrowUp':
        h = Math.max(node.minH ?? 1, (h ?? 1) - 1);
        break;
      default:
        return;
    }
    if (w === node.w && h === node.h) {
      return;
    }
    event.preventDefault();
    const grid = node.grid;
    grid!.update(el, { w, h });
    this.gridEvent.emit(new Event('resizestop'));
    this.announceTranslated(this.a11yWidgetResizedMessage, { columns: w, rows: h });
  }

  private handleMove(event: KeyboardEvent, node: GridStackNode): void {
    const el = this.elementRef;
    const { x, y } = node;
    const grid = node.grid;
    let newX = x ?? 0;
    let newY = y ?? 0;

    switch (event.key) {
      case 'ArrowRight':
        do {
          newX++;
          grid!.update(el, { x: newX, y });
        } while (node.x === x && newX < grid!.getColumn());
        break;
      case 'ArrowLeft':
        if (newX <= 0) {
          break;
        }
        do {
          newX--;
          grid!.update(el, { x: newX, y });
        } while (node.x === x && newX > 0);
        break;
      case 'ArrowDown':
        do {
          newY++;
          grid!.update(el, { x, y: newY });
        } while (node.y === y && newY < grid!.getRow());
        break;
      case 'ArrowUp':
        if (newY <= 0) {
          break;
        }
        do {
          newY--;
          grid!.update(el, { x, y: newY });
        } while (node.y === y && newY > 0);
        break;
      default:
        return;
    }
    event.preventDefault();
    this.gridEvent.emit(new Event('dragstop'));
    this.scrollIntoViewAfterTransition(el);
    this.announceTranslated(this.a11yWidgetMovedMessage, {
      column: (node.x ?? 0) + 1,
      row: (node.y ?? 0) + 1
    });
  }

  private scrollIntoViewAfterTransition(el: HTMLElement): void {
    const onEnd = (): void => {
      el.removeEventListener('transitionend', onEnd);
      el.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    };
    el.addEventListener('transitionend', onEnd, { once: true });
  }

  private announce(message: string): void {
    this.liveAnnouncer.announce(message, 'assertive');
  }

  private announceTranslated(message: string, params: Record<string, unknown>): void {
    this.translateService
      .translateAsync(message, params)
      .pipe(first())
      .subscribe(msg => this.announce(msg));
  }

  private attachWidgetInstance(): void {
    if (this.widgetRef || this.attaching) {
      return;
    }

    const componentFactory = this.componentFactory();
    if (componentFactory) {
      this.attaching = true;
      setupWidgetInstance(
        componentFactory,
        this.widgetHost(),
        this.injector,
        this.envInjector
      ).subscribe({
        next: (widgetRef: ComponentRef<WidgetInstance>) => {
          this.attaching = false;
          this.widgetInstance = widgetRef.instance;
          this.widgetRef = widgetRef;
          const widgetSlots: WidgetSlotTargets = {
            footer: this.widgetFooterHost().nativeElement
          };
          if (isSignal(this.widgetInstance.widgetSlots)) {
            this.widgetRef.setInput('widgetSlots', widgetSlots);
          } else {
            this.widgetInstance.widgetSlots = widgetSlots;
          }
          if (this.widgetInstance.configChange) {
            // Note: setTimeout is needed to prevent ExpressionChangedAfterItHasBeenCheckedError
            // on web component, who pushes their configuration through an event after being attached
            // to the DOM.
            this.widgetInstance.configChange
              .pipe(takeUntilDestroyed(this.destroyRef))
              .subscribe(event => setTimeout(() => this.setupEditable(this.editable(), event)));
          }
          if (isSignal(this.widgetInstance.config)) {
            this.widgetRef.setInput('config', this.widgetConfig());
          } else {
            this.widgetInstance.config = this.widgetConfig();
          }
          this.widgetInstanceFooter.set(this.widgetInstance.footer);
          this.setupEditable(this.editable());
        },
        error: error => {
          this.attaching = false;
          console.error('Error: ', error);
        }
      });
    } else {
      console.error(`Cannot find widget with id ${this.widgetConfig().widgetId}`);
    }
  }

  private detachWidgetInstance(): void {
    this.widgetRef?.destroy();
    this.widgetRef = undefined;
    this.widgetInstance = undefined;
    this.widgetInstanceFooter.set(undefined);
    this.widgetFooterHost().nativeElement.replaceChildren();
    this.widgetHost().clear();
  }

  setupEditable(editable: boolean, widgetConfig?: WidgetConfigEvent): void {
    if (!editable) {
      this.keyboardActive.set(false);
    }
    widgetConfig ??= {
      primaryActions: this.widgetInstance?.primaryActions,
      secondaryActions: this.widgetInstance?.secondaryActions,
      primaryEditActions: this.widgetInstance?.primaryEditActions,
      secondaryEditActions: this.widgetInstance?.secondaryEditActions
    };
    if (editable) {
      this.editablePrimaryActions.set([]);
      if (this.isEditable()) {
        this.editablePrimaryActions.set([...this.editablePrimaryActions(), this.editAction]);
      }
      if (!this.widgetConfig().isNotRemovable) {
        this.editablePrimaryActions.set([...this.editablePrimaryActions(), this.removeAction]);
      }
      if (widgetConfig.primaryEditActions) {
        this.primaryActions.set([
          ...widgetConfig.primaryEditActions,
          ...this.editablePrimaryActions()
        ]);
      } else {
        this.primaryActions.set(this.editablePrimaryActions());
      }
      if (widgetConfig.secondaryEditActions) {
        this.secondaryActions.set([
          ...widgetConfig.secondaryEditActions,
          ...this.editableSecondaryActions()
        ]);
      } else {
        this.secondaryActions.set(this.editableSecondaryActions());
      }
      this.actionBarViewType.set('expanded');
    } else {
      this.actionBarViewType.set(this.widgetConfig().actionBarViewType ?? 'expanded');
      this.primaryActions.set(widgetConfig.primaryActions ?? []);
      this.secondaryActions.set(widgetConfig.secondaryActions ?? []);
    }

    if (this.widgetInstance?.editable !== undefined) {
      if (isSignal(this.widgetInstance.editable)) {
        this.widgetRef?.setInput('editable', editable);
      } else {
        this.widgetInstance.editable = editable;
      }
    }
  }

  private doRemove(): void {
    const card = this.card();
    if (card.isExpanded()) {
      card.restore();
    }
    const widgetConfig = this.widgetConfig();
    if (widgetConfig.id) {
      this.remove.emit(widgetConfig.id);
    }
  }

  private isEditable(): boolean {
    const widgetConfig = this.widgetConfig();
    return !widgetConfig.immutable && !!this.componentFactory()?.editorComponentName;
  }

  onEdit(): void {
    this.edit.emit(this.widgetConfig());
  }

  onRemove(): void {
    this.siModal
      .showActionDialog({
        type: 'delete-confirm',
        message: this.labelDialogMessage,
        heading: this.labelDialogHeading,
        deleteBtnName: this.labelDialogRemove,
        cancelBtnName: this.labelDialogCancel
      })
      .subscribe(result => {
        if (result === 'delete') {
          this.doRemove();
        }
      });
  }
}
