import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';

export interface AdminSpell {
  id?: number;
  name: string;
  level: number;
  school: string;
  castingTime: string;
  range: string;
  componentsV: boolean;
  componentsS: boolean;
  componentsM: boolean;
  materialDescription: string;
  duration: string;
  description: string;
  higherLevels: string;
  classes: string[];
  ritual: boolean;
  concentration: boolean;
  isActive: boolean;
}

@Component({
  selector: 'app-admin-spell-dialog',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatCheckboxModule,
    MatSlideToggleModule,
  ],
  templateUrl: './admin-spell-dialog.html',
  styleUrl: './admin-spell-dialog.scss',
})
export class AdminSpellDialog {
  private readonly fb = inject(FormBuilder);
  private readonly dialogRef = inject(MatDialogRef<AdminSpellDialog>);
  readonly data: AdminSpell | null = inject(MAT_DIALOG_DATA);

  readonly schools = [
    'Abjuration', 'Conjuration', 'Divination', 'Enchantment',
    'Evocation', 'Illusion', 'Necromancy', 'Transmutation',
  ];

  readonly spellLevels = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

  readonly availableClasses = [
    'Bard', 'Cleric', 'Druid', 'Paladin', 'Ranger', 'Sorcerer', 'Warlock', 'Wizard',
  ];

  readonly isEdit: boolean;
  readonly form: FormGroup;

  constructor() {
    this.isEdit = !!this.data?.id;
    this.form = this.fb.group({
      name: [this.data?.name ?? '', Validators.required],
      level: [this.data?.level ?? 0, Validators.required],
      school: [this.data?.school ?? '', Validators.required],
      castingTime: [this.data?.castingTime ?? '1 action'],
      range: [this.data?.range ?? ''],
      componentsV: [this.data?.componentsV ?? false],
      componentsS: [this.data?.componentsS ?? false],
      componentsM: [this.data?.componentsM ?? false],
      materialDescription: [this.data?.materialDescription ?? ''],
      duration: [this.data?.duration ?? ''],
      description: [this.data?.description ?? '', Validators.required],
      higherLevels: [this.data?.higherLevels ?? ''],
      classes: [this.data?.classes ?? []],
      ritual: [this.data?.ritual ?? false],
      concentration: [this.data?.concentration ?? false],
      isActive: [this.data?.isActive ?? true],
    });
  }

  save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const result: AdminSpell = {
      ...this.form.value,
      id: this.data?.id,
    };

    this.dialogRef.close(result);
  }

  cancel(): void {
    this.dialogRef.close(null);
  }
}
