import { Routes } from '@angular/router';
import { adminGuard } from './core/guards/admin.guard';

export const routes: Routes = [
  {
    path: 'login',
    loadComponent: () =>
      import('./features/auth/login/login').then((m) => m.Login),
  },
  {
    path: 'admin',
    canActivate: [adminGuard],
    loadComponent: () =>
      import('./features/admin/admin-shell').then((m) => m.AdminShell),
    children: [
      { path: '', redirectTo: 'races', pathMatch: 'full' },
      {
        path: 'races',
        loadComponent: () =>
          import('./features/admin/races/admin-races').then((m) => m.AdminRaces),
      },
      {
        path: 'classes',
        loadComponent: () =>
          import('./features/admin/classes/admin-classes').then((m) => m.AdminClasses),
      },
      {
        path: 'backgrounds',
        loadComponent: () =>
          import('./features/admin/backgrounds/admin-backgrounds').then((m) => m.AdminBackgrounds),
      },
      {
        path: 'spells',
        loadComponent: () =>
          import('./features/admin/spells/admin-spells').then((m) => m.AdminSpells),
      },
      {
        path: 'equipment',
        loadComponent: () =>
          import('./features/admin/equipment/admin-equipment').then((m) => m.AdminEquipmentComponent),
      },
      {
        path: 'feats',
        loadComponent: () =>
          import('./features/admin/feats/admin-feats').then((m) => m.AdminFeats),
      },
    ],
  },
  {
    path: 'create',
    loadComponent: () =>
      import('./features/character-creator/character-creator').then((m) => m.CharacterCreator),
  },
  { path: '', redirectTo: 'create', pathMatch: 'full' },
  { path: '**', redirectTo: 'create' },
];
