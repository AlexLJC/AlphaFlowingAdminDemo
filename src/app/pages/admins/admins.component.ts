
import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../core/api.service';
import { Admin } from '../../core/models';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { ConfirmDialogComponent } from '../../shared/confirm-dialog.component';

@Component({
  standalone: true,
  selector: 'app-admins',
  imports: [CommonModule, MatTableModule, MatButtonModule, MatFormFieldModule, MatInputModule, FormsModule, MatSnackBarModule, MatDialogModule],
  template: `
    <h2 class="page-title">Admins</h2>
    <div class="table-actions">
      <mat-form-field appearance="outline"><mat-label>adminId</mat-label><input matInput [(ngModel)]="form.adminId"></mat-form-field>
      <mat-form-field appearance="outline"><mat-label>passwordHash</mat-label><input matInput [(ngModel)]="form.passwordHash"></mat-form-field>
      <mat-form-field appearance="outline"><mat-label>group</mat-label><input matInput [(ngModel)]="form.group"></mat-form-field>
      <button mat-raised-button color="primary" (click)="register()">Register</button>
      <button mat-stroked-button (click)="modifyPwd()">Modify Pwd</button>
      <button mat-button color="warn" (click)="remove()">Remove</button>
      <span class="fill"></span>
      <button mat-raised-button (click)="load()">Reload</button>
    </div>
    <table mat-table [dataSource]="admins">
      <ng-container matColumnDef="key"><th mat-header-cell *matHeaderCellDef>key</th><td mat-cell *matCellDef="let r">{{r.key}}</td></ng-container>
      <ng-container matColumnDef="adminId"><th mat-header-cell *matHeaderCellDef>adminId</th><td mat-cell *matCellDef="let r">{{r.adminId}}</td></ng-container>
      <ng-container matColumnDef="group"><th mat-header-cell *matHeaderCellDef>group</th><td mat-cell *matCellDef="let r">{{r.group}}</td></ng-container>
      <ng-container matColumnDef="actions"><th mat-header-cell *matHeaderCellDef>actions</th><td mat-cell *matCellDef="let r">
        <button mat-button color="warn" (click)="remove(r.adminId)">Delete</button>
      </td></ng-container>
      <tr mat-header-row *matHeaderRowDef="displayed"></tr>
      <tr mat-row *matRowDef="let row; columns: displayed;"></tr>
    </table>
  `
})
export class AdminsComponent implements OnInit {
  admins: Array<{key: string} & Admin> = [];
  displayed = ['key','adminId','group','actions'];
  form: Admin = { adminId: 'admin2', passwordHash: 'testhash2', group: '' };
  snack = inject(MatSnackBar);
  dialog = inject(MatDialog);

  constructor(private api: ApiService) {}
  ngOnInit(){ this.load(); }
  load(){ this.api.getAllAdmins().subscribe(map => this.admins = Object.entries(map).map(([k, v]) => ({ key: k, ...(v as any) }))); }
  register(){ this.api.registerAdmin(this.form).subscribe({ next: () => { this.snack.open('Registered', 'OK', { duration: 1200 }); this.load(); }, error: e => this.snack.open(e?.error || e?.message || 'Failed', 'OK', { duration: 1800 }) }); }
  modifyPwd(){ this.api.modifyPassword(this.form).subscribe({ next: () => this.snack.open('Password Modified', 'OK', { duration: 1200 }), error: e => this.snack.open(e?.error || e?.message || 'Failed', 'OK', { duration: 1800 }) }); }
  remove(id?: string){
    const target = id || this.form.adminId;
    const ref = this.dialog.open(ConfirmDialogComponent, { data: { title: 'Delete Admin', message: `Delete ${target}?` } });
    ref.afterClosed().subscribe(ok => { if (!ok) return; this.api.removeAdmin(target).subscribe({ next: () => { this.snack.open('Deleted', 'OK', { duration: 1200 }); this.load(); }, error: e => this.snack.open(e?.error || e?.message || 'Failed', 'OK', { duration: 1800 }) }); });
  }
}
