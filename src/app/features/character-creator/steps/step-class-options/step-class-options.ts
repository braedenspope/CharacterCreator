import { Component, OnInit, OnDestroy, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatListModule } from '@angular/material/list';
import { MatDividerModule } from '@angular/material/divider';
import { Subject, takeUntil } from 'rxjs';

import { CharacterBuilderService } from '../../../../core/services/character-builder.service';
import { ClassService } from '../../../../core/services/class.service';
import { CharacterClass, Subclass, ClassFeature } from '../../../../core/models/character.model';

@Component({
  selector: 'app-step-class-options',
  imports: [
    CommonModule,
    MatFormFieldModule,
    MatSelectModule,
    MatCardModule,
    MatButtonModule,
    MatListModule,
    MatDividerModule,
  ],
  templateUrl: './step-class-options.html',
  styleUrl: './step-class-options.scss',
})
export class StepClassOptions implements OnInit, OnDestroy {
  private readonly builderService = inject(CharacterBuilderService);
  private readonly classService = inject(ClassService);
  private readonly destroy$ = new Subject<void>();

  selectedClass = signal<CharacterClass | null>(null);
  selectedSubclassId = signal<number | null>(null);
  characterLevel = signal(1);

  // Subclass availability varies by class (typically level 1-3)
  readonly subclassLevels: Record<string, number> = {
    Cleric: 1,
    Sorcerer: 1,
    Warlock: 1,
    Druid: 2,
    Wizard: 2,
    Barbarian: 3,
    Bard: 3,
    Fighter: 3,
    Monk: 3,
    Paladin: 3,
    Ranger: 3,
    Rogue: 3,
  };

  subclassAvailable = computed(() => {
    const cls = this.selectedClass();
    if (!cls) return false;
    const requiredLevel = this.subclassLevels[cls.name] ?? 3;
    return this.characterLevel() >= requiredLevel;
  });

  availableSubclasses = computed<Subclass[]>(() => {
    return this.selectedClass()?.subclasses ?? [];
  });

  levelFeatures = computed<ClassFeature[]>(() => {
    const cls = this.selectedClass();
    if (!cls) return [];
    const level = this.characterLevel();
    return cls.features.filter((f) => f.level <= level);
  });

  hitPoints = computed(() => {
    const cls = this.selectedClass();
    if (!cls) return 0;
    const character = this.builderService.getCharacter();
    const conScore = character?.abilityScores?.con ?? 10;
    const conMod = Math.floor((conScore - 10) / 2);
    // Level 1: max hit die + CON mod
    return cls.hitDie + conMod;
  });

  ngOnInit(): void {
    const character = this.builderService.getCharacter();
    if (character?.classId) {
      this.characterLevel.set(character.level ?? 1);
      this.classService.getClass(character.classId)
        .pipe(takeUntil(this.destroy$))
        .subscribe((cls) => {
          this.selectedClass.set(cls);
          if (character.subclassId) {
            this.selectedSubclassId.set(character.subclassId);
          }
        });
    }
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  onSubclassChange(subclassId: number): void {
    this.selectedSubclassId.set(subclassId);
    this.builderService.patchCharacter({
      subclassId,
      hitPoints: this.hitPoints(),
    });
  }

  onPrev(): void {
    this.builderService.prevStep();
  }

  onNext(): void {
    this.builderService.patchCharacter({ hitPoints: this.hitPoints() });
    this.builderService.nextStep();
  }
}
