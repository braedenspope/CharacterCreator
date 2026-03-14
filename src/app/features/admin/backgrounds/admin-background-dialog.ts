import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';

export interface AdminBackground {
  id?: number;
  name: string;
  description: string;
  skillProficiencies: string[];
  toolProficiencies: string[];
  languages: string[];
  equipment: string[];
  feature: string;
  featureDescription: string;
  personalityTraits: string[];
  ideals: string[];
  bonds: string[];
  flaws: string[];
  isActive: boolean;
}

@Component({
  selector: 'app-admin-background-dialog',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatSlideToggleModule,
  ],
  templateUrl: './admin-background-dialog.html',
  styleUrl: './admin-background-dialog.scss',
})
export class AdminBackgroundDialog {
  private readonly fb = inject(FormBuilder);
  private readonly dialogRef = inject(MatDialogRef<AdminBackgroundDialog>);
  readonly data: AdminBackground | null = inject(MAT_DIALOG_DATA);

  readonly isEdit: boolean;
  readonly form: FormGroup;

  constructor() {
    this.isEdit = !!this.data?.id;
    this.form = this.fb.group({
      name: [this.data?.name ?? '', Validators.required],
      description: [this.data?.description ?? ''],
      skillProficiencies: [this.data?.skillProficiencies?.join(', ') ?? ''],
      toolProficiencies: [this.data?.toolProficiencies?.join(', ') ?? ''],
      languages: [this.data?.languages?.join(', ') ?? ''],
      equipment: [this.data?.equipment?.join(', ') ?? ''],
      feature: [this.data?.feature ?? ''],
      featureDescription: [this.data?.featureDescription ?? ''],
      personalityTraits: [this.data?.personalityTraits?.join('\n') ?? ''],
      ideals: [this.data?.ideals?.join('\n') ?? ''],
      bonds: [this.data?.bonds?.join('\n') ?? ''],
      flaws: [this.data?.flaws?.join('\n') ?? ''],
      isActive: [this.data?.isActive ?? true],
    });
  }

  private splitCsv(value: string): string[] {
    return value ? value.split(',').map((s) => s.trim()).filter((s) => s) : [];
  }

  private splitLines(value: string): string[] {
    return value ? value.split('\n').map((s) => s.trim()).filter((s) => s) : [];
  }

  save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const v = this.form.value;
    const result: AdminBackground = {
      ...v,
      id: this.data?.id,
      skillProficiencies: this.splitCsv(v.skillProficiencies),
      toolProficiencies: this.splitCsv(v.toolProficiencies),
      languages: this.splitCsv(v.languages),
      equipment: this.splitCsv(v.equipment),
      personalityTraits: this.splitLines(v.personalityTraits),
      ideals: this.splitLines(v.ideals),
      bonds: this.splitLines(v.bonds),
      flaws: this.splitLines(v.flaws),
    };

    this.dialogRef.close(result);
  }

  cancel(): void {
    this.dialogRef.close(null);
  }
}
