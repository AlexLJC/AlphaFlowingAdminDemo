
import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { AuthService } from '../../core/auth.service';

@Component({
  standalone: true,
  selector: 'app-login',
  imports: [CommonModule, ReactiveFormsModule, RouterLink, MatCardModule, MatInputModule, MatButtonModule],
  template: `
    <div class="login-wrap">
      <mat-card>
        <h2>Login</h2>
        <form [formGroup]="form" (ngSubmit)="submit()">
          <mat-form-field appearance="outline" class="w">
            <mat-label>Login</mat-label>
            <input matInput formControlName="login">
          </mat-form-field>
          <mat-form-field appearance="outline" class="w">
            <mat-label>Password Hash</mat-label>
            <input matInput formControlName="passwordHash">
          </mat-form-field>
          <button mat-raised-button color="primary" class="w" [disabled]="form.invalid || busy">Login</button>
        </form>
        <p class="err" *ngIf="error">{{ error }}</p>
      </mat-card>
    </div>
  `,
  styles: [`
    .login-wrap { display:flex; align-items:center; justify-content:center; height:100vh; }
    mat-card { width: 360px; }
    .w { width: 100%; }
    .err { color: #ef4444; }
  `]
})
export class LoginComponent {
  fb = inject(FormBuilder);
  auth = inject(AuthService);
  router = inject(Router);

  form = this.fb.group({ login: ['admin', Validators.required], passwordHash: ['', Validators.required] });
  busy = false;
  error: string | null = null;

  submit() {
    if (this.form.invalid || this.busy) return;
    this.busy = true; this.error = null;
    this.auth.login(this.form.value as any).subscribe({
      next: (jwt) => { this.auth.setAuth(jwt as any, ['admin']); this.router.navigateByUrl('/'); },
      error: (e) => { this.error = e?.error || e?.message || 'Login failed'; this.busy = false; },
      complete: () => this.busy = false
    });
  }
}
