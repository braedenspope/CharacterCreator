import { Component, OnInit, OnDestroy, ViewChild, inject, signal, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BreakpointObserver, Breakpoints } from '@angular/cdk/layout';
import { MatStepperModule, MatStepper } from '@angular/material/stepper';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { Subject, takeUntil } from 'rxjs';

import { CharacterBuilderService } from '../../core/services/character-builder.service';
import { StepBasicInfo } from './steps/step-basic-info/step-basic-info';
import { StepAbilityScores } from './steps/step-ability-scores/step-ability-scores';
import { StepClassOptions } from './steps/step-class-options/step-class-options';
import { StepBackground } from './steps/step-background/step-background';
import { StepSkills } from './steps/step-skills/step-skills';
import { StepSpells } from './steps/step-spells/step-spells';
import { StepEquipment } from './steps/step-equipment/step-equipment';
import { StepReview } from './steps/step-review/step-review';

@Component({
  selector: 'app-character-creator',
  imports: [
    CommonModule,
    MatStepperModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatProgressBarModule,
    StepBasicInfo,
    StepAbilityScores,
    StepClassOptions,
    StepBackground,
    StepSkills,
    StepSpells,
    StepEquipment,
    StepReview,
  ],
  templateUrl: './character-creator.html',
  styleUrl: './character-creator.scss',
})
export class CharacterCreator implements OnInit, OnDestroy {
  @ViewChild('stepper') stepper!: MatStepper;

  private readonly breakpointObserver = inject(BreakpointObserver);
  private readonly builderService = inject(CharacterBuilderService);
  private readonly destroy$ = new Subject<void>();

  isVertical = signal(false);
  currentStep = signal(0);
  progressPercent = signal(0);

  readonly stepLabels = [
    'Basic Info',
    'Ability Scores',
    'Class Options',
    'Background',
    'Skills',
    'Spells',
    'Equipment',
    'Review',
  ];

  ngOnInit(): void {
    this.breakpointObserver
      .observe([Breakpoints.XSmall, Breakpoints.Small])
      .pipe(takeUntil(this.destroy$))
      .subscribe((result) => {
        this.isVertical.set(result.matches);
      });

    this.builderService.currentStep$
      .pipe(takeUntil(this.destroy$))
      .subscribe((step) => {
        this.currentStep.set(step);
        this.progressPercent.set(Math.round(((step + 1) / this.stepLabels.length) * 100));
        if (this.stepper && this.stepper.selectedIndex !== step) {
          this.stepper.selectedIndex = step;
        }
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  onStepChange(event: any): void {
    this.builderService.setStep(event.selectedIndex);
  }
}
