import { Component, OnInit, OnDestroy, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatChipsModule } from '@angular/material/chips';
import { Subject, takeUntil } from 'rxjs';

import { CharacterBuilderService } from '../../../../core/services/character-builder.service';
import { ClassService } from '../../../../core/services/class.service';
import { BackgroundService } from '../../../../core/services/background.service';

@Component({
  selector: 'app-step-skills',
  imports: [
    CommonModule,
    MatCheckboxModule,
    MatCardModule,
    MatButtonModule,
    MatChipsModule,
  ],
  templateUrl: './step-skills.html',
  styleUrl: './step-skills.scss',
})
export class StepSkills implements OnInit, OnDestroy {
  private readonly builderService = inject(CharacterBuilderService);
  private readonly classService = inject(ClassService);
  private readonly backgroundService = inject(BackgroundService);
  private readonly destroy$ = new Subject<void>();

  readonly allSkills = [
    'Acrobatics', 'Animal Handling', 'Arcana', 'Athletics',
    'Deception', 'History', 'Insight', 'Intimidation',
    'Investigation', 'Medicine', 'Nature', 'Perception',
    'Performance', 'Persuasion', 'Religion', 'Sleight of Hand',
    'Stealth', 'Survival',
  ];

  backgroundSkills = signal<string[]>([]);
  classSkillChoices = signal<string[]>([]);
  numChoices = signal(2);
  selectedSkills = signal<string[]>([]);

  autoGrantedSkills = computed(() => this.backgroundSkills());

  availableChoices = computed(() => {
    const bg = this.backgroundSkills();
    return this.classSkillChoices().filter((s) => !bg.includes(s));
  });

  remainingChoices = computed(() => {
    return this.numChoices() - this.selectedSkills().length;
  });

  isValid = computed(() => this.remainingChoices() === 0);

  allSelectedSkills = computed(() => {
    return [...new Set([...this.backgroundSkills(), ...this.selectedSkills()])];
  });

  ngOnInit(): void {
    const character = this.builderService.getCharacter();

    if (character?.backgroundId) {
      this.backgroundService.getBackground(character.backgroundId)
        .pipe(takeUntil(this.destroy$))
        .subscribe((bg) => {
          if (bg) {
            this.backgroundSkills.set(bg.skillProficiencies);
          }
        });
    }

    if (character?.classId) {
      this.classService.getClass(character.classId)
        .pipe(takeUntil(this.destroy$))
        .subscribe((cls) => {
          if (cls) {
            this.classSkillChoices.set(cls.skillChoices);
            this.numChoices.set(cls.numSkillChoices);
          }
        });
    }

    // Restore existing selections
    if (character?.skillProficiencies) {
      const bgSkills = this.backgroundSkills();
      const chosen = character.skillProficiencies.filter((s) => !bgSkills.includes(s));
      this.selectedSkills.set(chosen);
    }
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  isAutoGranted(skill: string): boolean {
    return this.backgroundSkills().includes(skill);
  }

  isClassChoice(skill: string): boolean {
    return this.availableChoices().includes(skill);
  }

  isSelected(skill: string): boolean {
    return this.selectedSkills().includes(skill);
  }

  toggleSkill(skill: string): void {
    if (this.isAutoGranted(skill)) return;
    if (!this.isClassChoice(skill)) return;

    const current = this.selectedSkills();
    if (current.includes(skill)) {
      this.selectedSkills.set(current.filter((s) => s !== skill));
    } else if (this.remainingChoices() > 0) {
      this.selectedSkills.set([...current, skill]);
    }
    this.patchBuilder();
  }

  private patchBuilder(): void {
    this.builderService.patchCharacter({
      skillProficiencies: this.allSelectedSkills(),
    });
  }

  onPrev(): void {
    this.builderService.prevStep();
  }

  onNext(): void {
    this.patchBuilder();
    this.builderService.nextStep();
  }
}
