import { Component, OnInit, inject, TemplateRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { FormsModule, ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { ApiService } from '../../core/api.service';
import { CustomerInstrument } from '../../core/models';
import { exportToCsv } from '../../shared/export.util';
import { ConfirmDialogComponent } from '../../shared/confirm-dialog.component';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';

@Component({
  standalone: true,
  selector: 'app-customer',
  imports: [
    CommonModule,
    MatCardModule,
    MatTableModule,
    MatButtonModule,
    MatDialogModule,
    FormsModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatSnackBarModule
  ],
  template: `
    <h2 class="page-title">Customer Instruments</h2>

    <div class="table-actions">
      <button mat-stroked-button (click)="export()">Export CSV</button>
      <span class="fill"></span>
      <button mat-raised-button color="primary" (click)="openDialog()">New</button>
      <button mat-raised-button (click)="reload()">Reload</button>
    </div>

    <mat-card>
      <table mat-table [dataSource]="list" class="mat-elevation-z1">
        <ng-container matColumnDef="id">
          <th mat-header-cell *matHeaderCellDef>id</th>
          <td mat-cell *matCellDef="let r">{{ r.id }}</td>
        </ng-container>
        <ng-container matColumnDef="symbolTail">
          <th mat-header-cell *matHeaderCellDef>symbolTail</th>
          <td mat-cell *matCellDef="let r">{{ r.symbolTail }}</td>
        </ng-container>
        <ng-container matColumnDef="markupId">
          <th mat-header-cell *matHeaderCellDef>markupId</th>
          <td mat-cell *matCellDef="let r">{{ r.markupId }}</td>
        </ng-container>
        <ng-container matColumnDef="aggregatedInstrumentId">
          <th mat-header-cell *matHeaderCellDef>aggregatedInstrumentId</th>
          <td mat-cell *matCellDef="let r">{{ r.aggregatedInstrumentId }}</td>
        </ng-container>
        <ng-container matColumnDef="contractSize">
          <th mat-header-cell *matHeaderCellDef>contractSize</th>
          <td mat-cell *matCellDef="let r">{{ r.contractSize }}</td>
        </ng-container>
        <ng-container matColumnDef="enable">
          <th mat-header-cell *matHeaderCellDef>enable</th>
          <td mat-cell *matCellDef="let r">{{ r.enable }}</td>
        </ng-container>
        <ng-container matColumnDef="actions">
          <th mat-header-cell *matHeaderCellDef>actions</th>
          <td mat-cell *matCellDef="let r">
            <button mat-button (click)="openDialog(r)">Edit</button>
            <button mat-button color="warn" (click)="del(r)">Delete</button>
          </td>
        </ng-container>
        <tr mat-header-row *matHeaderRowDef="displayed"></tr>
        <tr mat-row *matRowDef="let row; columns: displayed"></tr>
      </table>
    </mat-card>

    <!-- dialog template -->
    <ng-template #dialogTemplate let-data>
      <h2 mat-dialog-title>
        {{ data?.item ? 'Edit' : 'Create' }} Customer Instrument
      </h2>
      <form [formGroup]="form" (ngSubmit)="save()" style="padding: 8px 16px">
        <div class="grid">
          <mat-form-field appearance="outline">
            <mat-label>id</mat-label>
            <input matInput type="number" formControlName="id" />
          </mat-form-field>
          <mat-form-field appearance="outline">
            <mat-label>symbolTail</mat-label>
            <input matInput formControlName="symbolTail" />
          </mat-form-field>
          <mat-form-field appearance="outline">
            <mat-label>markupId</mat-label>
            <input matInput type="number" formControlName="markupId" />
          </mat-form-field>
          <mat-form-field appearance="outline">
            <mat-label>aggregatedInstrumentId</mat-label>
            <input
              matInput
              type="number"
              formControlName="aggregatedInstrumentId"
            />
          </mat-form-field>
          <mat-form-field appearance="outline">
            <mat-label>contractSize</mat-label>
            <input matInput type="number" formControlName="contractSize" />
          </mat-form-field>
          <mat-form-field appearance="outline">
            <mat-label>enable</mat-label>
            <input matInput formControlName="enable" />
          </mat-form-field>
        </div>
        <div style="display: flex; justify-content: flex-end; gap: 8px">
          <button mat-button mat-dialog-close type="button">Cancel</button>
          <button mat-raised-button color="primary" [disabled]="form.invalid">
            Save
          </button>
        </div>
      </form>
    </ng-template>
  `,
  styles: [
    `
      .grid {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 12px;
      }
    `
  ]
})
export class CustomerComponent implements OnInit {
  list: CustomerInstrument[] = [];
  displayed = [
    'id',
    'symbolTail',
    'markupId',
    'aggregatedInstrumentId',
    'contractSize',
    'enable',
    'actions'
  ];

  dialog = inject(MatDialog);
  snack = inject(MatSnackBar);
  fb = inject(FormBuilder);
  api = inject(ApiService);

  @ViewChild('dialogTemplate') dialogTpl!: TemplateRef<any>;

  form = this.fb.group({
    id: [0, [Validators.required]],
    symbolTail: ['-R', [Validators.required]],
    markupId: [1, [Validators.required]],
    aggregatedInstrumentId: [1, [Validators.required]],
    contractSize: [100000, [Validators.required]],
    enable: [true, [Validators.required]]
  });

  ngOnInit() {
    this.reload();
  }

  reload() {
    this.api.getCustomerInstruments().subscribe((v) => (this.list = v));
  }

  export() {
    exportToCsv('customer_instruments.csv', this.list);
  }

  openDialog(item?: CustomerInstrument) {
    if (item) this.form.patchValue(item as any);
    else
      this.form.reset({
        id: 0,
        symbolTail: '-R',
        markupId: 1,
        aggregatedInstrumentId: 1,
        contractSize: 100000,
        enable: true
      });

    const ref = this.dialog.open(this.dialogTpl, {
      data: { item },
      width: '720px'
    });
    ref.afterClosed().subscribe();
  }

  save() {
    if (this.form.invalid) return;
    this.api.upsertCustomerInstrument(this.form.value as any).subscribe({
      next: () => {
        this.snack.open('Saved', 'OK', { duration: 1200 });
        this.dialog.closeAll();
        this.reload();
      },
      error: (e) =>
        this.snack.open(e?.error || e?.message || 'Save failed', 'OK', {
          duration: 1800
        })
    });
  }

  del(item: CustomerInstrument) {
    const ref = this.dialog.open(ConfirmDialogComponent, {
      data: { title: 'Delete Customer Instrument', message: `Delete #${item.id}?` }
    });
    ref.afterClosed().subscribe((ok) => {
      if (!ok) return;
      this.api.deleteCustomerInstrument(item.id).subscribe({
        next: () => {
          this.snack.open('Deleted', 'OK', { duration: 1200 });
          this.reload();
        },
        error: (e) =>
          this.snack.open(e?.error || e?.message || 'Delete failed', 'OK', {
            duration: 1800
          })
      });
    });
  }
}
