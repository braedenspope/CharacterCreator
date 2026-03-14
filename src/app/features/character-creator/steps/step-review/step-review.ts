import { Component, OnInit, OnDestroy, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormControl, Validators } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDividerModule } from '@angular/material/divider';
import { MatChipsModule } from '@angular/material/chips';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { Subject, takeUntil, forkJoin, of } from 'rxjs';
import { switchMap, catchError } from 'rxjs/operators';

import { CharacterBuilderService } from '../../../../core/services/character-builder.service';
import { CharacterApiService } from '../../../../core/services/character-api.service';
import { RaceService } from '../../../../core/services/race.service';
import { ClassService } from '../../../../core/services/class.service';
import { BackgroundService } from '../../../../core/services/background.service';
import {
  Race, Subrace, CharacterClass, Subclass, Background,
  AbilityScores, CharacterCreate,
} from '../../../../core/models/character.model';

interface ReviewData {
  name: string;
  race: Race | null;
  subrace: Subrace | null;
  characterClass: CharacterClass | null;
  subclass: Subclass | null;
  background: Background | null;
  level: number;
  alignment: string;
  abilityScores: AbilityScores;
  hitPoints: number;
  skillProficiencies: string[];
  spellIds: number[];
  equipmentIds: number[];
  personalityTraits: string;
  ideals: string;
  bonds: string;
  flaws: string;
}

@Component({
  selector: 'app-step-review',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatDividerModule,
    MatChipsModule,
    MatSnackBarModule,
    MatProgressSpinnerModule,
  ],
  templateUrl: './step-review.html',
  styleUrl: './step-review.scss',
})
export class StepReview implements OnInit, OnDestroy {
  private readonly builderService = inject(CharacterBuilderService);
  private readonly characterApi = inject(CharacterApiService);
  private readonly raceService = inject(RaceService);
  private readonly classService = inject(ClassService);
  private readonly backgroundService = inject(BackgroundService);
  private readonly snackBar = inject(MatSnackBar);
  private readonly destroy$ = new Subject<void>();

  review = signal<ReviewData | null>(null);
  saving = signal(false);
  exporting = signal(false);
  exportEmailControl = new FormControl('', [Validators.email]);
  showExportEmail = signal(false);

  readonly abilityLabels: Record<string, string> = {
    str: 'Strength',
    dex: 'Dexterity',
    con: 'Constitution',
    int: 'Intelligence',
    wis: 'Wisdom',
    cha: 'Charisma',
  };

  ngOnInit(): void {
    this.loadReviewData();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private loadReviewData(): void {
    const character = this.builderService.getCharacter();
    if (!character) return;

    const race$ = character.raceId
      ? this.raceService.getRace(character.raceId)
      : of(null);
    const class$ = character.classId
      ? this.classService.getClass(character.classId)
      : of(null);
    const bg$ = character.backgroundId
      ? this.backgroundService.getBackground(character.backgroundId)
      : of(null);

    forkJoin([race$, class$, bg$])
      .pipe(takeUntil(this.destroy$))
      .subscribe(([race, cls, bg]) => {
        let subrace: Subrace | null = null;
        if (race && character.subraceId) {
          subrace = race.subraces.find((s) => s.id === character.subraceId) ?? null;
        }

        let subclass: Subclass | null = null;
        if (cls && character.subclassId) {
          subclass = cls.subclasses.find((s) => s.id === character.subclassId) ?? null;
        }

        this.review.set({
          name: character.name ?? '',
          race: race ?? null,
          subrace,
          characterClass: cls ?? null,
          subclass,
          background: bg ?? null,
          level: character.level ?? 1,
          alignment: character.alignment ?? '',
          abilityScores: character.abilityScores ?? { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
          hitPoints: character.hitPoints ?? 0,
          skillProficiencies: character.skillProficiencies ?? [],
          spellIds: character.spellIds ?? [],
          equipmentIds: character.equipmentIds ?? [],
          personalityTraits: character.personalityTraits ?? '',
          ideals: character.ideals ?? '',
          bonds: character.bonds ?? '',
          flaws: character.flaws ?? '',
        });
      });
  }

  getModifier(score: number): string {
    const mod = Math.floor((score - 10) / 2);
    return mod >= 0 ? `+${mod}` : `${mod}`;
  }

  getAbilityEntries(): { key: string; label: string; score: number }[] {
    const scores = this.review()?.abilityScores;
    if (!scores) return [];
    return Object.entries(scores).map(([key, score]) => ({
      key,
      label: this.abilityLabels[key] ?? key,
      score,
    }));
  }

  saveCharacter(): void {
    const character = this.builderService.getCharacter();
    if (!character) return;

    this.saving.set(true);

    const dto = this.buildCharacterDto(character);

    this.characterApi.create(dto)
      .pipe(
        takeUntil(this.destroy$),
        catchError((err) => {
          this.snackBar.open('Failed to save character. Please try again.', 'Close', { duration: 5000 });
          this.saving.set(false);
          return of(null);
        }),
      )
      .subscribe((result) => {
        this.saving.set(false);
        if (result) {
          this.snackBar.open('Character saved successfully!', 'Close', { duration: 3000 });
        }
      });
  }

  toggleExportEmail(): void {
    this.showExportEmail.update((v) => !v);
  }

  exportToRoll20(): void {
    const character = this.builderService.getCharacter();
    if (!character) return;

    this.exporting.set(true);

    // First save, then export
    const dto = this.buildCharacterDto(character);

    this.characterApi.create(dto)
      .pipe(
        takeUntil(this.destroy$),
        switchMap((result) => {
          if (!result) return of(null);
          const email = this.exportEmailControl.valid ? this.exportEmailControl.value : undefined;
          return this.characterApi.exportRoll20(result.id, email ?? undefined);
        }),
        catchError((err) => {
          this.snackBar.open('Failed to export character. Please try again.', 'Close', { duration: 5000 });
          this.exporting.set(false);
          return of(null);
        }),
      )
      .subscribe((result) => {
        this.exporting.set(false);
        if (result) {
          this.snackBar.open('Character exported to Roll20 successfully!', 'Close', { duration: 3000 });
        }
      });
  }

  startOver(): void {
    this.builderService.resetCharacter();
  }

  onPrev(): void {
    this.builderService.prevStep();
  }

  private buildCharacterDto(character: Partial<CharacterCreate>): CharacterCreate {
    return {
      name: character.name ?? '',
      raceId: character.raceId!,
      subraceId: character.subraceId,
      classId: character.classId!,
      subclassId: character.subclassId,
      backgroundId: character.backgroundId!,
      level: character.level ?? 1,
      abilityScores: character.abilityScores!,
      skillProficiencies: character.skillProficiencies ?? [],
      spellIds: character.spellIds ?? [],
      featIds: character.featIds ?? [],
      equipmentIds: character.equipmentIds ?? [],
      hitPoints: character.hitPoints ?? 0,
      alignment: character.alignment ?? '',
      personalityTraits: character.personalityTraits ?? '',
      ideals: character.ideals ?? '',
      bonds: character.bonds ?? '',
      flaws: character.flaws ?? '',
    };
  }
}
