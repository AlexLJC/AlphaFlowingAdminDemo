
export interface LoginPayload { login: string; passwordHash: string }
export interface Admin { adminId: string; passwordHash: string; group: string }
export interface PriceCode { id: number; name: string; tick: number; offset: number; rounding: string; size: number }
export interface AggregatedInstrument {
  id: number; name: string; digits: number; contractSize: number; description: string;
  swapLong: number; swapShort: number; currency: string; counterCurrency: string;
  instrumentType: string; priceCodeId: number; swapType: string;
}
export interface Instrument {
  id: number; name: string; digits: number; contractSize: number; description: string;
  swapLong: number; swapShort: number; currency: string; counterCurrency: string;
  instrumentType: string; priceCodeId: number; lpId: number;
}
export interface CustomerInstrument {
  id: number; symbolTail: string; markupId: number; aggregatedInstrumentId: number; contractSize: number; enable: boolean;
}
export interface LiquidityProvider { id: number; name: string; platform: string; enabled: boolean }
export interface Broker { id: number; name: string; platform: string; login: string; password: string; host: string; port: number; mode: string; extraInfo: string }
