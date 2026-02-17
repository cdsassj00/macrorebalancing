export interface DataPoint {
  date: string;
  value: number;
}

export type IndicatorCategory = 'GROWTH' | 'INFLATION' | 'EMPLOYMENT' | 'RATES_MONEY' | 'HOUSING' | 'SENTIMENT_OTHER';

export interface Indicator {
  id: string; // Internal ID
  name: string; // Display Name
  category: IndicatorCategory;
  source: 'FRED' | 'ECOS';
  data: DataPoint[];
  lastValue: number;
  yoyChange: number; // Year over Year change percentage
  description?: string;
}

export interface EconomicData {
  indicators: Indicator[];
  lastUpdated: string;
}

export enum MarketRegime {
  RECOVERY = "RECOVERY",
  EXPANSION = "EXPANSION",
  SLOWDOWN = "SLOWDOWN",
  CONTRACTION = "CONTRACTION",
  UNKNOWN = "UNKNOWN"
}

export interface PortfolioAllocation {
  stocks: number;
  bonds: number;
  cash: number;
  alternatives: number;
}

export interface AnalysisResult {
  regime: MarketRegime;
  summary: string;
  recommendation: string;
  clientScript: string;
  suggestedPortfolio: PortfolioAllocation;
  lastUpdated: string;
}

export interface ApiKeys {
  fredKey: string;
  ecosKey: string;
}