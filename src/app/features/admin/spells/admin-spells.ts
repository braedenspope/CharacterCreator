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
import { AdminSpell, AdminSpellDialog } from './admin-spell-dialog';

@Component({
  selector: 'app-admin-spells',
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
  templateUrl: './admin-spells.html',
  styleUrl: './admin-spells.scss',
})
export class AdminSpells implements OnInit, AfterViewInit {
  private readonly api = inject(ApiService);
  private readonly dialog = inject(MatDialog);
  private readonly snackBar = inject(MatSnackBar);

  @ViewChild(MatSort) sort!: MatSort;
  @ViewChild(MatPaginator) paginator!: MatPaginator;

  dataSource = new MatTableDataSource<AdminSpell>([]);
  loading = signal(false);

  filterLevel = signal<number | null>(null);
  filterSchool = signal<string>('');

  readonly displayedColumns = ['name', 'level', 'school', 'castingTime', 'concentration', 'active', 'actions'];

  readonly schools = [
    'Abjuration', 'Conjuration', 'Divination', 'Enchantment',
    'Evocation', 'Illusion', 'Necromancy', 'Transmutation',
  ];

  readonly spellLevels = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

  ngOnInit(): void {
    this.loadSpells();

    this.dataSource.filterPredicate = (data: AdminSpell, filter: string) => {
      const parsed = JSON.parse(filter);
      const matchesSearch = !parsed.search ||
        data.name.toLowerCase().includes(parsed.search.toLowerCase());
      const matchesLevel = parsed.level === null || data.level === parsed.level;
      const matchesSchool = !parsed.school || data.school === parsed.school;
      return matchesSearch && matchesLevel && matchesSchool;
    };
  }

  ngAfterViewInit(): void {
    this.dataSource.sort = this.sort;
    this.dataSource.paginator = this.paginator;
  }

  loadSpells(): void {
    this.loading.set(true);
    this.api.get<AdminSpell[]>('/api/admin/spells').subscribe({
      next: (data) => {
        this.dataSource.data = data;
        this.loading.set(false);
      },
      error: () => {
        this.snackBar.open('Failed to load spells', 'Dismiss', { duration: 3000 });
        this.loading.set(false);
      },
    });
  }

  applySearch(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.applyFilter(value, this.filterLevel(), this.filterSchool());
  }

  onLevelChange(level: number | null): void {
    this.filterLevel.set(level);
    this.applyFilter('', level, this.filterSchool());
  }

  onSchoolChange(school: string): void {
    this.filterSchool.set(school);
    this.applyFilter('', this.filterLevel(), school);
  }

  private applyFilter(search: string, level: number | null, school: string): void {
    this.dataSource.filter = JSON.stringify({ search, level, school });
    if (this.dataSource.paginator) {
      this.dataSource.paginator.firstPage();
    }
  }

  getLevelLabel(level: number): string {
    return level === 0 ? 'Cantrip' : `Level ${level}`;
  }

  openDialog(spell?: AdminSpell): void {
    const dialogRef = this.dialog.open(AdminSpellDialog, {
      width: '90vw',
      maxWidth: '650px',
      data: spell ?? null,
      autoFocus: false,
    });

    dialogRef.afterClosed().subscribe((result: AdminSpell | null) => {
      if (!result) return;

      if (result.id) {
        this.api.put<AdminSpell>(`/api/admin/spells/${result.id}`, result).subscribe({
          next: () => {
            this.snackBar.open('Spell updated', 'OK', { duration: 2000 });
            this.loadSpells();
          },
          error: () => this.snackBar.open('Failed to update spell', 'Dismiss', { duration: 3000 }),
        });
      } else {
        this.api.post<AdminSpell>('/api/admin/spells', result).subscribe({
          next: () => {
            this.snackBar.open('Spell created', 'OK', { duration: 2000 });
            this.loadSpells();
          },
          error: () => this.snackBar.open('Failed to create spell', 'Dismiss', { duration: 3000 }),
        });
      }
    });
  }

  deleteSpell(spell: AdminSpell): void {
    if (!confirm(`Are you sure you want to delete "${spell.name}"?`)) return;

    this.api.delete(`/api/admin/spells/${spell.id}`).subscribe({
      next: () => {
        this.snackBar.open('Spell deleted', 'OK', { duration: 2000 });
        this.loadSpells();
      },
      error: () => this.snackBar.open('Failed to delete spell', 'Dismiss', { duration: 3000 }),
    });
  }
}
