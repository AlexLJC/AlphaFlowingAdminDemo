
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';

export interface AlphaAgent { id: number; name?: string; description?: string }
export interface AlphaAgentBucket { id: number; volumeThreshold?: number; tpUsdThreshold?: number; slUsdThreshold?: number }
export interface AlphaAgentRule { id: number; alphaAgentId?: number; bucketId?: number; priority?: number; aggregatedInstrumentRegx?: string }
export interface HedgeRuleRecord { id: number; user?: string; customerInstrumentId?: number; hedgeType?: number; percentage?: number; alphaPolicy?: number; hedge?: boolean }
export interface HedgingOrder { uuid?: number; orderTicket?: number; expectedQuantity?: number; quantity?: number; price?: number; avgClosePrice?: number; aggregatedSymbolId?: number; alphaAgent?: number }
export interface CustomerOrderLite { symbol?: string; side?: string; orderType?: string; price?: number; quantity?: number; expectedQuantity?: number; userId?: string; orderTicket?: number; parentTicket?: number; status?: string; createdAt?: number; closeAt?: number; aggregatedSymbolId?: number; source?: string; externalRef?: string; takeProfit?: number; stopLoss?: number; currentQuantity?: number }

@Injectable({ providedIn: 'root' })
export class AlphaHedgeService {
  private http = inject(HttpClient);
  private b = environment.apiBaseUrl;

  // Hedge Rule
  getAlphaAgents() { return this.http.get<AlphaAgent[]>(`${this.b}/hedgeRule/alphaAgent`); }
  upsertAlphaAgent(a: AlphaAgent) { return this.http.post(`${this.b}/hedgeRule/alphaAgent`, a, { responseType: 'text' }); }
  deleteAlphaAgent(id: number) { return this.http.delete(`${this.b}/hedgeRule/alphaAgent/${id}`, { responseType: 'text' }); }

  getAlphaAgentBuckets() { return this.http.get<AlphaAgentBucket[]>(`${this.b}/hedgeRule/alphaAgentBucket`); }
  upsertAlphaAgentBucket(a: AlphaAgentBucket) { return this.http.post(`${this.b}/hedgeRule/alphaAgentBucket`, a, { responseType: 'text' }); }
  deleteAlphaAgentBucket(id: number) { return this.http.delete(`${this.b}/hedgeRule/alphaAgentBucket/${id}`, { responseType: 'text' }); }

  getAlphaAgentRules() { return this.http.get<AlphaAgentRule[]>(`${this.b}/hedgeRule/alphaAgentRule`); }
  upsertAlphaAgentRule(a: AlphaAgentRule) { return this.http.post(`${this.b}/hedgeRule/alphaAgentRule`, a, { responseType: 'text' }); }
  deleteAlphaAgentRule(id: number) { return this.http.delete(`${this.b}/hedgeRule/alphaAgentRule/${id}`, { responseType: 'text' }); }

  getHedgeRules() { return this.http.get<HedgeRuleRecord[]>(`${this.b}/hedgeRule/hedgeRule`); }
  upsertHedgeRule(r: HedgeRuleRecord) { return this.http.post(`${this.b}/hedgeRule/hedgeRule`, r, { responseType: 'text' }); }
  deleteHedgeRule(id: number) { return this.http.delete(`${this.b}/hedgeRule/hedgeRule/${id}`, { responseType: 'text' }); }
  getHedgeTypes() { return this.http.get<number[]>(`${this.b}/hedgeRule/hedgeType`); }

  // Hedge Orders
  getHedgingOrders() { return this.http.get<HedgingOrder[]>(`${this.b}/hedgeOrder/hedging`); }
  getUnhedgeOrders() { return this.http.get<HedgingOrder[]>(`${this.b}/hedgeOrder/unhedge`); }
  getUnhedgeOrdersByAgent(agentId: number) { return this.http.get<HedgingOrder[]>(`${this.b}/hedgeOrder/unhedge/${agentId}`); }
  getUnhedgeExposure(agentId: number) { return this.http.get<Record<string, number>>(`${this.b}/hedgeOrder/unhedgeExposure/${agentId}`); }
  getUnhedgePnl(agentId: number) { return this.http.get<Record<string, number>>(`${this.b}/hedgeOrder/unhedgePnl/${agentId}`); }

  // Customer Orders
  getAllCustomerOrders() { return this.http.get<CustomerOrderLite[]>(`${this.b}/customerOrder/all`); }
  getCustomerOrderByTicket(ticket: number) { return this.http.get<CustomerOrderLite>(`${this.b}/customerOrder/ticket/${ticket}`); }
}
