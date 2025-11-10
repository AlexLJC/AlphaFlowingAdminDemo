import { Component, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { AggregatedInstrument, PriceCode } from '../../core/models';
import { ApiService } from '../../core/api.service';

@Component({
  standalone: true,
  selector: 'app-agg-instrument-dialog',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule
  ],
  template: `
    <h2 mat-dialog-title>{{ data?.item ? 'Edit' : 'Create' }} Aggregated Instrument</h2>
    <form [formGroup]="form" (ngSubmit)="save()" style="padding:8px 16px;">
      <div class="grid">
        <mat-form-field appearance="outline"><mat-label>id</mat-label><input matInput type="number" formControlName="id"></mat-form-field>
        <mat-form-field appearance="outline"><mat-label>name</mat-label><input matInput formControlName="name"></mat-form-field>
        <mat-form-field appearance="outline"><mat-label>digits</mat-label><input matInput type="number" formControlName="digits"></mat-form-field>
        <mat-form-field appearance="outline"><mat-label>contractSize</mat-label><input matInput type="number" formControlName="contractSize"></mat-form-field>
        <mat-form-field appearance="outline"><mat-label>description</mat-label><input matInput formControlName="description"></mat-form-field>
        <mat-form-field appearance="outline"><mat-label>swapLong</mat-label><input matInput type="number" formControlName="swapLong"></mat-form-field>
        <mat-form-field appearance="outline"><mat-label>swapShort</mat-label><input matInput type="number" formControlName="swapShort"></mat-form-field>
        <mat-form-field appearance="outline"><mat-label>currency</mat-label><input matInput formControlName="currency"></mat-form-field>
        <mat-form-field appearance="outline"><mat-label>counterCurrency</mat-label><input matInput formControlName="counterCurrency"></mat-form-field>
        <mat-form-field appearance="outline"><mat-label>instrumentType</mat-label><input matInput formControlName="instrumentType"></mat-form-field>
        <mat-form-field appearance="outline">
          <mat-label>priceCodeId</mat-label>
          <mat-select formControlName="priceCodeId">
            <mat-option *ngFor="let p of priceCodes" [value]="p.id">{{p.id}} - {{p.name}}</mat-option>
          </mat-select>
        </mat-form-field>
        <mat-form-field appearance="outline"><mat-label>swapType</mat-label><input matInput formControlName="swapType"></mat-form-field>
      </div>
      <div style="display:flex;justify-content:flex-end;gap:8px;">
        <button mat-button type="button" (click)="ref.close()">Cancel</button>
        <button mat-raised-button color="primary" [disabled]="form.invalid">Save</button>
      </div>
    </form>
  `,
  styles: [`.grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;}`]
})
export class AggInstrumentDialogComponent implements OnInit {
  priceCodes: PriceCode[] = [];
  form = this.fb.group({
    id:[0,[Validators.required]], name:['',[Validators.required]], digits:[5,[Validators.required]],
    contractSize:[1,[Validators.required]], description:[''], swapLong:[0], swapShort:[0],
    currency:['USD'], counterCurrency:['USD'], instrumentType:['FOREX'], priceCodeId:[0,[Validators.required]], swapType:['1']
  });
  constructor(
    public ref: MatDialogRef<AggInstrumentDialogComponent>,
    private fb: FormBuilder,
    private api: ApiService,
    @Inject(MAT_DIALOG_DATA) public data: { item?: AggregatedInstrument }
  ) {}
  ngOnInit(){
    if(this.data?.item) this.form.patchValue(this.data.item as any);
    this.api.getPriceCodes().subscribe(v => this.priceCodes = v || []);
  }
  save(){ if(this.form.valid) this.ref.close(this.form.value); }
}
