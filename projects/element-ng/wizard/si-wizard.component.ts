/**
 * Copyright (c) Siemens 2016 - 2026
 * SPDX-License-Identifier: MIT
 */
import { FocusTrapFactory } from '@angular/cdk/a11y';
import { NgTemplateOutlet } from '@angular/common';
import {
  afterNextRender,
  booleanAttribute,
  Component,
  computed,
  contentChildren,
  ElementRef,
  inject,
  Injector,
  input,
  linkedSignal,
  output,
  signal,
  untracked,
  viewChild
} from '@angular/core';
import { takeUntilDestroyed, toObservable } from '@angular/core/rxjs-interop';
import {
  elementCancel,
  elementChecked,
  elementCheckedFilled,
  elementLeft4,
  elementNotChecked,
  elementRadioChecked,
  elementRight4,
  elementWarningFilled
} from '@siemens/element-icons';
import { TextMeasureService, WebComponentContentChildren } from '@siemens/element-ng/common';
import { addIcons, SiIconComponent } from '@siemens/element-ng/icon';
import { SiResizeObserverDirective } from '@siemens/element-ng/resize-observer';
import {
  injectSiTranslateService,
  SiTranslatePipe,
  t
} from '@siemens/element-translate-ng/translate';
import { switchMap } from 'rxjs';

import { SiWizardStepComponent } from './si-wizard-step.component';

interface StepItem {
  index: number;
  step: SiWizardStepComponent;
}

interface StepMetadata {
  canActivate: boolean;
  stateClass: string;
  ariaDisabled: 'true' | 'false';
  ariaCurrent: 'step' | 'false';
  icon: string;
}

/**
 * @figmaMainComponentId 15486:47910 Horizontal
 * @figmaMainComponentId 65:24023 Vertical
 */
@Component({
  selector: 'si-wizard',
  imports: [SiIconComponent, SiResizeObserverDirective, SiTranslatePipe, NgTemplateOutlet],
  templateUrl: './si-wizard.component.html',
  styleUrl: './si-wizard.component.scss',
  host: {
    class: 'py-6 px-8 d-flex flex-column',
    '[class.vertical]': 'verticalLayout()',
    '[style.--wizard-vertical-min-size]': 'verticalMinSize()',
    '[style.--wizard-vertical-max-size]': 'verticalMaxSize()'
  }
})
export class SiWizardComponent {
  /** em-based multipliers relative to the step title font-size. */
  private static readonly minStepWidthEm = 6;
  private static readonly maxStepWidthEm = 14;
  private static readonly defaultStepWidthEm = 11;
  private static readonly fallbackFontSize = 14;
  /** Fixed horizontal padding of the step title (px-6 = 2 × 16px). */
  private static readonly stepPadding = 32;
  private readonly translateService = injectSiTranslateService();
  private readonly textMeasureService = inject(TextMeasureService);
  private readonly focusTrapFactory = inject(FocusTrapFactory);
  private readonly injector = inject(Injector);

  protected readonly containerSteps = viewChild<ElementRef<HTMLDivElement>>('containerSteps');
  protected readonly nextButton = viewChild<ElementRef<HTMLButtonElement>>('nextButton');
  protected readonly saveButton = viewChild<ElementRef<HTMLButtonElement>>('saveButton');

  /**
   * Description of back button.
   *
   * @defaultValue
   * ```
   * t(() => $localize`:@@SI_WIZARD.BACK:Back`)
   * ```
   */
  readonly backText = input(t(() => $localize`:@@SI_WIZARD.BACK:Back`));
  /**
   * Description of next button.
   *
   * @defaultValue
   * ```
   * t(() => $localize`:@@SI_WIZARD.NEXT:Next`)
   * ```
   */
  readonly nextText = input(t(() => $localize`:@@SI_WIZARD.NEXT:Next`));

