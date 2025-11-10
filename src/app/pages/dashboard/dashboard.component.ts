
import { Component } from '@angular/core';
import { MatCardModule } from '@angular/material/card';

@Component({
  standalone: true,
  selector: 'app-dashboard',
  imports: [MatCardModule],
  template: `
    <h2 class="page-title">Dashboard</h2>
    <div class="cards">
      <mat-card>Quick Links / KPIs placeholder</mat-card>
      <mat-card>Health Checks</mat-card>
      <mat-card>Recent Changes</mat-card>
    </div>
  `,
  styles: [`.cards { display:grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; }`]
})
export class DashboardComponent {}
