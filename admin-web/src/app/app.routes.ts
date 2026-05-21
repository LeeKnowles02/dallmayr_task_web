import { Routes } from '@angular/router';
import { Shell } from './layout/shell/shell';
import { Login } from './features/auth/login';
import { authGuard } from './core/auth/auth.guard';
import { adminGuard } from './core/auth/admin.guard';

export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  { path: 'login', component: Login },
  {
    path: '',
    component: Shell,
    canActivate: [authGuard, adminGuard],
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      {
        path: 'dashboard',
        loadComponent: () => import('./features/dashboard/dashboard').then(m => m.Dashboard)
      },
      {
        path: 'technicians',
        loadComponent: () => import('./features/technicians/technicians').then(m => m.Technicians)
      },
      {
        path: 'customers',
        loadComponent: () => import('./features/customers/customers').then(m => m.Customers)
      },
      {
        path: 'tasks',
        children: [
          { path: '', redirectTo: '/dashboard', pathMatch: 'full' },
          {
            path: 'new',
            loadComponent: () => import('./features/tasks/task-form/task-form').then(m => m.TaskForm)
          },
          {
            path: ':id',
            loadComponent: () => import('./features/tasks/task-detail/task-detail').then(m => m.TaskDetail)
          },
        ]
      },
      {
        path: 'machines',
        loadComponent: () => import('./features/machines/machines').then(m => m.Machines)
      },
      {
        path: 'history',
        loadComponent: () => import('./features/history/history').then(m => m.History)
      },
      {
        path: 'settings',
        loadComponent: () => import('./features/settings/settings').then(m => m.Settings)
      },
    ]
  },
  { path: '**', redirectTo: 'login' }
];
