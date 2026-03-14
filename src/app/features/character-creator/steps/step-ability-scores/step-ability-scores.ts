import { Component, OnInit, OnDestroy, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatCardModule } from '@angular/material/card';
import { MatSliderModule } from '@angular/material/slider';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { Subject, takeUntil } from 'rxjs';

import { CharacterBuilderService } from '../../../../core/services/character-builder.service';
import { RaceService } from '../../../../core/services/race.service';
import { AbilityScores, AbilityScoreIncrease } from '../../../../core/models/character.model';

interface AbilityDef {
  key: keyof AbilityScores;
  label: string;
  fullName: string;
}

@Component({
  selector: 'app-step-ability-scores',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatSelectModule,
    MatButtonModule,
    MatButtonToggleModule,
    MatCardModule,
    MatSliderModule,
    MatIconModule,
    MatChipsModule,
  ],
  templateUrl: './step-ability-scores.html',
  styleUrl: './step-ability-scores.scss',
})
export class StepAbilityScores implements OnInit, OnDestroy {
  private readonly fb = inject(FormBuilder);
  private readonly builderService = inject(CharacterBuilderService);
  private readonly raceService = inject(RaceService);
  private readonly destroy$ = new Subject<void>();

  readonly abilities: AbilityDef[] = [
    { key: 'str', label: 'STR', fullName: 'Strength' },
    { key: 'dex', label: 'DEX', fullName: 'Dexterity' },
    { key: 'con', label: 'CON', fullName: 'Constitution' },
    { key: 'int', label: 'INT', fullName: 'Intelligence' },
    { key: 'wis', label: 'WIS', fullName: 'Wisdom' },
    { key: 'cha', label: 'CHA', fullName: 'Charisma' },
  ];

  readonly standardArray = [15, 14, 13, 12, 10, 8];

  method = signal<'standard' | 'pointbuy' | 'roll'>('standard');
  racialBonuses = signal<AbilityScoreIncrease[]>([]);

  // Standard Array state
  standardAssignments = signal<Record<string, number | null>>({
    str: null, dex: null, con: null, int: null, wis: null, cha: null,
  });

  // Point Buy state
  pointBuyScores = signal<AbilityScores>({
    str: 8, dex: 8, con: 8, int: 8, wis: 8, cha: 8,
  });
  readonly totalPoints = 27;

  pointsUsed = computed(() => {
    const scores = this.pointBuyScores();
    let used = 0;
    for (const ability of this.abilities) {
      used += this.pointCost(scores[ability.key]);
    }
    return used;
  });

  pointsRemaining = computed(() => this.totalPoints - this.pointsUsed());

  // Roll state
  rolledScores = signal<Record<string, number | null>>({
    str: null, dex: null, con: null, int: null, wis: null, cha: null,
  });

  // Final scores
  finalScores = computed<AbilityScores>(() => {
    const base = this.getBaseScores();
    const bonuses = this.racialBonuses();
    const result: AbilityScores = { ...base };
    for (const bonus of bonuses) {
      const key = bonus.ability.toLowerCase().substring(0, 3) as keyof AbilityScores;
      if (key in result) {
        result[key] += bonus.increase;
      }
    }
    return result;
  });

