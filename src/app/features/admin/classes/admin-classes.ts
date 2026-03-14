import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

import { ApiService } from '../../../core/services/api.service';
import { AdminClass, AdminClassDialog } from './admin-class-dialog';

@Component({
  selector: 'app-admin-classes',
  imports: [
    CommonModule,
    MatTableModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule,
    MatDialogModule,
    MatSnackBarModule,
    MatProgressSpinnerModule,
  ],
  templateUrl: './admin-classes.html',
  styleUrl: './admin-classes.scss',
})
export class AdminClasses implements OnInit {
  private readonly api = inject(ApiService);
  private readonly dialog = inject(MatDialog);
  private readonly snackBar = inject(MatSnackBar);

  classes = signal<AdminClass[]>([]);
  loading = signal(false);

  readonly displayedColumns = ['name', 'hitDie', 'spellcaster', 'active', 'actions'];

  ngOnInit(): void {
    this.loadClasses();
  }

  loadClasses(): void {
    this.loading.set(true);
    this.api.get<AdminClass[]>('/api/admin/classes').subscribe({
      next: (data) => {
        this.classes.set(data);
        this.loading.set(false);
      },
      error: () => {
        this.snackBar.open('Failed to load classes', 'Dismiss', { duration: 3000 });
        this.loading.set(false);
      },
    });
  }

  openDialog(cls?: AdminClass): void {
    const dialogRef = this.dialog.open(AdminClassDialog, {
      width: '90vw',
      maxWidth: '700px',
      data: cls ?? null,
      autoFocus: false,
    });

    dialogRef.afterClosed().subscribe((result: AdminClass | null) => {
      if (!result) return;

      if (result.id) {
        this.api.put<AdminClass>(`/api/admin/classes/${result.id}`, result).subscribe({
          next: () => {
            this.snackBar.open('Class updated', 'OK', { duration: 2000 });
            this.loadClasses();
          },
          error: () => this.snackBar.open('Failed to update class', 'Dismiss', { duration: 3000 }),
        });
      } else {
        this.api.post<AdminClass>('/api/admin/classes', result).subscribe({
          next: () => {
            this.snackBar.open('Class created', 'OK', { duration: 2000 });
            this.loadClasses();
          },
          error: () => this.snackBar.open('Failed to create class', 'Dismiss', { duration: 3000 }),
        });
      }
    });
  }

  deleteClass(cls: AdminClass): void {
    if (!confirm(`Are you sure you want to delete "${cls.name}"?`)) return;

    this.api.delete(`/api/admin/classes/${cls.id}`).subscribe({
      next: () => {
        this.snackBar.open('Class deleted', 'OK', { duration: 2000 });
        this.loadClasses();
      },
      error: () => this.snackBar.open('Failed to delete class', 'Dismiss', { duration: 3000 }),
    });
  }
}
