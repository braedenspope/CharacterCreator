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
import { AdminFeat, AdminFeatDialog } from './admin-feat-dialog';

@Component({
  selector: 'app-admin-feats',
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
  templateUrl: './admin-feats.html',
  styleUrl: './admin-feats.scss',
})
export class AdminFeats implements OnInit {
  private readonly api = inject(ApiService);
  private readonly dialog = inject(MatDialog);
  private readonly snackBar = inject(MatSnackBar);

  feats = signal<AdminFeat[]>([]);
  loading = signal(false);

  readonly displayedColumns = ['name', 'prerequisite', 'active', 'actions'];

  ngOnInit(): void {
    this.loadFeats();
  }

  loadFeats(): void {
    this.loading.set(true);
    this.api.get<AdminFeat[]>('/api/admin/feats').subscribe({
      next: (data) => {
        this.feats.set(data);
        this.loading.set(false);
      },
      error: () => {
        this.snackBar.open('Failed to load feats', 'Dismiss', { duration: 3000 });
        this.loading.set(false);
      },
    });
  }

  openDialog(feat?: AdminFeat): void {
    const dialogRef = this.dialog.open(AdminFeatDialog, {
      width: '90vw',
      maxWidth: '600px',
      data: feat ?? null,
      autoFocus: false,
    });

    dialogRef.afterClosed().subscribe((result: AdminFeat | null) => {
      if (!result) return;

      if (result.id) {
        this.api.put<AdminFeat>(`/api/admin/feats/${result.id}`, result).subscribe({
          next: () => {
            this.snackBar.open('Feat updated', 'OK', { duration: 2000 });
            this.loadFeats();
          },
          error: () => this.snackBar.open('Failed to update feat', 'Dismiss', { duration: 3000 }),
        });
      } else {
        this.api.post<AdminFeat>('/api/admin/feats', result).subscribe({
          next: () => {
            this.snackBar.open('Feat created', 'OK', { duration: 2000 });
            this.loadFeats();
          },
          error: () => this.snackBar.open('Failed to create feat', 'Dismiss', { duration: 3000 }),
        });
      }
    });
  }

  deleteFeat(feat: AdminFeat): void {
    if (!confirm(`Are you sure you want to delete "${feat.name}"?`)) return;

    this.api.delete(`/api/admin/feats/${feat.id}`).subscribe({
      next: () => {
        this.snackBar.open('Feat deleted', 'OK', { duration: 2000 });
        this.loadFeats();
      },
      error: () => this.snackBar.open('Failed to delete feat', 'Dismiss', { duration: 3000 }),
    });
  }
}