  /**
   * Hide the navigation buttons previous/next.
   *
   * @defaultValue false
   */
  readonly hideNavigation = input(false, { transform: booleanAttribute });
  /**
   * Description of save button.
   *
   * @defaultValue
   * ```
   * t(() => $localize`:@@SI_WIZARD.SAVE:Save`)
   * ```
   */
  readonly saveText = input(t(() => $localize`:@@SI_WIZARD.SAVE:Save`));
  /**
   * Hide the save button.
   *
   * @defaultValue false
   */
  readonly hideSave = input(false, { transform: booleanAttribute });
  /**
   * Text shown if you complete the wizard.
   *
   * @defaultValue
   * ```
   * t(() => $localize`:@@SI_WIZARD.COMPLETED:Wizard completed!`)
   * ```
   */
  readonly completionText = input(t(() => $localize`:@@SI_WIZARD.COMPLETED:Wizard completed!`));
  /**
   * Description of cancel button.
   *
   * @defaultValue
   * ```
   * t(() => $localize`:@@SI_WIZARD.CANCEL:Cancel`)
   * ```
   */
  readonly cancelText = input(t(() => $localize`:@@SI_WIZARD.CANCEL:Cancel`));
  /**
   * Show the cancel button
   *
   * @defaultValue false
   */
  readonly hasCancel = input(false, { transform: booleanAttribute });
  /**
   * Display a predefined page by the end of the wizard.
   *
   * @defaultValue false
   */
  readonly enableCompletionPage = input(false, { transform: booleanAttribute });
  /**
   * Define how many milliseconds the completion page is visible.
   *
   * @defaultValue 3000
   */
  readonly completionPageVisibleTime = input(3000);
  /**
   * Class name of icon shown for current and upcoming steps.
   *
   * @defaultValue 'elementNotChecked'
   */
  readonly stepIcon = input('elementNotChecked');
  /**
   * Class name of icon shown for the active step.
   *
   * @defaultValue 'elementRadioChecked'
   */
  readonly stepActiveIcon = input('elementRadioChecked');
  /**
   * Class name of icon shown when a step was completed.
   *
   * @defaultValue 'elementCheckedFilled'
   */
  readonly stepCompletedIcon = input('elementCheckedFilled');
  /**
   * Class name of icon shown when a step had an error.
   *
   * @defaultValue 'elementWarningFilled'
   */
  readonly stepFailedIcon = input('elementWarningFilled');
  /**
   * Set the orientation of the wizard to vertical.
   *
   * @defaultValue false
   */
  readonly verticalLayout = input(false, { transform: booleanAttribute });
  /**
   * Set false to show navigation buttons in footer instead of inline.
   *
   * @defaultValue false
   */
  readonly inlineNavigation = input(false, { transform: booleanAttribute });
  /**
   * Use number representation for steps.
   *
   * @defaultValue false
   */
  readonly showStepNumbers = input(false, { transform: booleanAttribute });
  /**
   * Set to true to display a divider between the steps and the content in the vertical
   *
   * @defaultValue false
   */
  readonly showVerticalDivider = input(false, { transform: booleanAttribute });
  /** Set the wizard step container min size in vertical layout. */
  readonly verticalMinSize = input<string>();
  /** Set the wizard step container max size in vertical layout. */
  readonly verticalMaxSize = input<string>();

  /** Callback function triggered after the wizard has been completed. */
  readonly completionAction = output();

  /** Callback function triggered if the wizard has been canceled. */
  readonly wizardCancel = output();

  /** Get the current step wizard step index. */
  get index(): number {
    return this._index();
  }

  /** Get number of wizard steps. */
  get stepCount(): number {
    return this.steps().length;
  }

  /** Get current visible wizard step. */
  get currentStep(): SiWizardStepComponent | undefined {
    return this._currentStep();
  }

  @WebComponentContentChildren(SiWizardStepComponent)
  protected readonly steps = contentChildren(SiWizardStepComponent);
  protected readonly visibleSteps = linkedSignal(() => this.calculateVisibleStepCount());
  protected readonly showCompletionPage = signal(false);
  /** The list of visible steps. */
  protected readonly activeSteps = computed(() => this.computeVisibleSteps());
  private readonly headingKeys = computed(() => this.steps().map(s => s.heading()));
  private readonly maxStepWidth = signal(
    SiWizardComponent.defaultStepWidthEm * SiWizardComponent.fallbackFontSize
  );
  private readonly _index = linkedSignal(() => {
    const currentStep = this._currentStep();
    const currentStepIndex = currentStep ? this.steps().indexOf(currentStep) : 0;
    return currentStepIndex < 0 ? 0 : currentStepIndex;
  });
  private readonly _currentStep = linkedSignal(() => {
    const steps = this.steps();
    const currentActive = steps.find(step => step.isActive());
    if (currentActive) {
      return currentActive;
    } else if (steps.length) {
      untracked(() => steps[0].isActive.set(true));
      return steps[0];
    } else {
      return undefined;
    }
  });
  protected readonly icons = addIcons({
    elementCancel,
    elementChecked,
    elementCheckedFilled,
    elementLeft4,
    elementNotChecked,
    elementRight4,
    elementRadioChecked,
    elementWarningFilled
  });

