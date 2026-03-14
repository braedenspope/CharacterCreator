import { Component, OnInit, OnDestroy, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormControl } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatListModule } from '@angular/material/list';
import { MatBadgeModule } from '@angular/material/badge';
import { Subject, takeUntil, debounceTime, startWith } from 'rxjs';

import { CharacterBuilderService } from '../../../../core/services/character-builder.service';
import { BackgroundService } from '../../../../core/services/background.service';
import { EquipmentService } from '../../../../core/services/equipment.service';
import { Equipment } from '../../../../core/models/character.model';

interface EquipmentEntry {
  item: Equipment;
  quantity: number;
}

@Component({
  selector: 'app-step-equipment',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule,
    MatListModule,
    MatBadgeModule,
  ],
  templateUrl: './step-equipment.html',
  styleUrl: './step-equipment.scss',
})
export class StepEquipment implements OnInit, OnDestroy {
  private readonly builderService = inject(CharacterBuilderService);
  private readonly backgroundService = inject(BackgroundService);
  private readonly equipmentService = inject(EquipmentService);
  private readonly destroy$ = new Subject<void>();

  searchControl = new FormControl('');
  allEquipment = signal<Equipment[]>([]);
  backgroundEquipment = signal<string[]>([]);
  selectedEquipment = signal<EquipmentEntry[]>([]);
  selectedCategory = signal<string | null>(null);

  categories = computed(() => {
    const cats = new Set(this.allEquipment().map((e) => e.category));
    return Array.from(cats).sort();
  });

  filteredEquipment = computed(() => {
    const search = (this.searchControl.value ?? '').toLowerCase();
    const category = this.selectedCategory();
    return this.allEquipment().filter((e) => {
      const matchesSearch = !search || e.name.toLowerCase().includes(search);
      const matchesCat = !category || e.category === category;
      return matchesSearch && matchesCat;
    });
  });

  totalWeight = computed(() => {
    return this.selectedEquipment().reduce((sum, entry) => {
      return sum + entry.item.weight * entry.quantity;
    }, 0);
  });

  ngOnInit(): void {
    const character = this.builderService.getCharacter();

    // Load background equipment
    if (character?.backgroundId) {
      this.backgroundService.getBackground(character.backgroundId)
        .pipe(takeUntil(this.destroy$))
        .subscribe((bg) => {
          if (bg) {
            this.backgroundEquipment.set(bg.equipment);
          }
        });
    }

    // Load all equipment
    this.equipmentService.getEquipment()
      .pipe(takeUntil(this.destroy$))
      .subscribe((equipment) => {
        this.allEquipment.set(equipment);

        // Restore existing selections
        if (character?.equipmentIds) {
          const entries: EquipmentEntry[] = [];
          const countMap = new Map<number, number>();
          for (const id of character.equipmentIds) {
            countMap.set(id, (countMap.get(id) ?? 0) + 1);
          }
          for (const [id, qty] of countMap) {
            const item = equipment.find((e) => e.id === id);
            if (item) {
              entries.push({ item, quantity: qty });
            }
          }
          this.selectedEquipment.set(entries);
        }
      });

    // Search reactivity trigger
    this.searchControl.valueChanges
      .pipe(takeUntil(this.destroy$), debounceTime(200), startWith(''))
      .subscribe(() => {});
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  selectCategory(category: string | null): void {
    this.selectedCategory.set(
      this.selectedCategory() === category ? null : category
    );
  }

  addItem(item: Equipment): void {
    const current = this.selectedEquipment();
    const existing = current.find((e) => e.item.id === item.id);
    if (existing) {
      this.selectedEquipment.set(
        current.map((e) =>
          e.item.id === item.id ? { ...e, quantity: e.quantity + 1 } : e
        )
      );
    } else {
      this.selectedEquipment.set([...current, { item, quantity: 1 }]);
    }
    this.patchBuilder();
  }

  removeItem(itemId: number): void {
    const current = this.selectedEquipment();
    const existing = current.find((e) => e.item.id === itemId);
    if (existing && existing.quantity > 1) {
      this.selectedEquipment.set(
        current.map((e) =>
          e.item.id === itemId ? { ...e, quantity: e.quantity - 1 } : e
        )
      );
    } else {
      this.selectedEquipment.set(current.filter((e) => e.item.id !== itemId));
    }
    this.patchBuilder();
  }

  getQuantity(itemId: number): number {
    return this.selectedEquipment().find((e) => e.item.id === itemId)?.quantity ?? 0;
  }

  private patchBuilder(): void {
    const ids: number[] = [];
    for (const entry of this.selectedEquipment()) {
      for (let i = 0; i < entry.quantity; i++) {
        ids.push(entry.item.id);
      }
    }
    this.builderService.patchCharacter({ equipmentIds: ids });
  }

  onPrev(): void {
    this.builderService.prevStep();
  }

  onNext(): void {
    this.patchBuilder();
    this.builderService.nextStep();
  }
}
