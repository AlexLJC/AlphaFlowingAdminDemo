
import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { PriceCode } from '../../core/models';

@Component({
  standalone: true,
  selector: 'app-pricecode-dialog',
  imports: [CommonModule, ReactiveFormsModule, MatDialogModule, MatFormFieldModule, MatInputModule, MatButtonModule],
  template: `
    <h2 mat-dialog-title>{{ data?.pc ? 'Edit' : 'Create' }} Price Code</h2>
    <form [formGroup]="form" (ngSubmit)="save()" style="padding:8px 16px;">
      <div class="grid">
        <mat-form-field appearance="outline"><mat-label>id</mat-label><input matInput type="number" formControlName="id"></mat-form-field>
        <mat-form-field appearance="outline"><mat-label>name</mat-label><input matInput formControlName="name"></mat-form-field>
        <mat-form-field appearance="outline"><mat-label>tick</mat-label><input matInput type="number" step="0.00001" formControlName="tick"></mat-form-field>
        <mat-form-field appearance="outline"><mat-label>offset</mat-label><input matInput type="number" formControlName="offset"></mat-form-field>
        <mat-form-field appearance="outline"><mat-label>rounding</mat-label><input matInput formControlName="rounding"></mat-form-field>
        <mat-form-field appearance="outline"><mat-label>size</mat-label><input matInput type="number" formControlName="size"></mat-form-field>
      </div>
      <div style="display:flex;justify-content:flex-end;gap:8px;">
        <button mat-button type="button" (click)="ref.close()">Cancel</button>
        <button mat-raised-button color="primary" [disabled]="form.invalid">Save</button>
      </div>
    </form>
  `,
  styles: [`.grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;}`]
})
export class PriceCodeDialogComponent {
  form = this.fb.group({ id:[0,[Validators.required]], name:['',[Validators.required]], tick:[0,[Validators.required]], offset:[0,[Validators.required]], rounding:['HALF_UP',[Validators.required]], size:[1,[Validators.required]] });
  constructor(public ref: MatDialogRef<PriceCodeDialogComponent>, private fb: FormBuilder, @Inject(MAT_DIALOG_DATA) public data: { pc?: PriceCode } ) {
    if (data?.pc) this.form.patchValue(data.pc as any);
  }
  save(){ if (this.form.valid) this.ref.close(this.form.value); }
}
