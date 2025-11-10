import { Component, OnInit, ViewChild, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { ApiService } from '../../core/api.service';
import { AggregatedInstrument, Instrument, PriceCode } from '../../core/models';
import { exportToCsv } from '../../shared/export.util';
import { PriceCodeDialogComponent } from './pricecode-dialog.component';
import { ConfirmDialogComponent } from '../../shared/confirm-dialog.component';
import { AggInstrumentDialogComponent } from './agg-instrument-dialog.component';
import { InstrumentDialogComponent } from './instrument-dialog.component';

@Component({
  standalone: true,
  selector: 'app-instruments',
  imports: [
    CommonModule,
    MatCardModule,
    MatTableModule,
    MatPaginatorModule,
    MatSortModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatDialogModule,
    MatSnackBarModule
  ],
  template: `
    <h2 class="page-title">Instruments</h2>

    <div class="table-actions">
      <mat-form-field appearance="outline" class="fill">
        <mat-label>Filter</mat-label>
        <input matInput (keyup)="applyFilter($event)" placeholder="Search all columns">
      </mat-form-field>
      <button mat-stroked-button (click)="exportCsv()">Export CSV</button>
      <button mat-raised-button color="primary" (click)="reload()">Reload</button>
    </div>

    <mat-card>
      <div style="display:flex;justify-content:space-between;align-items:center">
        <h3>Price Codes</h3>
        <button mat-raised-button color="primary" (click)="openPriceCodeDialog()">New</button>
      </div>
      <table mat-table [dataSource]="pcDS" matSort class="mat-elevation-z1">
        <ng-container matColumnDef="id"><th mat-header-cell *matHeaderCellDef mat-sort-header>id</th><td mat-cell *matCellDef="let r">{{r.id}}</td></ng-container>
        <ng-container matColumnDef="name"><th mat-header-cell *matHeaderCellDef mat-sort-header>name</th><td mat-cell *matCellDef="let r">{{r.name}}</td></ng-container>
        <ng-container matColumnDef="tick"><th mat-header-cell *matHeaderCellDef mat-sort-header>tick</th><td mat-cell *matCellDef="let r">{{r.tick}}</td></ng-container>
        <ng-container matColumnDef="offset"><th mat-header-cell *matHeaderCellDef mat-sort-header>offset</th><td mat-cell *matCellDef="let r">{{r.offset}}</td></ng-container>
        <ng-container matColumnDef="rounding"><th mat-header-cell *matHeaderCellDef mat-sort-header>rounding</th><td mat-cell *matCellDef="let r">{{r.rounding}}</td></ng-container>
        <ng-container matColumnDef="size"><th mat-header-cell *matHeaderCellDef mat-sort-header>size</th><td mat-cell *matCellDef="let r">{{r.size}}</td></ng-container>
        <ng-container matColumnDef="actions">
          <th mat-header-cell *matHeaderCellDef>actions</th>
          <td mat-cell *matCellDef="let r">
            <button mat-button (click)="openPriceCodeDialog(r)">Edit</button>
            <button mat-button color="warn" (click)="deletePriceCode(r)">Delete</button>
          </td>
        </ng-container>

        <tr mat-header-row *matHeaderRowDef="pcDisplayed"></tr>
        <tr mat-row *matRowDef="let row; columns: pcDisplayed;"></tr>
      </table>
      <mat-paginator [pageSize]="10"></mat-paginator>
    </mat-card>

    <mat-card style="margin-top:12px">
      <div style="display:flex;justify-content:space-between;align-items:center">
        <h3>Aggregated Instruments</h3>
        <button mat-raised-button color="primary" (click)="openAggDialog()">New</button>
      </div>
      <table mat-table [dataSource]="aggDS" matSort class="mat-elevation-z1">
        <ng-container matColumnDef="id"><th mat-header-cell *matHeaderCellDef mat-sort-header>id</th><td mat-cell *matCellDef="let r">{{r.id}}</td></ng-container>
        <ng-container matColumnDef="name"><th mat-header-cell *matHeaderCellDef mat-sort-header>name</th><td mat-cell *matCellDef="let r">{{r.name}}</td></ng-container>
        <ng-container matColumnDef="digits"><th mat-header-cell *matHeaderCellDef mat-sort-header>digits</th><td mat-cell *matCellDef="let r">{{r.digits}}</td></ng-container>
        <ng-container matColumnDef="contractSize"><th mat-header-cell *matHeaderCellDef mat-sort-header>contractSize</th><td mat-cell *matCellDef="let r">{{r.contractSize}}</td></ng-container>
        <ng-container matColumnDef="currency"><th mat-header-cell *matHeaderCellDef mat-sort-header>currency</th><td mat-cell *matCellDef="let r">{{r.currency}}</td></ng-container>
        <ng-container matColumnDef="counterCurrency"><th mat-header-cell *matHeaderCellDef mat-sort-header>counterCurrency</th><td mat-cell *matCellDef="let r">{{r.counterCurrency}}</td></ng-container>
        <ng-container matColumnDef="aggActions">
          <th mat-header-cell *matHeaderCellDef>actions</th>
          <td mat-cell *matCellDef="let r">
            <button mat-button (click)="openAggDialog(r)">Edit</button>
            <button mat-button color="warn" (click)="deleteAgg(r)">Delete</button>
          </td>
        </ng-container>

        <tr mat-header-row *matHeaderRowDef="aggDisplayed"></tr>
        <tr mat-row *matRowDef="let row; columns: aggDisplayed;"></tr>
      </table>
    </mat-card>

    <mat-card style="margin-top:12px">
      <div style="display:flex;justify-content:space-between;align-items:center">
        <h3>Trading Instruments</h3>
        <button mat-raised-button color="primary" (click)="openInsDialog()">New</button>
      </div>
      <table mat-table [dataSource]="insDS" matSort class="mat-elevation-z1">
        <ng-container matColumnDef="id"><th mat-header-cell *matHeaderCellDef mat-sort-header>id</th><td mat-cell *matCellDef="let r">{{r.id}}</td></ng-container>
        <ng-container matColumnDef="name"><th mat-header-cell *matHeaderCellDef mat-sort-header>name</th><td mat-cell *matCellDef="let r">{{r.name}}</td></ng-container>
        <ng-container matColumnDef="digits"><th mat-header-cell *matHeaderCellDef mat-sort-header>digits</th><td mat-cell *matCellDef="let r">{{r.digits}}</td></ng-container>
        <ng-container matColumnDef="contractSize"><th mat-header-cell *matHeaderCellDef mat-sort-header>contractSize</th><td mat-cell *matCellDef="let r">{{r.contractSize}}</td></ng-container>
        <ng-container matColumnDef="priceCodeId"><th mat-header-cell *matHeaderCellDef mat-sort-header>priceCodeId</th><td mat-cell *matCellDef="let r">{{r.priceCodeId}}</td></ng-container>
        <ng-container matColumnDef="lpId"><th mat-header-cell *matHeaderCellDef mat-sort-header>lpId</th><td mat-cell *matCellDef="let r">{{r.lpId}}</td></ng-container>
        <ng-container matColumnDef="insActions">
          <th mat-header-cell *matHeaderCellDef>actions</th>
          <td mat-cell *matCellDef="let r">
            <button mat-button (click)="openInsDialog(r)">Edit</button>
            <button mat-button color="warn" (click)="deleteIns(r)">Delete</button>
          </td>
        </ng-container>

        <tr mat-header-row *matHeaderRowDef="insDisplayed"></tr>
        <tr mat-row *matRowDef="let row; columns: insDisplayed;"></tr>
      </table>
    </mat-card>
  `
})
export class InstrumentsComponent implements OnInit {
  pcDisplayed = ['id','name','tick','offset','rounding','size','actions'];
  aggDisplayed = ['id','name','digits','contractSize','currency','counterCurrency','aggActions'];
  insDisplayed = ['id','name','digits','contractSize','priceCodeId','lpId','insActions'];

  pcDS = new MatTableDataSource<PriceCode>([]);
  aggDS = new MatTableDataSource<AggregatedInstrument>([]);
  insDS = new MatTableDataSource<Instrument>([]);

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  dialog = inject(MatDialog);
  snack = inject(MatSnackBar);

  constructor(private api: ApiService) {}

  ngOnInit() { this.reload(); }

  reload() {
    this.api.getPriceCodes().subscribe(v => (this.pcDS.data = v || []));
    this.api.getAggregatedInstruments().subscribe(v => (this.aggDS.data = v || []));
    this.api.getInstruments().subscribe(v => (this.insDS.data = v || []));
    setTimeout(() => { this.pcDS.paginator = this.paginator; this.pcDS.sort = this.sort; });
  }
  applyFilter(ev: any) {
    const val = (ev.target.value || '').trim().toLowerCase();
    this.pcDS.filter = val; this.aggDS.filter = val; this.insDS.filter = val;
  }
  exportCsv() { exportToCsv('instruments.csv', this.insDS.data); }

  // PriceCode CRUD
  openPriceCodeDialog(pc?: PriceCode) {
    const ref = this.dialog.open(PriceCodeDialogComponent, { data: { pc }, width: '720px' });
    ref.afterClosed().subscribe(val => {
      if (!val) return;
      this.api.upsertPriceCode(val).subscribe({
        next: () => { this.snack.open('Saved', 'OK', { duration: 1200 }); this.reload(); },
        error: (e) => this.snack.open(e?.error || e?.message || 'Save failed', 'OK', { duration: 1800 }),
      });
    });
  }
  deletePriceCode(pc: PriceCode) {
    const ref = this.dialog.open(ConfirmDialogComponent, { data: { title: 'Delete Price Code', message: `Delete #${pc.id} ${pc.name}?` } });
    ref.afterClosed().subscribe(ok => {
      if (!ok) return;
      this.api.deletePriceCode(pc).subscribe({
        next: () => { this.snack.open('Deleted', 'OK', { duration: 1200 }); this.reload(); },
        error: (e) => this.snack.open(e?.error || e?.message || 'Delete failed', 'OK', { duration: 1800 }),
      });
    });
  }

  // AggregatedInstrument CRUD
  openAggDialog(item?: AggregatedInstrument) {
    const ref = this.dialog.open(AggInstrumentDialogComponent, { data: { item }, width: '900px' });
    ref.afterClosed().subscribe(val => {
      if (!val) return;
      this.api.upsertAggregatedInstrument(val).subscribe({
        next: () => { this.snack.open('Aggregated Instrument Saved', 'OK', { duration: 1200 }); this.reload(); },
        error: e => this.snack.open(e?.error || e?.message || 'Save failed', 'OK', { duration: 1800 })
      });
    });
  }
  deleteAgg(item: AggregatedInstrument) {
    const ref = this.dialog.open(ConfirmDialogComponent, { data: { title: 'Delete Aggregated Instrument', message: `Delete #${item.id} ${item.name}?` } });
    ref.afterClosed().subscribe(ok => {
      if (!ok) return;
      this.api.deleteAggregatedInstrument(item).subscribe({
        next: () => { this.snack.open('Deleted', 'OK', { duration: 1200 }); this.reload(); },
        error: e => this.snack.open(e?.error || e?.message || 'Delete failed', 'OK', { duration: 1800 })
      });
    });
  }

  // Instrument CRUD
  openInsDialog(item?: Instrument) {
    const ref = this.dialog.open(InstrumentDialogComponent, { data: { item }, width: '900px' });
    ref.afterClosed().subscribe(val => {
      if (!val) return;
      this.api.upsertInstrument(val).subscribe({
        next: () => { this.snack.open('Instrument Saved', 'OK', { duration: 1200 }); this.reload(); },
        error: e => this.snack.open(e?.error || e?.message || 'Save failed', 'OK', { duration: 1800 })
      });
    });
  }
  deleteIns(item: Instrument) {
    const ref = this.dialog.open(ConfirmDialogComponent, { data: { title: 'Delete Instrument', message: `Delete #${item.id} ${item.name}?` } });
    ref.afterClosed().subscribe(ok => {
      if (!ok) return;
      this.api.deleteInstrument(item).subscribe({
        next: () => { this.snack.open('Deleted', 'OK', { duration: 1200 }); this.reload(); },
        error: e => this.snack.open(e?.error || e?.message || 'Delete failed', 'OK', { duration: 1800 })
      });
    });
  }
}
