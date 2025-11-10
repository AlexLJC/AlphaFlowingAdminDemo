
import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { MatButtonModule } from '@angular/material/button';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { BreadcrumbService } from '../core/breadcrumb.service';
import { AuthService } from '../core/auth.service';

@Component({
  standalone: true,
  selector: 'app-shell',
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive, MatSidenavModule, MatToolbarModule, MatIconModule, MatListModule, MatButtonModule, MatSnackBarModule],
  template: `
  <mat-sidenav-container class="layout">
    <mat-sidenav mode="side" [opened]="opened()" (openedChange)="opened.set($event)">
      <div class="brand">Alpha Admin</div>
      <mat-nav-list>
        <a mat-list-item routerLink="/dashboard" routerLinkActive="active">Dashboard</a>
        <a mat-list-item routerLink="/instruments" routerLinkActive="active">Instruments</a>
        <a mat-list-item routerLink="/customer" routerLinkActive="active">Customer</a>
        <a mat-list-item routerLink="/lp" routerLinkActive="active">LP & Brokers</a>
        <a mat-list-item routerLink="/admins" routerLinkActive="active">Admins</a>
        <a mat-list-item routerLink="/hedge-rules">Hedge Rules</a>
  <a mat-list-item routerLink="/hedge-orders">Hedge Orders</a>
  <a mat-list-item routerLink="/customer-orders">Customer Orders</a>
</mat-nav-list>
    </mat-sidenav>

    <mat-sidenav-content>
      <mat-toolbar color="primary" class="toolbar">
        <button mat-icon-button (click)="opened.set(!opened())"><mat-icon>menu</mat-icon></button>
        <span class="crumbs">
          <ng-container *ngFor="let c of bc.crumbs() ; let last = last">
            <a [routerLink]="c.url">{{ c.label }}</a><span *ngIf="!last"> / </span>
          </ng-container>
        </span>
        <span class="fill"></span>
        <button mat-button (click)="toggleTheme()"><mat-icon>dark_mode</mat-icon> Theme</button>
        <button mat-button (click)="logout()"><mat-icon>logout</mat-icon> Logout</button>
      </mat-toolbar>
      <div class="container">
        <router-outlet></router-outlet>
      </div>
    </mat-sidenav-content>
  </mat-sidenav-container>
  `,
  styles: [`
    .layout { height: 100vh; }
    .brand { font-weight: 700; padding: 16px; }
    .toolbar { height: var(--header-h); }
    .fill { flex: 1 1 auto; }
    a.active { font-weight: 600; }
  `]
})
export class ShellComponent {
  bc = inject(BreadcrumbService);
  auth = inject(AuthService);
  opened = signal(true);
  snack = inject(MatSnackBar);

  toggleTheme() {
    const html = document.documentElement;
    const cur = html.getAttribute('data-theme') || 'dark';
    html.setAttribute('data-theme', cur === 'dark' ? 'light' : 'dark');
    this.snack.open(`Theme: ${cur === 'dark' ? 'light' : 'dark'}`, 'OK', { duration: 1500 });
  }
  logout() {
    this.auth.clear();
    location.href = '/login';
  }
}
