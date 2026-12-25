import { Routes } from '@angular/router';

export const STUDENT_ROUTES: Routes = [
  {
    path: 'dashboard',
    data: { breadcrumb: 'Dashboard' },
    loadComponent: () => import('./dashboard/dashboard.component').then((m) => m.DashboardComponent),
  },
  {
    path: 'study',
    data: { breadcrumb: 'Study' },
    loadComponent: () => import('./study/study.component').then((m) => m.StudyComponent),
  },
  {
    path: 'profile',
    data: { breadcrumb: 'Profile' },
    loadComponent: () => import('./profile/profile.component').then((m) => m.ProfileComponent),
  },
  {
    path: 'progress',
    data: { breadcrumb: 'Progress' },
    loadComponent: () => import('./progress/progress.component').then((m) => m.ProgressComponent),
  },
];
