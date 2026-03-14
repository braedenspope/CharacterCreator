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
import { AdminBackground, AdminBackgroundDialog } from './admin-background-dialog';

@Component({
  selector: 'app-admin-backgrounds',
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
  templateUrl: './admin-backgrounds.html',
  styleUrl: './admin-backgrounds.scss',
})
export class AdminBackgrounds implements OnInit {
  private readonly api = inject(ApiService);
  private readonly dialog = inject(MatDialog);
  private readonly snackBar = inject(MatSnackBar);

  backgrounds = signal<AdminBackground[]>([]);
  loading = signal(false);

  readonly displayedColumns = ['name', 'feature', 'skills', 'active', 'actions'];

  ngOnInit(): void {
    this.loadBackgrounds();
  }

  loadBackgrounds(): void {
    this.loading.set(true);
    this.api.get<AdminBackground[]>('/api/admin/backgrounds').subscribe({
      next: (data) => {
        this.backgrounds.set(data);
        this.loading.set(false);
      },
      error: () => {
        this.snackBar.open('Failed to load backgrounds', 'Dismiss', { duration: 3000 });
        this.loading.set(false);
      },
    });
  }

  openDialog(bg?: AdminBackground): void {
    const dialogRef = this.dialog.open(AdminBackgroundDialog, {
      width: '90vw',
      maxWidth: '600px',
      data: bg ?? null,
      autoFocus: false,
    });

    dialogRef.afterClosed().subscribe((result: AdminBackground | null) => {
      if (!result) return;

      if (result.id) {
        this.api.put<AdminBackground>(`/api/admin/backgrounds/${result.id}`, result).subscribe({
          next: () => {
            this.snackBar.open('Background updated', 'OK', { duration: 2000 });
            this.loadBackgrounds();
          },
          error: () => this.snackBar.open('Failed to update background', 'Dismiss', { duration: 3000 }),
        });
      } else {
        this.api.post<AdminBackground>('/api/admin/backgrounds', result).subscribe({
          next: () => {
            this.snackBar.open('Background created', 'OK', { duration: 2000 });
            this.loadBackgrounds();
          },
          error: () => this.snackBar.open('Failed to create background', 'Dismiss', { duration: 3000 }),
        });
      }
    });
  }

  deleteBackground(bg: AdminBackground): void {
    if (!confirm(`Are you sure you want to delete "${bg.name}"?`)) return;

    this.api.delete(`/api/admin/backgrounds/${bg.id}`).subscribe({
      next: () => {
        this.snackBar.open('Background deleted', 'OK', { duration: 2000 });
        this.loadBackgrounds();
      },
      error: () => this.snackBar.open('Failed to delete background', 'Dismiss', { duration: 3000 }),
    });
  }
}
