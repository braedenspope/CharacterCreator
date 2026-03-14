import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { Subject, takeUntil } from 'rxjs';

import { CharacterBuilderService } from '../../../../core/services/character-builder.service';
import { RaceService } from '../../../../core/services/race.service';
import { ClassService } from '../../../../core/services/class.service';
import { BackgroundService } from '../../../../core/services/background.service';
import { Race, Subrace, CharacterClass, Background } from '../../../../core/models/character.model';

@Component({
  selector: 'app-step-basic-info',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatCardModule,
  ],
  templateUrl: './step-basic-info.html',
  styleUrl: './step-basic-info.scss',
})
export class StepBasicInfo implements OnInit, OnDestroy {
  private readonly fb = inject(FormBuilder);
  private readonly builderService = inject(CharacterBuilderService);
  private readonly raceService = inject(RaceService);
  private readonly classService = inject(ClassService);
  private readonly backgroundService = inject(BackgroundService);
  private readonly destroy$ = new Subject<void>();

  form!: FormGroup;
  races: Race[] = [];
  subraces: Subrace[] = [];
  classes: CharacterClass[] = [];
  backgrounds: Background[] = [];

  readonly alignments = [
    'Lawful Good',
    'Neutral Good',
    'Chaotic Good',
    'Lawful Neutral',
    'True Neutral',
    'Chaotic Neutral',
    'Lawful Evil',
    'Neutral Evil',
    'Chaotic Evil',
  ];

  ngOnInit(): void {
    this.form = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(50)]],
      raceId: [null, Validators.required],
      subraceId: [null],
      classId: [null, Validators.required],
      level: [1, [Validators.required, Validators.min(1), Validators.max(20)]],
      backgroundId: [null, Validators.required],
      alignment: ['', Validators.required],
    });

    this.loadData();

    // Watch race changes to load subraces
    this.form.get('raceId')!.valueChanges
      .pipe(takeUntil(this.destroy$))
      .subscribe((raceId) => {
        this.onRaceChange(raceId);
      });

    // Patch builder on any form change
    this.form.valueChanges
      .pipe(takeUntil(this.destroy$))
      .subscribe((values) => {
        this.builderService.patchCharacter(values);
      });

    // Hydrate from existing character state
    const current = this.builderService.getCharacter();
    if (current) {
      this.form.patchValue(current, { emitEvent: false });
      if (current.raceId) {
        this.onRaceChange(current.raceId, false);
      }
    }
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private loadData(): void {
    this.raceService.getRaces()
      .pipe(takeUntil(this.destroy$))
      .subscribe((races) => (this.races = races));

    this.classService.getClasses()
      .pipe(takeUntil(this.destroy$))
      .subscribe((classes) => (this.classes = classes));

    this.backgroundService.getBackgrounds()
      .pipe(takeUntil(this.destroy$))
      .subscribe((backgrounds) => (this.backgrounds = backgrounds));
  }

  private onRaceChange(raceId: number, resetSubrace = true): void {
    if (resetSubrace) {
      this.form.get('subraceId')!.setValue(null);
    }
    if (raceId) {
      this.raceService.getRace(raceId)
        .pipe(takeUntil(this.destroy$))
        .subscribe((race) => {
          this.subraces = race?.subraces ?? [];
        });
    } else {
      this.subraces = [];
    }
  }

  onNext(): void {
    if (this.form.valid) {
      this.builderService.nextStep();
    } else {
      this.form.markAllAsTouched();
    }
  }
}
