import { Routes } from '@angular/router';

export const ADMIN_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./admin-shell/admin-shell.component').then((m) => m.AdminShellComponent),
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
      {
        path: 'dashboard',
        data: { breadcrumb: 'Admin Dashboard' },
        loadComponent: () => import('./dashboard/dashboard.component').then((m) => m.AdminDashboardComponent),
      },
      {
        path: 'subjects',
        data: { breadcrumb: 'Subjects' },
        loadComponent: () => import('./subjects/subjects.component').then((m) => m.SubjectsComponent),
      },
      {
        path: 'modules',
        data: { breadcrumb: 'Modules' },
        loadComponent: () => import('./modules/modules.component').then((m) => m.ModulesComponent),
      },
      {
        path: 'topics',
        data: { breadcrumb: 'Topics' },
        loadComponent: () => import('./topics/topics.component').then((m) => m.TopicsComponent),
      },
      {
        path: 'users',
        data: { breadcrumb: 'Users' },
        loadComponent: () => import('./users/users.component').then((m) => m.UsersComponent),
      },
      {
        path: 'audit-logs',
        data: { breadcrumb: 'Audit Logs' },
        loadComponent: () => import('./audit-logs/audit-logs.component').then((m) => m.AuditLogsComponent),
      },
    ],
  },
];
