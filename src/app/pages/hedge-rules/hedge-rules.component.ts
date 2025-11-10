
import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { AlphaHedgeService, HedgeRuleRecord, AlphaAgent, AlphaAgentRule, AlphaAgentBucket } from '../../core/alpha-hedge.service';

@Component({
  standalone: true,
  selector: 'app-hedge-rules',
  imports: [CommonModule, FormsModule, MatTableModule, MatButtonModule, MatSnackBarModule, MatFormFieldModule, MatInputModule, MatCheckboxModule],
  template: `
  <div class="p-4 space-y-4">
    <h2>Hedge Rules</h2>
    <div class="grid md:grid-cols-2 gap-4">
      <form (ngSubmit)="save()" #f="ngForm" class="space-y-2">
        <div class="text-sm opacity-70">ID 空=新增；有值=更新</div>
        <div class="grid grid-cols-2 gap-2">
          <mat-form-field appearance="outline"><mat-label>ID</mat-label><input matInput type="number" [(ngModel)]="form.id" name="id"></mat-form-field>
          <mat-form-field appearance="outline"><mat-label>User</mat-label><input matInput [(ngModel)]="form.user" name="user"></mat-form-field>
          <mat-form-field appearance="outline"><mat-label>CustomerInstrumentId</mat-label><input matInput type="number" [(ngModel)]="form.customerInstrumentId" name="customerInstrumentId"></mat-form-field>
          <mat-form-field appearance="outline"><mat-label>HedgeType</mat-label><input matInput type="number" [(ngModel)]="form.hedgeType" name="hedgeType"></mat-form-field>
          <mat-form-field appearance="outline"><mat-label>Percentage</mat-label><input matInput type="number" step="0.01" [(ngModel)]="form.percentage" name="percentage"></mat-form-field>
          <mat-form-field appearance="outline"><mat-label>AlphaPolicy</mat-label><input matInput type="number" [(ngModel)]="form.alphaPolicy" name="alphaPolicy"></mat-form-field>
          <mat-checkbox [(ngModel)]="form.hedge" name="hedge">Hedge</mat-checkbox>
        </div>
        <div class="flex gap-2">
          <button mat-raised-button color="primary" type="submit">Save (Upsert)</button>
          <button mat-stroked-button color="warn" type="button" (click)="remove()">Delete by ID</button>
          <button mat-button type="button" (click)="reset()">Reset</button>
        </div>
      </form>

      <div>
        <button mat-raised-button color="primary" (click)="reload()">Reload</button>
        <table mat-table [dataSource]="rules" class="mat-elevation-z2 w-full mt-3" *ngIf="rules">
          <ng-container *ngFor="let c of ruleCols" [matColumnDef]="c">
            <th mat-header-cell *matHeaderCellDef>{{ c }}</th>
            <td mat-cell *matCellDef="let r">{{ r[c] }}</td>
          </ng-container>
          <tr mat-header-row *matHeaderRowDef="ruleCols"></tr>
          <tr mat-row *matRowDef="let row; columns: ruleCols" (click)="edit(row)"></tr>
        </table>
      </div>
    </div>

    <h3>Alpha Agents</h3>
    <table mat-table [dataSource]="agents" class="mat-elevation-z2 w-full" *ngIf="agents">
      <ng-container matColumnDef="id"><th mat-header-cell *matHeaderCellDef>ID</th><td mat-cell *matCellDef="let r">{{r.id}}</td></ng-container>
      <ng-container matColumnDef="name"><th mat-header-cell *matHeaderCellDef>Name</th><td mat-cell *matCellDef="let r">{{r.name}}</td></ng-container>
      <tr mat-header-row *matHeaderRowDef="['id','name']"></tr>
      <tr mat-row *matRowDef="let row; columns: ['id','name'];"></tr>
    </table>

    <h3>Alpha Agent Rules</h3>
    <table mat-table [dataSource]="agentRules" class="mat-elevation-z2 w-full" *ngIf="agentRules">
      <ng-container *ngFor="let c of agentRuleCols" [matColumnDef]="c">
        <th mat-header-cell *matHeaderCellDef>{{ c }}</th>
        <td mat-cell *matCellDef="let r">{{ r[c] }}</td>
      </ng-container>
      <tr mat-header-row *matHeaderRowDef="agentRuleCols"></tr>
      <tr mat-row *matRowDef="let row; columns: agentRuleCols;"></tr>
    </table>

    <h3>Alpha Agent Buckets</h3>
    <table mat-table [dataSource]="buckets" class="mat-elevation-z2 w-full" *ngIf="buckets">
      <ng-container *ngFor="let c of bucketCols" [matColumnDef]="c">
        <th mat-header-cell *matHeaderCellDef>{{ c }}</th>
        <td mat-cell *matCellDef="let r">{{ r[c] }}</td>
      </ng-container>
      <tr mat-header-row *matHeaderRowDef="bucketCols"></tr>
      <tr mat-row *matRowDef="let row; columns: bucketCols;"></tr>
    </table>
  </div>
  `
})
export class HedgeRulesComponent {
  private api = inject(AlphaHedgeService);
  private sb = inject(MatSnackBar);

  rules: HedgeRuleRecord[] = [];
  ruleCols: string[] = ['id','user','customerInstrumentId','hedgeType','percentage','alphaPolicy','hedge'];
  agents: AlphaAgent[] = [];
  agentRules: AlphaAgentRule[] = [];
  agentRuleCols: string[] = [];
  buckets: AlphaAgentBucket[] = [];
  bucketCols: string[] = [];

  form: HedgeRuleRecord = { id: 0, user: '', customerInstrumentId: 0, hedgeType: 0, percentage: 0, alphaPolicy: 0, hedge: true };

  ngOnInit(){ this.reload(); }

  private deriveCols(data: any[]): string[] {
    const s = new Set<string>();
    data?.forEach(r => Object.keys(r || {}).forEach(k => s.add(k)));
    return Array.from(s);
  }

  reload(){
    this.api.getHedgeRules().subscribe({
      next: rows => { this.rules = rows || []; this.ruleCols = this.deriveCols(this.rules); },
      error: _ => this.sb.open('Failed to load hedge rules', 'x', { duration: 2500 })
    });
    this.api.getAlphaAgents().subscribe({ next: rows => this.agents = rows || [] });
    this.api.getAlphaAgentRules().subscribe({ next: rows => { this.agentRules = rows || []; this.agentRuleCols = this.deriveCols(this.agentRules);} });
    this.api.getAlphaAgentBuckets().subscribe({ next: rows => { this.buckets = rows || []; this.bucketCols = this.deriveCols(this.buckets);} });
  }

  edit(row: HedgeRuleRecord){
    this.form = { ...row };
    if (this.form.id == null as any) (this.form as any).id = 0;
  }

  reset(){ this.form = { id: 0, user: '', customerInstrumentId: 0, hedgeType: 0, percentage: 0, alphaPolicy: 0, hedge: true }; }

  save(){
    this.api.upsertHedgeRule(this.form).subscribe({
      next: _ => { this.sb.open('Saved','x',{duration:1500}); this.reload(); },
      error: _ => this.sb.open('Save failed','x',{duration:2000})
    });
  }

  remove(){
    if(!this.form?.id){ this.sb.open('请先在表单里填写要删除的 ID','x',{duration:2000}); return; }
    this.api.deleteHedgeRule(this.form.id!).subscribe({
      next: _ => { this.sb.open('Deleted','x',{duration:1500}); this.reset(); this.reload(); },
      error: _ => this.sb.open('Delete failed','x',{duration:2000})
    });
  }
}
