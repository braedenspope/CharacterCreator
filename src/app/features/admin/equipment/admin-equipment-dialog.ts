import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';

export interface AdminEquipment {
  id?: number;
  name: string;
  category: string;
  costAmount: number;
  costUnit: string;
  weight: number;
  description: string;
  properties: string[];
  damage: string;
  damageType: string;
  armorClass: string;
  isActive: boolean;
}

@Component({
  selector: 'app-admin-equipment-dialog',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatSlideToggleModule,
  ],
  templateUrl: './admin-equipment-dialog.html',
  styleUrl: './admin-equipment-dialog.scss',
})
export class AdminEquipmentDialog {
  private readonly fb = inject(FormBuilder);
  private readonly dialogRef = inject(MatDialogRef<AdminEquipmentDialog>);
  readonly data: AdminEquipment | null = inject(MAT_DIALOG_DATA);

  readonly categories = [
    'Weapon', 'Armor', 'Adventuring Gear', 'Tools', 'Mounts & Vehicles', 'Trade Goods',
  ];

  readonly costUnits = ['cp', 'sp', 'ep', 'gp', 'pp'];

  readonly damageTypes = [
    '', 'Bludgeoning', 'Piercing', 'Slashing', 'Acid', 'Cold', 'Fire',
    'Force', 'Lightning', 'Necrotic', 'Poison', 'Psychic', 'Radiant', 'Thunder',
  ];

  readonly isEdit: boolean;
  readonly form: FormGroup;

  constructor() {
    this.isEdit = !!this.data?.id;
    this.form = this.fb.group({
      name: [this.data?.name ?? '', Validators.required],
      category: [this.data?.category ?? '', Validators.required],
      costAmount: [this.data?.costAmount ?? 0, [Validators.required, Validators.min(0)]],
      costUnit: [this.data?.costUnit ?? 'gp', Validators.required],
      weight: [this.data?.weight ?? 0, [Validators.required, Validators.min(0)]],
      description: [this.data?.description ?? ''],
      properties: [this.data?.properties?.join(', ') ?? ''],
      damage: [this.data?.damage ?? ''],
      damageType: [this.data?.damageType ?? ''],
      armorClass: [this.data?.armorClass ?? ''],
      isActive: [this.data?.isActive ?? true],
    });
  }

  get isWeapon(): boolean {
    return this.form.get('category')?.value === 'Weapon';
  }

  get isArmor(): boolean {
    return this.form.get('category')?.value === 'Armor';
  }

  save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const v = this.form.value;
    const result: AdminEquipment = {
      ...v,
      id: this.data?.id,
      properties: v.properties
        ? v.properties.split(',').map((s: string) => s.trim()).filter((s: string) => s)
        : [],
    };

    this.dialogRef.close(result);
  }

  cancel(): void {
    this.dialogRef.close(null);
  }
}
