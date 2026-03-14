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

export interface AdminRace {
  id?: number;
  name: string;
  source: string;
  description: string;
  speed: number;
  size: string;
  languages: string[];
  traits: { name: string; description: string }[];
  isActive: boolean;
}

@Component({
  selector: 'app-admin-race-dialog',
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
  templateUrl: './admin-race-dialog.html',
  styleUrl: './admin-race-dialog.scss',
})
export class AdminRaceDialog {
  private readonly fb = inject(FormBuilder);
  private readonly dialogRef = inject(MatDialogRef<AdminRaceDialog>);
  readonly data: AdminRace | null = inject(MAT_DIALOG_DATA);

  readonly sizes = ['Tiny', 'Small', 'Medium', 'Large', 'Huge', 'Gargantuan'];
  readonly isEdit: boolean;
  readonly form: FormGroup;

  constructor() {
    this.isEdit = !!this.data?.id;
    this.form = this.fb.group({
      name: [this.data?.name ?? '', Validators.required],
      source: [this.data?.source ?? 'PHB', Validators.required],
      speed: [this.data?.speed ?? 30, [Validators.required, Validators.min(0)]],
      size: [this.data?.size ?? 'Medium', Validators.required],
      description: [this.data?.description ?? ''],
      languages: [this.data?.languages?.join(', ') ?? ''],
      traits: this.fb.array(
        this.data?.traits?.map((t) =>
          this.fb.group({
            name: [t.name, Validators.required],
            description: [t.description, Validators.required],
          })
        ) ?? []
      ),
      isActive: [this.data?.isActive ?? true],
    });
  }

  get traits(): FormArray {
    return this.form.get('traits') as FormArray;
  }

  addTrait(): void {
    this.traits.push(
      this.fb.group({
        name: ['', Validators.required],
        description: ['', Validators.required],
      })
    );
  }

  removeTrait(index: number): void {
    this.traits.removeAt(index);
  }

  save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const value = this.form.value;
    const result: AdminRace = {
      ...value,
      id: this.data?.id,
      languages: value.languages
        ? value.languages.split(',').map((l: string) => l.trim()).filter((l: string) => l)
        : [],
      traits: value.traits,
    };

    this.dialogRef.close(result);
  }

  cancel(): void {
    this.dialogRef.close(null);
  }
}