  protected readonly stepsMetadata = computed((): StepMetadata[] => {
    const index = this._index();
    const steps = this.steps();

    // O(N) pre-calculation: find the first invalid step from the current index
    let firstInvalidIndex = steps.length;
    for (let i = index; i < steps.length; i++) {
      if (!steps[i].isValid()) {
        firstInvalidIndex = i;
        break;
      }
    }

    return steps.map((step, stepIndex) => {
      // canActivate: O(1) per step using pre-calculated firstInvalidIndex
      let canActivate: boolean;
      if (stepIndex < index) {
        canActivate = true;
      } else if (stepIndex === index) {
        canActivate = false;
      } else {
        canActivate = firstInvalidIndex >= stepIndex;
      }

      // stateClass
      const stateClass = this.getStateClass(stepIndex, canActivate);

      // ariaDisabled
      const ariaDisabled = !canActivate ? 'true' : 'false';

      // ariaCurrent
      const ariaCurrent = stepIndex === index ? 'step' : 'false';

      // icon
      const icon = this.getState(step, stepIndex);

      return { canActivate, stateClass, ariaDisabled, ariaCurrent, icon };
    });
  });

  constructor() {
    toObservable(this.headingKeys)
      .pipe(
        switchMap(keys => this.translateService.translateAsync(keys)),
        takeUntilDestroyed()
      )
      .subscribe(translations =>
        this.maxStepWidth.set(this.measureMaxTextWidth(Object.values(translations)))
      );
  }

  protected activateStep(event: Event, stepIndex: number): void {
    event.preventDefault();
    if (this.stepsMetadata()[stepIndex].canActivate) {
      if (stepIndex > this.index) {
        this.next(stepIndex - this.index);
      }
      if (stepIndex < this.index) {
        this.back(this.index - stepIndex);
      }
    }
  }

  private getStateClass(stepIndex: number, canActivate: boolean): string {
    if (stepIndex === this.index) {
      return 'active';
    }
    if (!canActivate) {
      return 'disabled';
    }
    if (stepIndex < this.index) {
      return 'completed';
    }
    return '';
  }

  /**
   * Go to the next wizard step.
   * @param delta - optional number of steps to move forward.
   */
  next(delta: number = 1): void {
    const steps = this.steps();
    const stepIndex = this.index + delta;
    if (stepIndex < steps.length && this.stepsMetadata()[stepIndex].canActivate) {
      const nextStep = steps[stepIndex];
      this.currentStep?.next.emit();
      if (this.currentStep?.isNextNavigable()) {
        this.activate(nextStep);
        this.focusStepContent();
      }
    }
  }

  private getState(step: SiWizardStepComponent, stepIndex: number): string {
    if (step.failed() === true) {
      return this.stepFailedIcon();
    }
    const txtStyle = step.isActive() ? this.stepActiveIcon() : this.stepIcon();
    return stepIndex >= this.index ? txtStyle : this.stepCompletedIcon();
  }

  /**
   * Go to the previous wizard step.
   * @param delta - optional number of steps to move backwards.
   */
  back(delta: number = 1): void {
    if (this.index === 0) {
      return;
    }
    this.currentStep?.back.emit();
    this.activate(this.steps()[this.index - delta]);
  }

  /** Triggers the save action to complete the wizard. */
  save(): void {
    this.currentStep?.save.emit();

    if (this.enableCompletionPage() && this.completionPageVisibleTime() > 0) {
      this.showCompletionPage.set(true);
      setTimeout(() => {
        this.showCompletionPage.set(false);
        this.completionAction.emit();
      }, this.completionPageVisibleTime());
    } else {
      this.completionAction.emit();
    }
  }

