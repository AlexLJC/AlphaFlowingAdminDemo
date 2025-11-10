
import { Routes } from '@angular/router';
import { canActivateAuth } from './core/auth.guard';

export const routes: Routes = [
  { path: 'login', loadComponent: () => import('./pages/login/login.component').then(m => m.LoginComponent) },
  { path: '', canActivate: [canActivateAuth], loadComponent: () => import('./layout/shell.component').then(m => m.ShellComponent), children: [
    { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
    { path: 'dashboard', loadComponent: () => import('./pages/dashboard/dashboard.component').then(m => m.DashboardComponent), data: { breadcrumb: 'Dashboard' } },
    { path: 'instruments', loadComponent: () => import('./pages/instruments/instruments.component').then(m => m.InstrumentsComponent), data: { breadcrumb: 'Instruments', roles: ['admin','ops'] } },
    { path: 'customer', loadComponent: () => import('./pages/customer/customer.component').then(m => m.CustomerComponent), data: { breadcrumb: 'Customer', roles: ['admin','ops'] } },
    { path: 'admins', loadComponent: () => import('./pages/admins/admins.component').then(m => m.AdminsComponent), data: { breadcrumb: 'Admins', roles: ['admin'] } },
    { path: 'lp', loadComponent: () => import('./pages/lp/lp.component').then(m => m.LpComponent), data: { breadcrumb: 'LP & Brokers', roles: ['admin'] } },
    
{ path: 'hedge-rules', loadComponent: () => import('./pages/hedge-rules/hedge-rules.component').then(m => m.HedgeRulesComponent), data: { breadcrumb: 'Hedge Rules', roles: ['admin','ops'] } },
{ path: 'hedge-orders', loadComponent: () => import('./pages/hedge-orders/hedge-orders.component').then(m => m.HedgeOrdersComponent), data: { breadcrumb: 'Hedge Orders', roles: ['admin','ops'] } },
{ path: 'customer-orders', loadComponent: () => import('./pages/customer-orders/customer-orders.component').then(m => m.CustomerOrdersComponent), data: { breadcrumb: 'Customer Orders', roles: ['admin','ops'] } },
    { path: '**', loadComponent: () => import('./pages/not-found/not-found.component').then(m => m.NotFoundComponent) }
  ]}
];
