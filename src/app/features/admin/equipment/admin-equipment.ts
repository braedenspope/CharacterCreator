import { Component, inject, signal, OnInit, ViewChild, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableModule, MatTableDataSource } from '@angular/material/table';
import { MatSortModule, MatSort } from '@angular/material/sort';
import { MatPaginatorModule, MatPaginator } from '@angular/material/paginator';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

import { ApiService } from '../../../core/services/api.service';
import { AdminEquipment, AdminEquipmentDialog } from './admin-equipment-dialog';

@Component({
  selector: 'app-admin-equipment',
  imports: [
    CommonModule,
    MatTableModule,
    MatSortModule,
    MatPaginatorModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule,
    MatDialogModule,
    MatSnackBarModule,
    MatProgressSpinnerModule,
  ],
  templateUrl: './admin-equipment.html',
  styleUrl: './admin-equipment.scss',
})
export class AdminEquipmentComponent implements OnInit, AfterViewInit {
  private readonly api = inject(ApiService);
  private readonly dialog = inject(MatDialog);
  private readonly snackBar = inject(MatSnackBar);

  @ViewChild(MatSort) sort!: MatSort;
  @ViewChild(MatPaginator) paginator!: MatPaginator;

  dataSource = new MatTableDataSource<AdminEquipment>([]);
  loading = signal(false);
  filterCategory = signal<string>('');

  readonly displayedColumns = ['name', 'category', 'cost', 'weight', 'active', 'actions'];

  readonly categories = [
    'Weapon', 'Armor', 'Adventuring Gear', 'Tools', 'Mounts & Vehicles', 'Trade Goods',
  ];

  ngOnInit(): void {
    this.loadEquipment();

    this.dataSource.filterPredicate = (data: AdminEquipment, filter: string) => {
      const parsed = JSON.parse(filter);
      const matchesSearch = !parsed.search ||
        data.name.toLowerCase().includes(parsed.search.toLowerCase());
      const matchesCategory = !parsed.category || data.category === parsed.category;
      return matchesSearch && matchesCategory;
    };
  }

  ngAfterViewInit(): void {
    this.dataSource.sort = this.sort;
    this.dataSource.paginator = this.paginator;
  }

  loadEquipment(): void {
    this.loading.set(true);
    this.api.get<AdminEquipment[]>('/api/admin/equipment').subscribe({
      next: (data) => {
        this.dataSource.data = data;
        this.loading.set(false);
      },
      error: () => {
        this.snackBar.open('Failed to load equipment', 'Dismiss', { duration: 3000 });
        this.loading.set(false);
      },
    });
  }

  applySearch(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.applyFilter(value, this.filterCategory());
  }

  onCategoryChange(category: string): void {
    this.filterCategory.set(category);
    this.applyFilter('', category);
  }

  private applyFilter(search: string, category: string): void {
    this.dataSource.filter = JSON.stringify({ search, category });
    if (this.dataSource.paginator) {
      this.dataSource.paginator.firstPage();
    }
  }

  formatCost(item: AdminEquipment): string {
    return `${item.costAmount} ${item.costUnit}`;
  }

  openDialog(item?: AdminEquipment): void {
    const dialogRef = this.dialog.open(AdminEquipmentDialog, {
      width: '90vw',
      maxWidth: '600px',
      data: item ?? null,
      autoFocus: false,
    });

    dialogRef.afterClosed().subscribe((result: AdminEquipment | null) => {
      if (!result) return;

      if (result.id) {
        this.api.put<AdminEquipment>(`/api/admin/equipment/${result.id}`, result).subscribe({
          next: () => {
            this.snackBar.open('Equipment updated', 'OK', { duration: 2000 });
            this.loadEquipment();
          },
          error: () => this.snackBar.open('Failed to update equipment', 'Dismiss', { duration: 3000 }),
        });
      } else {
        this.api.post<AdminEquipment>('/api/admin/equipment', result).subscribe({
          next: () => {
            this.snackBar.open('Equipment created', 'OK', { duration: 2000 });
            this.loadEquipment();
          },
          error: () => this.snackBar.open('Failed to create equipment', 'Dismiss', { duration: 3000 }),
        });
      }
    });
  }

  deleteEquipment(item: AdminEquipment): void {
    if (!confirm(`Are you sure you want to delete "${item.name}"?`)) return;

    this.api.delete(`/api/admin/equipment/${item.id}`).subscribe({
      next: () => {
        this.snackBar.open('Equipment deleted', 'OK', { duration: 2000 });
        this.loadEquipment();
      },
      error: () => this.snackBar.open('Failed to delete equipment', 'Dismiss', { duration: 3000 }),
    });
  }
}