  private activate(step: SiWizardStepComponent): void {
    if (this.currentStep) {
      this.currentStep.isActive.set(false);
    }

    step.isActive.set(true);
    this._currentStep.set(step);
    this._index.set(this.steps().indexOf(step));
  }

  private focusStepContent(): void {
    afterNextRender(
      async () => {
        const stepElement = this.currentStep?.elementRef.nativeElement as HTMLElement | undefined;
        if (!stepElement) {
          this.focusNavigationButton();
          return;
        }

        // A little abuse, we only use the focus trap to focus the first tabbable element.
        const focusTrap = this.focusTrapFactory.create(stepElement);
        try {
          const focused = await focusTrap.focusFirstTabbableElementWhenReady();
          if (!focused) {
            this.focusNavigationButton();
          }
        } finally {
          focusTrap.destroy();
        }
      },
      { injector: this.injector }
    );
  }

  private focusNavigationButton(): void {
    if (this.index === this.steps().length - 1) {
      this.saveButton()?.nativeElement.focus();
    } else {
      this.nextButton()?.nativeElement.focus();
    }
  }

  private measureMaxTextWidth(texts: string[]): number {
    const titleEl =
      this.containerSteps()?.nativeElement.querySelector<HTMLElement>('.title') ?? undefined;
    const fontSize = titleEl
      ? parseFloat(getComputedStyle(titleEl).fontSize)
      : SiWizardComponent.fallbackFontSize;
    const defaultWidth = SiWizardComponent.defaultStepWidthEm * fontSize;

    if (texts.length === 0) {
      return defaultWidth;
    }

    const minWidth = SiWizardComponent.minStepWidthEm * fontSize;
    const maxWidth = SiWizardComponent.maxStepWidthEm * fontSize;

    // Only take texts into account which aren't much shorter than the longest text.
    const maxCharLength = Math.max(...texts.map(text => text.length));
    const candidates = texts.filter(text => text.length >= maxCharLength * 0.8);
    const maxTextWidth = Math.max(
      ...candidates.map(text => this.textMeasureService.measureText(text, titleEl))
    );
    return Math.min(Math.max(maxTextWidth + SiWizardComponent.stepPadding, minWidth), maxWidth);
  }

  protected updateVisibleSteps(): void {
    const newVisibleSteps = this.calculateVisibleStepCount();
    if (newVisibleSteps !== this.visibleSteps()) {
      this.visibleSteps.set(newVisibleSteps);
    }
  }

  private calculateVisibleStepCount(): number {
    const containerSteps = this.containerSteps();
    if (!containerSteps) {
      return 0;
    }
    if (this.verticalLayout()) {
      const computedStyle = getComputedStyle(containerSteps.nativeElement);
      const clientHeight =
        containerSteps.nativeElement.clientHeight -
        parseInt(computedStyle.paddingBlockStart) -
        parseInt(computedStyle.paddingBlockEnd);
      const stepEl = containerSteps.nativeElement.querySelector('.step');
      const stepHeight = stepEl?.getBoundingClientRect().height ?? 48;
      return Math.max(Math.floor(clientHeight / stepHeight), 1);
    } else {
      const clientWidth = containerSteps.nativeElement.clientWidth;
      return Math.max(Math.floor(clientWidth / this.maxStepWidth()), 1);
    }
  }

  private computeVisibleSteps(): StepItem[] {
    const create = (index: number): StepItem => ({ index, step: this.steps()[index] });
    if (this.steps().length === 0) {
      return [];
    } else if (this.visibleSteps() <= 1) {
      return [create(this.index)];
    } else if (this.stepCount <= this.visibleSteps()) {
      return this.steps().map((_, i) => create(i));
    } else {
      const steps = [this.index];
      for (
        let i = 1, left = this.index - 1, right = this.index + 1;
        i < this.visibleSteps();
        right++, left--
      ) {
        // Iterate in both directions to check current step is in visible range.
        if (right < this.stepCount) {
          steps.push(right);
          i++;
        }
        if (left >= 0 && i < this.visibleSteps()) {
          steps.push(left);
          i++;
        }
      }

      return steps.sort((l, r) => l - r).map(i => create(i));
    }
  }
}
