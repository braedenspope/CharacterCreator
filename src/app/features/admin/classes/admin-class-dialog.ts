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
import { MatTabsModule } from '@angular/material/tabs';
import { MatDividerModule } from '@angular/material/divider';
import { MatChipsModule } from '@angular/material/chips';

export interface AdminClass {
  id?: number;
  name: string;
  description: string;
  hitDie: number;
  primaryAbility: string;
  savingThrowProficiencies: string[];
  armorProficiencies: string[];
  weaponProficiencies: string[];
  skillChoices: string[];
  numSkillChoices: number;
  isSpellcaster: boolean;
  isActive: boolean;
  subclasses: AdminSubclass[];
  features: AdminClassFeature[];
}

export interface AdminSubclass {
  id?: number;
  name: string;
  description: string;
  features: AdminClassFeature[];
}

export interface AdminClassFeature {
  id?: number;
  name: string;
  description: string;
  level: number;
}

@Component({
  selector: 'app-admin-class-dialog',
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
    MatTabsModule,
    MatDividerModule,
    MatChipsModule,
  ],
  templateUrl: './admin-class-dialog.html',
  styleUrl: './admin-class-dialog.scss',
})
export class AdminClassDialog {
  private readonly fb = inject(FormBuilder);
  private readonly dialogRef = inject(MatDialogRef<AdminClassDialog>);
  readonly data: AdminClass | null = inject(MAT_DIALOG_DATA);

  readonly hitDice = [6, 8, 10, 12];
  readonly abilities = ['Strength', 'Dexterity', 'Constitution', 'Intelligence', 'Wisdom', 'Charisma'];
  readonly isEdit: boolean;
  readonly form: FormGroup;

  constructor() {
    this.isEdit = !!this.data?.id;
    this.form = this.fb.group({
      name: [this.data?.name ?? '', Validators.required],
      description: [this.data?.description ?? ''],
      hitDie: [this.data?.hitDie ?? 8, Validators.required],
      primaryAbility: [this.data?.primaryAbility ?? '', Validators.required],
      savingThrowProficiencies: [this.data?.savingThrowProficiencies?.join(', ') ?? ''],
      armorProficiencies: [this.data?.armorProficiencies?.join(', ') ?? ''],
      weaponProficiencies: [this.data?.weaponProficiencies?.join(', ') ?? ''],
      skillChoices: [this.data?.skillChoices?.join(', ') ?? ''],
      numSkillChoices: [this.data?.numSkillChoices ?? 2, [Validators.required, Validators.min(0)]],
      isSpellcaster: [this.data?.isSpellcaster ?? false],
      isActive: [this.data?.isActive ?? true],
      subclasses: this.fb.array(
        this.data?.subclasses?.map((s) => this.createSubclassGroup(s)) ?? []
      ),
      features: this.fb.array(
        this.data?.features?.map((f) => this.createFeatureGroup(f)) ?? []
      ),
    });
  }

  get subclasses(): FormArray {
    return this.form.get('subclasses') as FormArray;
  }

  get features(): FormArray {
    return this.form.get('features') as FormArray;
  }

  getSubclassFeatures(subclassIndex: number): FormArray {
    return this.subclasses.at(subclassIndex).get('features') as FormArray;
  }

  private createFeatureGroup(feature?: AdminClassFeature): FormGroup {
    return this.fb.group({
      id: [feature?.id],
      name: [feature?.name ?? '', Validators.required],
      description: [feature?.description ?? ''],
      level: [feature?.level ?? 1, [Validators.required, Validators.min(1), Validators.max(20)]],
    });
  }

  private createSubclassGroup(subclass?: AdminSubclass): FormGroup {
    return this.fb.group({
      id: [subclass?.id],
      name: [subclass?.name ?? '', Validators.required],
      description: [subclass?.description ?? ''],
      features: this.fb.array(
        subclass?.features?.map((f) => this.createFeatureGroup(f)) ?? []
      ),
    });
  }

  addFeature(): void {
    this.features.push(this.createFeatureGroup());
  }

  removeFeature(index: number): void {
    this.features.removeAt(index);
  }

  addSubclass(): void {
    this.subclasses.push(this.createSubclassGroup());
  }

  removeSubclass(index: number): void {
    this.subclasses.removeAt(index);
  }

  addSubclassFeature(subclassIndex: number): void {
    this.getSubclassFeatures(subclassIndex).push(this.createFeatureGroup());
  }

  removeSubclassFeature(subclassIndex: number, featureIndex: number): void {
    this.getSubclassFeatures(subclassIndex).removeAt(featureIndex);
  }

  private splitCsv(value: string): string[] {
    return value ? value.split(',').map((s) => s.trim()).filter((s) => s) : [];
  }

  save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const v = this.form.value;
    const result: AdminClass = {
      ...v,
      id: this.data?.id,
      savingThrowProficiencies: this.splitCsv(v.savingThrowProficiencies),
      armorProficiencies: this.splitCsv(v.armorProficiencies),
      weaponProficiencies: this.splitCsv(v.weaponProficiencies),
      skillChoices: this.splitCsv(v.skillChoices),
    };

    this.dialogRef.close(result);
  }

  cancel(): void {
    this.dialogRef.close(null);
  }
}