  ngOnInit(): void {
    const character = this.builderService.getCharacter();
    if (character?.raceId) {
      this.loadRacialBonuses(character.raceId, character.subraceId);
    }
    if (character?.abilityScores) {
      this.pointBuyScores.set({ ...character.abilityScores });
    }
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private loadRacialBonuses(raceId: number, subraceId?: number): void {
    this.raceService.getRace(raceId)
      .pipe(takeUntil(this.destroy$))
      .subscribe((race) => {
        if (!race) return;
        let bonuses = [...race.abilityScoreIncreases];
        if (subraceId) {
          const subrace = race.subraces.find((s) => s.id === subraceId);
          if (subrace) {
            bonuses = [...bonuses, ...subrace.abilityScoreIncreases];
          }
        }
        this.racialBonuses.set(bonuses);
      });
  }

  onMethodChange(method: 'standard' | 'pointbuy' | 'roll'): void {
    this.method.set(method);
    this.patchScores();
  }

  // Standard Array
  getAvailableStandardValues(currentKey: string): number[] {
    const assignments = this.standardAssignments();
    const usedValues = Object.entries(assignments)
      .filter(([key, val]) => key !== currentKey && val !== null)
      .map(([, val]) => val as number);
    return this.standardArray.filter((v) => !usedValues.includes(v));
  }

  onStandardAssign(abilityKey: string, value: number | null): void {
    this.standardAssignments.update((current) => ({ ...current, [abilityKey]: value }));
    this.patchScores();
  }

  // Point Buy
  pointCost(score: number): number {
    if (score <= 13) return score - 8;
    if (score === 14) return 7;
    if (score === 15) return 9;
    return 0;
  }

  canIncrement(abilityKey: keyof AbilityScores): boolean {
    const current = this.pointBuyScores()[abilityKey];
    if (current >= 15) return false;
    const nextCost = this.pointCost(current + 1) - this.pointCost(current);
    return this.pointsRemaining() >= nextCost;
  }

  canDecrement(abilityKey: keyof AbilityScores): boolean {
    return this.pointBuyScores()[abilityKey] > 8;
  }

  incrementScore(abilityKey: keyof AbilityScores): void {
    if (!this.canIncrement(abilityKey)) return;
    this.pointBuyScores.update((scores) => ({
      ...scores,
      [abilityKey]: scores[abilityKey] + 1,
    }));
    this.patchScores();
  }

  decrementScore(abilityKey: keyof AbilityScores): void {
    if (!this.canDecrement(abilityKey)) return;
    this.pointBuyScores.update((scores) => ({
      ...scores,
      [abilityKey]: scores[abilityKey] - 1,
    }));
    this.patchScores();
  }

  // Roll 4d6 drop lowest
  rollAbility(): number {
    const rolls = Array.from({ length: 4 }, () => Math.floor(Math.random() * 6) + 1);
    rolls.sort((a, b) => a - b);
    return rolls[1] + rolls[2] + rolls[3];
  }

  rollAll(): void {
    const newScores: Record<string, number | null> = {};
    for (const ability of this.abilities) {
      newScores[ability.key] = this.rollAbility();
    }
    this.rolledScores.set(newScores);
    this.patchScores();
  }

  rollSingle(abilityKey: string): void {
    this.rolledScores.update((current) => ({
      ...current,
      [abilityKey]: this.rollAbility(),
    }));
    this.patchScores();
  }

  // Helpers
  private getBaseScores(): AbilityScores {
    const m = this.method();
    if (m === 'standard') {
      const a = this.standardAssignments();
      return {
        str: a['str'] ?? 10,
        dex: a['dex'] ?? 10,
        con: a['con'] ?? 10,
        int: a['int'] ?? 10,
        wis: a['wis'] ?? 10,
        cha: a['cha'] ?? 10,
      };
    }
    if (m === 'pointbuy') {
      return this.pointBuyScores();
    }
    // roll
    const r = this.rolledScores();
    return {
      str: r['str'] ?? 10,
      dex: r['dex'] ?? 10,
      con: r['con'] ?? 10,
      int: r['int'] ?? 10,
      wis: r['wis'] ?? 10,
      cha: r['cha'] ?? 10,
    };
  }

  getRacialBonus(abilityKey: string): number {
    return this.racialBonuses()
      .filter((b) => b.ability.toLowerCase().startsWith(abilityKey))
      .reduce((sum, b) => sum + b.increase, 0);
  }

  getModifier(score: number): string {
    const mod = Math.floor((score - 10) / 2);
    return mod >= 0 ? `+${mod}` : `${mod}`;
  }

  private patchScores(): void {
    this.builderService.patchCharacter({ abilityScores: this.finalScores() });
  }

  onPrev(): void {
    this.builderService.prevStep();
  }

  onNext(): void {
    this.patchScores();
    this.builderService.nextStep();
  }
}
