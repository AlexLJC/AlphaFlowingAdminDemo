
import { Component, Inject } from '@angular/core';
import { MatDialogModule, MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { CommonModule } from '@angular/common';

@Component({
  standalone: true,
  selector: 'app-confirm-dialog',
  imports: [CommonModule, MatDialogModule, MatButtonModule],
  template: `
    <h2 mat-dialog-title>{{ data.title || 'Confirm' }}</h2>
    <div mat-dialog-content>{{ data.message || 'Are you sure?' }}</div>
    <div mat-dialog-actions style="justify-content:flex-end; gap:8px;">
      <button mat-button (click)="ref.close(false)">Cancel</button>
      <button mat-raised-button color="warn" (click)="ref.close(true)">{{ data.okText || 'Confirm' }}</button>
    </div>
  `
})
export class ConfirmDialogComponent {
  constructor(public ref: MatDialogRef<ConfirmDialogComponent>, @Inject(MAT_DIALOG_DATA) public data: any) {}
}
