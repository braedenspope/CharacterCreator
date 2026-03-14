import { Component, OnInit, OnDestroy, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormControl } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatChipsModule } from '@angular/material/chips';
import { MatIconModule } from '@angular/material/icon';
import { Subject, takeUntil, debounceTime, startWith } from 'rxjs';

import { CharacterBuilderService } from '../../../../core/services/character-builder.service';
import { ClassService } from '../../../../core/services/class.service';
import { Spell } from '../../../../core/models/character.model';

// Cantrip/spell slots by class and level (simplified for common casters)
const CANTRIPS_KNOWN: Record<string, Record<number, number>> = {
  Wizard: { 1: 3, 4: 4, 10: 5 },
  Sorcerer: { 1: 4, 4: 5, 10: 6 },
  Bard: { 1: 2, 4: 3, 10: 4 },
  Cleric: { 1: 3, 4: 4, 10: 5 },
  Druid: { 1: 2, 4: 3, 10: 4 },
  Warlock: { 1: 2, 4: 3, 10: 4 },
};

@Component({
  selector: 'app-step-spells',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatCardModule,
    MatButtonModule,
    MatCheckboxModule,
    MatExpansionModule,
    MatChipsModule,
    MatIconModule,
  ],
  templateUrl: './step-spells.html',
  styleUrl: './step-spells.scss',
})
export class StepSpells implements OnInit, OnDestroy {
  private readonly builderService = inject(CharacterBuilderService);
  private readonly classService = inject(ClassService);
  private readonly destroy$ = new Subject<void>();

  hasSpellcasting = signal(false);
  className = signal('');
  characterLevel = signal(1);

  allSpells = signal<Spell[]>([]);
  searchControl = new FormControl('');

  selectedCantripIds = signal<number[]>([]);
  selectedSpellIds = signal<number[]>([]);

  maxCantrips = signal(0);
  maxSpellLevel = signal(0);

  cantrips = computed(() => {
    const search = this.searchControl.value?.toLowerCase() ?? '';
    return this.allSpells()
      .filter((s) => s.level === 0)
      .filter((s) => !search || s.name.toLowerCase().includes(search));
  });

  spells = computed(() => {
    const search = this.searchControl.value?.toLowerCase() ?? '';
    const maxLevel = this.maxSpellLevel();
    return this.allSpells()
      .filter((s) => s.level > 0 && s.level <= maxLevel)
      .filter((s) => !search || s.name.toLowerCase().includes(search));
  });

  cantripsRemaining = computed(() => {
    return this.maxCantrips() - this.selectedCantripIds().length;
  });

  ngOnInit(): void {
    const character = this.builderService.getCharacter();
    const classId = character?.classId;
    const level = character?.level ?? 1;
    this.characterLevel.set(level);

    if (classId) {
      this.classService.getClass(classId)
        .pipe(takeUntil(this.destroy$))
        .subscribe((cls) => {
          if (!cls) return;
          this.className.set(cls.name);
          // Check if class has spellcasting (simplified check)
          const casterClasses = ['Wizard', 'Sorcerer', 'Bard', 'Cleric', 'Druid', 'Warlock', 'Paladin', 'Ranger'];
          this.hasSpellcasting.set(casterClasses.includes(cls.name));

          if (this.hasSpellcasting()) {
            this.calculateSpellSlots(cls.name, level);
            this.loadSpells(classId);
          }
        });
    }

    // Restore selections
    if (character?.spellIds) {
      // Will be split into cantrips/spells after spells load
    }

    // Search reactivity
    this.searchControl.valueChanges
      .pipe(takeUntil(this.destroy$), debounceTime(200), startWith(''))
      .subscribe(() => {
        // computed signals will re-evaluate automatically
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private calculateSpellSlots(className: string, level: number): void {
    // Calculate max cantrips known
    const cantripTable = CANTRIPS_KNOWN[className];
    if (cantripTable) {
      let cantrips = 0;
      for (const [lvl, count] of Object.entries(cantripTable)) {
        if (level >= Number(lvl)) cantrips = count;
      }
      this.maxCantrips.set(cantrips);
    } else {
      this.maxCantrips.set(0);
    }

    // Calculate max spell level available
    const fullCasters = ['Wizard', 'Sorcerer', 'Bard', 'Cleric', 'Druid'];
    const halfCasters = ['Paladin', 'Ranger'];
    const pactCasters = ['Warlock'];

    if (fullCasters.includes(className)) {
      this.maxSpellLevel.set(Math.min(9, Math.ceil(level / 2)));
    } else if (halfCasters.includes(className)) {
      this.maxSpellLevel.set(level >= 2 ? Math.min(5, Math.ceil((level - 1) / 2)) : 0);
    } else if (pactCasters.includes(className)) {
      this.maxSpellLevel.set(Math.min(5, Math.ceil(level / 2)));
    } else {
      this.maxSpellLevel.set(0);
    }
  }

  private loadSpells(classId: number): void {
    this.classService.getClassSpells(classId)
      .pipe(takeUntil(this.destroy$))
      .subscribe((spells) => {
        this.allSpells.set(spells);

        // Restore existing selections
        const character = this.builderService.getCharacter();
        if (character?.spellIds) {
          const cantripIds = spells
            .filter((s) => s.level === 0 && character.spellIds!.includes(s.id))
            .map((s) => s.id);
          const spellIds = spells
            .filter((s) => s.level > 0 && character.spellIds!.includes(s.id))
            .map((s) => s.id);
          this.selectedCantripIds.set(cantripIds);
          this.selectedSpellIds.set(spellIds);
        }
      });
  }

  isCantripSelected(spellId: number): boolean {
    return this.selectedCantripIds().includes(spellId);
  }

  isSpellSelected(spellId: number): boolean {
    return this.selectedSpellIds().includes(spellId);
  }

  toggleCantrip(spellId: number): void {
    const current = this.selectedCantripIds();
    if (current.includes(spellId)) {
      this.selectedCantripIds.set(current.filter((id) => id !== spellId));
    } else if (this.cantripsRemaining() > 0) {
      this.selectedCantripIds.set([...current, spellId]);
    }
    this.patchBuilder();
  }

  toggleSpell(spellId: number): void {
    const current = this.selectedSpellIds();
    if (current.includes(spellId)) {
      this.selectedSpellIds.set(current.filter((id) => id !== spellId));
    } else {
      this.selectedSpellIds.set([...current, spellId]);
    }
    this.patchBuilder();
  }

  private patchBuilder(): void {
    this.builderService.patchCharacter({
      spellIds: [...this.selectedCantripIds(), ...this.selectedSpellIds()],
    });
  }

  getSpellLevelLabel(level: number): string {
    if (level === 0) return 'Cantrip';
    const suffixes = ['st', 'nd', 'rd'];
    const suffix = level <= 3 ? suffixes[level - 1] : 'th';
    return `${level}${suffix} Level`;
  }

  onPrev(): void {
    this.builderService.prevStep();
  }

  onNext(): void {
    this.patchBuilder();
    this.builderService.nextStep();
  }
}
