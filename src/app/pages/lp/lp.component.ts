import { Component, OnInit, inject, TemplateRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { FormsModule, ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { ApiService } from '../../core/api.service';
import { Broker, LiquidityProvider } from '../../core/models';
import { MatButtonModule } from '@angular/material/button';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { ConfirmDialogComponent } from '../../shared/confirm-dialog.component';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';

@Component({
  standalone: true,
  selector: 'app-lp',
  imports: [
    CommonModule,
    MatCardModule,
    FormsModule,
    ReactiveFormsModule,
    MatButtonModule,
    MatSnackBarModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule
  ],
  template: `
    <h2 class="page-title">LP & Brokers</h2>

    <div class="table-actions">
      <label>LP:
        <select [(ngModel)]="selectedLP" (change)="loadMap()">
          <option *ngFor="let lp of lps" [value]="lp.id">{{ lp.id }} - {{ lp.name }}</option>
        </select>
      </label>
      <span class="fill"></span>
      <button mat-raised-button color="primary" (click)="saveMap()">Save Map</button>
      <button mat-raised-button (click)="reload()">Reload</button>
    </div>

    <div class="grid" style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">
      <mat-card>
        <h3>Brokers</h3>
        <div *ngFor="let b of brokers">
          <label>
            <input type="checkbox" [checked]="mapIds.includes(b.id)" (change)="toggle(b.id, $event.target.checked)" />
            #{{ b.id }} {{ b.name }} ({{ b.mode }})
          </label>
          <button mat-button (click)="editBroker(b)">Edit</button>
        </div>
        <div style="margin-top:8px;">
          <button mat-stroked-button (click)="newBroker()">New Broker</button>
        </div>
      </mat-card>

      <mat-card>
        <h3>Current Mapping (LP {{ selectedLP }})</h3>
        <ul><li *ngFor="let id of mapIds">BrokerId: {{ id }}</li></ul>

        <h3 style="margin-top:12px;">LPs</h3>
        <div *ngFor="let lp of lps">
          #{{ lp.id }} {{ lp.name }}
          <button mat-button (click)="editLP(lp)">Edit</button>
        </div>
        <div style="margin-top:8px;">
          <button mat-stroked-button (click)="newLP()">New LP</button>
        </div>
      </mat-card>
    </div>

    <!-- LP dialog -->
    <ng-template #lpDialog>
      <h2 mat-dialog-title>{{ lpForm.value.id ? 'Edit' : 'Create' }} LP</h2>
      <form [formGroup]="lpForm" (ngSubmit)="saveLP()" style="padding:8px 16px;">
        <mat-form-field appearance="outline"><mat-label>id</mat-label><input matInput type="number" formControlName="id"></mat-form-field>
        <mat-form-field appearance="outline"><mat-label>name</mat-label><input matInput formControlName="name"></mat-form-field>
        <mat-form-field appearance="outline"><mat-label>platform</mat-label><input matInput formControlName="platform"></mat-form-field>
        <mat-form-field appearance="outline"><mat-label>enabled</mat-label><input matInput formControlName="enabled"></mat-form-field>
        <div style="display:flex;justify-content:flex-end;gap:8px;">
          <button mat-button mat-dialog-close type="button">Cancel</button>
          <button mat-raised-button color="primary" [disabled]="lpForm.invalid">Save</button>
        </div>
      </form>
    </ng-template>

    <!-- Broker dialog -->
    <ng-template #brokerDialog>
      <h2 mat-dialog-title>{{ brokerForm.value.id ? 'Edit' : 'Create' }} Broker</h2>
      <form [formGroup]="brokerForm" (ngSubmit)="saveBroker()" style="padding:8px 16px;">
        <div class="grid" style="grid-template-columns:repeat(2,minmax(0,1fr));">
          <mat-form-field appearance="outline"><mat-label>id</mat-label><input matInput type="number" formControlName="id"></mat-form-field>
          <mat-form-field appearance="outline"><mat-label>name</mat-label><input matInput formControlName="name"></mat-form-field>
          <mat-form-field appearance="outline"><mat-label>platform</mat-label><input matInput formControlName="platform"></mat-form-field>
          <mat-form-field appearance="outline"><mat-label>login</mat-label><input matInput formControlName="login"></mat-form-field>
          <mat-form-field appearance="outline"><mat-label>password</mat-label><input matInput formControlName="password"></mat-form-field>
          <mat-form-field appearance="outline"><mat-label>host</mat-label><input matInput formControlName="host"></mat-form-field>
          <mat-form-field appearance="outline"><mat-label>port</mat-label><input matInput type="number" formControlName="port"></mat-form-field>
          <mat-form-field appearance="outline"><mat-label>mode</mat-label><input matInput formControlName="mode"></mat-form-field>
          <mat-form-field appearance="outline"><mat-label>extraInfo</mat-label><input matInput formControlName="extraInfo"></mat-form-field>
        </div>
        <div style="display:flex;justify-content:flex-end;gap:8px;">
          <button mat-button mat-dialog-close type="button">Cancel</button>
          <button mat-raised-button color="primary" [disabled]="brokerForm.invalid">Save</button>
        </div>
      </form>
    </ng-template>
  `
})
export class LpComponent implements OnInit {
  lps: LiquidityProvider[] = [];
  brokers: Broker[] = [];
  mapIds: number[] = [];
  selectedLP = 1;

  snack = inject(MatSnackBar);
  dialog = inject(MatDialog);
  fb = inject(FormBuilder);
  api = inject(ApiService);

  // 🔧 TemplateRef via @ViewChild
  @ViewChild('lpDialog') lpDialogTpl!: TemplateRef<any>;
  @ViewChild('brokerDialog') brokerDialogTpl!: TemplateRef<any>;

  lpForm = this.fb.group({
    id: [0, [Validators.required]],
    name: ['', [Validators.required]],
    platform: ['', [Validators.required]],
    enabled: [true, [Validators.required]]
  });

  brokerForm = this.fb.group({
    id: [0, [Validators.required]],
    name: ['', [Validators.required]],
    platform: ['', [Validators.required]],
    login: [''],
    password: [''],
    host: [''],
    port: [0],
    mode: ['Quote'],
    extraInfo: ['']
  });

  ngOnInit() { this.reload(); }

  reload() {
    this.api.getLPs().subscribe(v => {
      this.lps = v || [];
      // ensure selectedLP exists
      if (!this.lps.find(x => x.id === this.selectedLP) && this.lps.length) {
        this.selectedLP = this.lps[0].id;
      }
      this.loadMap();
    });
    this.api.getBrokers().subscribe(v => this.brokers = v || []);
  }

  loadMap() { this.api.getLPBrokerMap(this.selectedLP).subscribe(v => this.mapIds = v || []); }

  toggle(id: number, checked: boolean) {
    const set = new Set(this.mapIds);
    if (checked) set.add(id); else set.delete(id);
    this.mapIds = Array.from(set);
  }

  saveMap() {
    this.api.upsertLPBrokerMap(this.selectedLP, this.mapIds).subscribe({
      next: () => this.snack.open('Mapping Saved', 'OK', { duration: 1200 }),
      error: e => this.snack.open(e?.error || e?.message || 'Failed', 'OK', { duration: 1800 })
    });
  }

  newLP() {
    this.lpForm.reset({ id: 0, name: '', platform: '', enabled: true });
    this.dialog.open(this.lpDialogTpl);
  }

  editLP(lp: LiquidityProvider) {
    this.lpForm.patchValue(lp as any);
    this.dialog.open(this.lpDialogTpl);
  }

  saveLP() {
    this.api.upsertLP(this.lpForm.value as any).subscribe({
      next: () => { this.snack.open('LP Saved', 'OK', { duration: 1200 }); this.dialog.closeAll(); this.reload(); },
      error: e => this.snack.open(e?.error || e?.message || 'Failed', 'OK', { duration: 1800 })
    });
  }

  newBroker() {
    this.brokerForm.reset({ id: 0, name: '', platform: '', login: '', password: '', host: '', port: 0, mode: 'Quote', extraInfo: '' });
    this.dialog.open(this.brokerDialogTpl, { width: '800px' });
  }

  editBroker(b: Broker) {
    this.brokerForm.patchValue(b as any);
    this.dialog.open(this.brokerDialogTpl, { width: '800px' });
  }

  saveBroker() {
    self = undefined as any; // no-op to avoid accidental global use
    this.api.upsertBroker(this.brokerForm.value as any).subscribe({
      next: () => { this.snack.open('Broker Saved', 'OK', { duration: 1200 }); this.dialog.closeAll(); this.reload(); },
      error: e => this.snack.open(e?.error || e?.message || 'Failed', 'OK', { duration: 1800 })
    });
  }
}
