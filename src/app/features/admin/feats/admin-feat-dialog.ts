import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, FormArray, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatDividerModule } from '@angular/material/divider';

export interface AdminFeat {
  id?: number;
  name: string;
  description: string;
  prerequisite: string;
  abilityScoreIncrease: { ability: string; increase: number }[];
  isActive: boolean;
}

@Component({
  selector: 'app-admin-feat-dialog',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    MatSlideToggleModule,
    MatDividerModule,
  ],
  templateUrl: './admin-feat-dialog.html',
  styleUrl: './admin-feat-dialog.scss',
})
export class AdminFeatDialog {
  private readonly fb = inject(FormBuilder);
  private readonly dialogRef = inject(MatDialogRef<AdminFeatDialog>);
  readonly data: AdminFeat | null = inject(MAT_DIALOG_DATA);

  readonly abilities = ['Strength', 'Dexterity', 'Constitution', 'Intelligence', 'Wisdom', 'Charisma'];
  readonly isEdit: boolean;
  readonly form: FormGroup;

  constructor() {
    this.isEdit = !!this.data?.id;
    this.form = this.fb.group({
      name: [this.data?.name ?? '', Validators.required],
      description: [this.data?.description ?? '', Validators.required],
      prerequisite: [this.data?.prerequisite ?? ''],
      abilityScoreIncrease: this.fb.array(
        this.data?.abilityScoreIncrease?.map((a) =>
          this.fb.group({
            ability: [a.ability, Validators.required],
            increase: [a.increase, [Validators.required, Validators.min(1), Validators.max(2)]],
          })
        ) ?? []
      ),
      isActive: [this.data?.isActive ?? true],
    });
  }

  get abilityIncreases(): FormArray {
    return this.form.get('abilityScoreIncrease') as FormArray;
  }

  addAbilityIncrease(): void {
    this.abilityIncreases.push(
      this.fb.group({
        ability: ['Strength', Validators.required],
        increase: [1, [Validators.required, Validators.min(1), Validators.max(2)]],
      })
    );
  }

  removeAbilityIncrease(index: number): void {
    this.abilityIncreases.removeAt(index);
  }

  save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const result: AdminFeat = {
      ...this.form.value,
      id: this.data?.id,
    };

    this.dialogRef.close(result);
  }

  cancel(): void {
    this.dialogRef.close(null);
  }
}
