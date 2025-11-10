
import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { AlphaHedgeService, HedgingOrder } from '../../core/alpha-hedge.service';

@Component({
  standalone: true,
  selector: 'app-hedge-orders',
  imports: [CommonModule, FormsModule, MatTableModule, MatButtonModule, MatSnackBarModule, MatFormFieldModule, MatInputModule],
  template: `
  <div class="p-4 space-y-4">
    <h2>Hedge Orders</h2>
    <div class="flex items-center gap-2">
      <button mat-raised-button color="primary" (click)="loadHedging()">Hedging</button>
      <button mat-raised-button (click)="loadUnhedge()">Unhedge</button>
      <mat-form-field appearance="outline">
        <mat-label>Agent ID</mat-label>
        <input matInput type="number" [(ngModel)]="agentId">
      </mat-form-field>
      <button mat-raised-button (click)="loadUnhedgeByAgent()">Unhedge by Agent</button>
      <button mat-stroked-button (click)="loadExposure()">Exposure</button>
      <button mat-stroked-button (click)="loadPnl()">PnL</button>
    </div>

    <ng-container *ngIf="rows?.length">
      <h3 class="mt-2">Orders ({{ mode }})</h3>
      <table mat-table [dataSource]="rows" class="mat-elevation-z2 full-width">
        <ng-container *ngFor="let c of cols" [matColumnDef]="c">
          <th mat-header-cell *matHeaderCellDef>{{ c }}</th>
          <td mat-cell *matCellDef="let r">{{ r[c] }}</td>
        </ng-container>
        <tr mat-header-row *matHeaderRowDef="cols"></tr>
        <tr mat-row *matRowDef="let row; columns: cols"></tr>
      </table>
    </ng-container>

    <div class="grid grid-cols-2 gap-4" *ngIf="exposure || pnl">
      <div *ngIf="exposure">
        <h3>Exposure</h3>
        <table class="kv">
          <tr *ngFor="let kv of (exposure | keyvalue)">
            <td class="k">{{kv.key}}</td>
            <td class="v">{{kv.value}}</td>
          </tr>
        </table>
      </div>
      <div *ngIf="pnl">
        <h3>PnL</h3>
        <table class="kv">
          <tr *ngFor="let kv of (pnl | keyvalue)">
            <td class="k">{{kv.key}}</td>
            <td class="v">{{kv.value}}</td>
          </tr>
        </table>
      </div>
    </div>
  </div>
  `,
  styles: [`
    .full-width{ width:100%; overflow:auto; }
    .kv td{ padding:4px 8px; }
    .k{ font-weight:600; }
  `]
})
export class HedgeOrdersComponent {
  private api = inject(AlphaHedgeService);
  private sb = inject(MatSnackBar);
  rows: HedgingOrder[] = [];
  cols: string[] = [];
  agentId: number = 0;
  exposure?: Record<string, number>;
  pnl?: Record<string, number>;
  mode = '—';

  private deriveCols(data: any[]){
    const set = new Set<string>();
    data.forEach(r => Object.keys(r || {}).forEach(k => set.add(k)));
    this.cols = Array.from(set);
  }

  loadHedging(){
    this.api.getHedgingOrders().subscribe({
      next: r => { this.rows = r || []; this.deriveCols(this.rows); this.mode = 'hedging'; },
      error: _ => this.sb.open('Load hedging failed','x',{duration:2000})
    });
  }
  loadUnhedge(){
    this.api.getUnhedgeOrders().subscribe({
      next: r => { this.rows = r || []; this.deriveCols(this.rows); this.mode = 'unhedge'; }
    });
  }
  loadUnhedgeByAgent(){
    this.api.getUnhedgeOrdersByAgent(this.agentId).subscribe({
      next: r => { this.rows = r || []; this.deriveCols(this.rows); this.mode = 'unhedge-by-agent'; }
    });
  }
  loadExposure(){
    this.api.getUnhedgeExposure(this.agentId).subscribe({ next: r => this.exposure = r });
  }
  loadPnl(){
    this.api.getUnhedgePnl(this.agentId).subscribe({ next: r => this.pnl = r });
  }
}
