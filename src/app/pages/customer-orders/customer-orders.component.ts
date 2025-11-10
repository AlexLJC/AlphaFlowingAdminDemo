
import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { FormsModule } from '@angular/forms';
import { AlphaHedgeService } from '../../core/alpha-hedge.service';

@Component({
  standalone: true,
  selector: 'app-customer-orders',
  imports: [CommonModule, MatTableModule, MatButtonModule, MatFormFieldModule, MatInputModule, FormsModule],
  template: `
  <div class="p-4">
    <h2>Customer Orders</h2>
    <div class="flex items-center space-x-2">
      <button mat-raised-button color="primary" (click)="loadAll()">Load All</button>
      <mat-form-field appearance="outline">
        <mat-label>Ticket</mat-label>
        <input matInput type="number" [(ngModel)]="ticket">
      </mat-form-field>
      <button mat-raised-button (click)="loadTicket()">Load Ticket</button>
    </div>

    <ng-container *ngIf="rows?.length">
      <table mat-table [dataSource]="rows" class="mat-elevation-z2 mt-4 w-full">
        <ng-container *ngFor="let c of cols" [matColumnDef]="c">
          <th mat-header-cell *matHeaderCellDef>{{ c }}</th>
          <td mat-cell *matCellDef="let r">{{ r[c] }}</td>
        </ng-container>
        <tr mat-header-row *matHeaderRowDef="cols"></tr>
        <tr mat-row *matRowDef="let row; columns: cols;"></tr>
      </table>
    </ng-container>
  </div>
  `
})
export class CustomerOrdersComponent {
  private api = inject(AlphaHedgeService);
  rows: any[] = [];
  cols: string[] = [];
  ticket?: number;

  private deriveCols(data: any[]){
    const set = new Set<string>();
    data.forEach(r => Object.keys(r || {}).forEach(k => set.add(k)));
    this.cols = Array.from(set);
  }

  loadAll(){
    this.api.getAllCustomerOrders().subscribe({
      next: r => { this.rows = r || []; this.deriveCols(this.rows); }
    });
  }

  loadTicket(){
    if(this.ticket == null) return;
    this.api.getCustomerOrderByTicket(this.ticket).subscribe({
      next: r => { const arr = r ? [r] : []; this.rows = arr; this.deriveCols(arr); }
    });
  }
}
