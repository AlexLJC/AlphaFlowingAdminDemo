import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { Admin, AggregatedInstrument, Broker, CustomerInstrument, Instrument, LiquidityProvider, PriceCode } from './models';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private b = environment.apiBaseUrl;
  constructor(private http: HttpClient) {}

  // Admins
  getAllAdmins() { return this.http.get<Record<string, Admin>>(`${this.b}/admin/getAllAdmin`); }
  registerAdmin(admin: Admin) { return this.http.post(`${this.b}/admin/register`, admin, { responseType: 'text' }); }
  modifyPassword(admin: Admin) { return this.http.post(`${this.b}/admin/modifyPassword`, admin, { responseType: 'text' }); }
  removeAdmin(adminId: string) { return this.http.request('DELETE', `${this.b}/admin/register`, { body: { adminId, passwordHash: '', group: '' }, responseType: 'text' }); }

  // Instrument meta
  getInstrumentTypes() { return this.http.get<string[]>(`${this.b}/instrument/instrumentTypes`); }
  getSwapTypes() { return this.http.get<string[]>(`${this.b}/instrument/swapTypes`); }
  getPriceCodes() { return this.http.get<PriceCode[]>(`${this.b}/instrument/priceCode`); }
  upsertPriceCode(pc: PriceCode) { return this.http.post(`${this.b}/instrument/priceCode`, pc, { responseType: 'text' }); }
  deletePriceCode(pc: PriceCode) { return this.http.request('DELETE', `${this.b}/instrument/priceCode`, { body: pc, responseType: 'text' }); }

  // Aggregated instruments
  getAggregatedInstruments() { return this.http.get<AggregatedInstrument[]>(`${this.b}/instrument/aggregatedInstruments`); }
  upsertAggregatedInstrument(ai: AggregatedInstrument) { return this.http.put(`${this.b}/instrument/aggregatedInstrument`, ai, { responseType: 'text' }); }
  deleteAggregatedInstrument(ai: AggregatedInstrument) { return this.http.request('DELETE', `${this.b}/instrument/aggregatedInstrument`, { body: ai, responseType: 'text' }); }

  // Trading instruments
  getInstruments() { return this.http.get<Instrument[]>(`${this.b}/instrument/instruments`); }
  upsertInstrument(ins: Instrument) { return this.http.post(`${this.b}/instrument/instrument`, ins, { responseType: 'text' }); }
  deleteInstrument(ins: Instrument) { return this.http.request('DELETE', `${this.b}/instrument/instrument`, { body: ins, responseType: 'text' }); }
  getInstrumentIdsByAggId(aggId: number) { return this.http.get<number[]>(`${this.b}/instrument/instrument/aggregatedInstrument/${aggId}`); }
  upsertInstrumentIdsByAggId(aggId: number, ids: number[]) { return this.http.post(`${this.b}/instrument/instrument/aggregatedInstrument/${aggId}`, ids, { responseType: 'text' }); }

  // Customer instruments
  getCustomerInstruments() { return this.http.get<CustomerInstrument[]>(`${this.b}/instrument/customerInstruments`); }
  upsertCustomerInstrument(ci: CustomerInstrument) { return this.http.post(`${this.b}/instrument/customerInstrument`, ci, { responseType: 'text' }); }
  deleteCustomerInstrument(id: number) { return this.http.delete(`${this.b}/instrument/customerInstrument/${id}`, { responseType: 'text' }); }

  // LP / Brokers
  getLPs() { return this.http.get<LiquidityProvider[]>(`${this.b}/lp/lps`); }
  upsertLP(lp: LiquidityProvider) { return this.http.post(`${this.b}/lp/lp`, lp, { responseType: 'text' }); }
  getBrokers() { return this.http.get<Broker[]>(`${this.b}/lp/brokers`); }
  upsertBroker(b: Broker) { return this.http.post(`${this.b}/lp/broker`, b, { responseType: 'text' }); }
  getLPBrokerMap(lpId: number) { return this.http.get<number[]>(`${this.b}/lp/lp/brokers/${lpId}`); }
  upsertLPBrokerMap(lpId: number, brokerIds: number[]) { return this.http.post(`${this.b}/lp/lp/brokers/${lpId}`, brokerIds, { responseType: 'text' }); }
}