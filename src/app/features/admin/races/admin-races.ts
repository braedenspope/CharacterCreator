import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatBadgeModule } from '@angular/material/badge';
import { MatChipsModule } from '@angular/material/chips';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

import { ApiService } from '../../../core/services/api.service';
import { AdminRace, AdminRaceDialog } from './admin-race-dialog';

@Component({
  selector: 'app-admin-races',
  imports: [
    CommonModule,
    MatTableModule,
    MatButtonModule,
    MatIconModule,
    MatBadgeModule,
    MatChipsModule,
    MatDialogModule,
    MatSnackBarModule,
    MatProgressSpinnerModule,
  ],
  templateUrl: './admin-races.html',
  styleUrl: './admin-races.scss',
})
export class AdminRaces implements OnInit {
  private readonly api = inject(ApiService);
  private readonly dialog = inject(MatDialog);
  private readonly snackBar = inject(MatSnackBar);

  races = signal<AdminRace[]>([]);
  loading = signal(false);

  readonly displayedColumns = ['name', 'source', 'speed', 'size', 'active', 'actions'];

  ngOnInit(): void {
    this.loadRaces();
  }

  loadRaces(): void {
    this.loading.set(true);
    this.api.get<AdminRace[]>('/api/admin/races').subscribe({
      next: (data) => {
        this.races.set(data);
        this.loading.set(false);
      },
      error: () => {
        this.snackBar.open('Failed to load races', 'Dismiss', { duration: 3000 });
        this.loading.set(false);
      },
    });
  }

  openDialog(race?: AdminRace): void {
    const dialogRef = this.dialog.open(AdminRaceDialog, {
      width: '90vw',
      maxWidth: '600px',
      data: race ?? null,
      autoFocus: false,
    });

    dialogRef.afterClosed().subscribe((result: AdminRace | null) => {
      if (!result) return;

      if (result.id) {
        this.api.put<AdminRace>(`/api/admin/races/${result.id}`, result).subscribe({
          next: () => {
            this.snackBar.open('Race updated', 'OK', { duration: 2000 });
            this.loadRaces();
          },
          error: () => this.snackBar.open('Failed to update race', 'Dismiss', { duration: 3000 }),
        });
      } else {
        this.api.post<AdminRace>('/api/admin/races', result).subscribe({
          next: () => {
            this.snackBar.open('Race created', 'OK', { duration: 2000 });
            this.loadRaces();
          },
          error: () => this.snackBar.open('Failed to create race', 'Dismiss', { duration: 3000 }),
        });
      }
    });
  }

  deleteRace(race: AdminRace): void {
    if (!confirm(`Are you sure you want to delete "${race.name}"? This is a soft delete.`)) {
      return;
    }

    this.api.delete(`/api/admin/races/${race.id}`).subscribe({
      next: () => {
        this.snackBar.open('Race deleted', 'OK', { duration: 2000 });
        this.loadRaces();
      },
      error: () => this.snackBar.open('Failed to delete race', 'Dismiss', { duration: 3000 }),
    });
  }
}
