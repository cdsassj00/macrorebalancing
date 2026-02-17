import { DataPoint, EconomicData, Indicator, IndicatorCategory } from '../types';

// Configuration for 30+ Indicators
const INDICATOR_CONFIG: { 
  id: string; 
  name: string; 
  source: 'FRED' | 'ECOS'; 
  code: string; // Series ID for FRED or StatCode/ItemCode for ECOS
  category: IndicatorCategory 
}[] = [
  // --- GROWTH (성장) ---
  { id: 'us_lei', name: 'US 경기선행지수', source: 'FRED', code: 'USSLIND', category: 'GROWTH' },
  { id: 'kr_lei', name: 'KR 경기선행지수(순환)', source: 'ECOS', code: 'I03Y002:0001000', category: 'GROWTH' }, // I03Y002
  { id: 'us_ind_prod', name: 'US 산업생산', source: 'FRED', code: 'INDPRO', category: 'GROWTH' },
  { id: 'us_retail', name: 'US 소매판매', source: 'FRED', code: 'RSXFS', category: 'GROWTH' },
  { id: 'kr_gdp_growth', name: 'KR 경제성장률', source: 'ECOS', code: '200Y005:2010101', category: 'GROWTH' }, // Sample code structure
  
  // --- INFLATION (물가) ---
  { id: 'us_cpi', name: 'US 소비자물가(CPI)', source: 'FRED', code: 'CPIAUCSL', category: 'INFLATION' },
  { id: 'us_ppi', name: 'US 생산자물가(PPI)', source: 'FRED', code: 'PPIACO', category: 'INFLATION' },
  { id: 'us_pce', name: 'US PCE 물가', source: 'FRED', code: 'PCEPI', category: 'INFLATION' },
  { id: 'kr_cpi', name: 'KR 소비자물가', source: 'ECOS', code: '901Y009:0', category: 'INFLATION' }, 
  { id: 'kr_ppi', name: 'KR 생산자물가', source: 'ECOS', code: '404Y014:000000', category: 'INFLATION' },
  { id: 'kr_import_price', name: 'KR 수입물가지수', source: 'ECOS', code: '403Y003:000000', category: 'INFLATION' },

  // --- EMPLOYMENT (고용) ---
  { id: 'us_unrate', name: 'US 실업률', source: 'FRED', code: 'UNRATE', category: 'EMPLOYMENT' },
  { id: 'us_nonfarm', name: 'US 비농업 고용', source: 'FRED', code: 'PAYEMS', category: 'EMPLOYMENT' },
  { id: 'kr_unrate', name: 'KR 실업률', source: 'ECOS', code: '901Y028:0', category: 'EMPLOYMENT' }, // Sample

  // --- RATES & MONEY (금리 및 통화) ---
  { id: 'us_fed_rate', name: 'US 기준금리', source: 'FRED', code: 'FEDFUNDS', category: 'RATES_MONEY' },
  { id: 'us_10y2y', name: 'US 장단기 금리차', source: 'FRED', code: 'T10Y2Y', category: 'RATES_MONEY' },
  { id: 'us_10y', name: 'US 국채 10년물', source: 'FRED', code: 'DGS10', category: 'RATES_MONEY' },
  { id: 'kr_base_rate', name: 'KR 기준금리', source: 'ECOS', code: '722Y001:0101000', category: 'RATES_MONEY' },
  { id: 'kr_3y', name: 'KR 국고채 3년물', source: 'ECOS', code: '817Y002:010200000', category: 'RATES_MONEY' },
  { id: 'us_m2', name: 'US M2 통화량', source: 'FRED', code: 'M2SL', category: 'RATES_MONEY' },
  { id: 'kr_m2', name: 'KR M2 (광의통화)', source: 'ECOS', code: '101Y004:BBGA00', category: 'RATES_MONEY' },

  // --- HOUSING (부동산) ---
  { id: 'us_starts', name: 'US 주택착공건수', source: 'FRED', code: 'HOUST', category: 'HOUSING' },
  { id: 'us_shiller', name: 'US 주택가격지수', source: 'FRED', code: 'CSUSHPINSA', category: 'HOUSING' },
  
  // --- SENTIMENT & OTHERS (심리 및 기타) ---
  { id: 'us_sentiment', name: 'US 미시간대 소비심리', source: 'FRED', code: 'UMCSENT', category: 'SENTIMENT_OTHER' },
  { id: 'kr_csi', name: 'KR 소비자심리지수', source: 'ECOS', code: '512Y013:9998001', category: 'SENTIMENT_OTHER' }, // CCSI
  { id: 'kr_bsi', name: 'KR 기업경기실사(제조)', source: 'ECOS', code: '512Y007:9998001', category: 'SENTIMENT_OTHER' },
  { id: 'vix', name: 'VIX (공포지수)', source: 'FRED', code: 'VIXCLS', category: 'SENTIMENT_OTHER' },
  { id: 'dxy', name: '달러 인덱스', source: 'FRED', code: 'DTWEXBGS', category: 'SENTIMENT_OTHER' },
  { id: 'oil', name: 'WTI 원유', source: 'FRED', code: 'DCOILWTICO', category: 'SENTIMENT_OTHER' },
  { id: 'gold', name: '국제 금 시세', source: 'FRED', code: 'ID7108', category: 'SENTIMENT_OTHER' },
  { id: 'high_yield', name: 'US 하이일드 스프레드', source: 'FRED', code: 'BAMLH0A0HYM2', category: 'SENTIMENT_OTHER' },
];

const generateMockSeries = (startValue: number, volatility: number = 0.05, trend: number = 0.01): DataPoint[] => {
  const data: DataPoint[] = [];
  const now = new Date();
  let currentValue = startValue;

  for (let i = 24; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const dateStr = d.toISOString().slice(0, 7);
    
    const randomChange = 1 + (Math.random() * volatility * 2 - volatility) + trend;
    currentValue = currentValue * randomChange;
    
    data.push({
      date: dateStr,
      value: Number(currentValue.toFixed(2))
    });
  }
  return data;
};

// Helper for fetching with CORS Proxy fallback
const safeFetch = async (url: string): Promise<any> => {
  try {
    const response = await fetch(url);
    if (response.ok) return await response.json();
  } catch (directError) {}

  try {
    const proxyUrl = `https://api.allorigins.win/raw?url=${encodeURIComponent(url)}`;
    const response = await fetch(proxyUrl);
    if (!response.ok) throw new Error(`Proxy status: ${response.status}`);
    return await response.json();
  } catch (proxyError) {
    throw proxyError;
  }
};

const fetchFredSeries = async (apiKey: string, seriesId: string): Promise<DataPoint[]> => {
  const url = `https://api.stlouisfed.org/fred/series/observations?series_id=${seriesId}&api_key=${apiKey}&file_type=json&frequency=m&limit=25&sort_order=desc`;
  const json = await safeFetch(url);
  if (!json.observations) throw new Error("Invalid FRED format");
  return json.observations.map((obs: any) => ({
    date: obs.date.slice(0, 7),
    value: parseFloat(obs.value) || 0
  })).reverse();
};

const fetchEcosSeries = async (apiKey: string, codeStr: string): Promise<DataPoint[]> => {
  // ECOS code format: STAT_CODE:ITEM_CODE
  // E.g., I03Y002:0001000
  const [statCode, itemCode] = codeStr.split(':');
  
  const today = new Date();
  const twoYearsAgo = new Date();
  twoYearsAgo.setFullYear(today.getFullYear() - 2);
  
  const endStr = today.toISOString().slice(0,4) + today.toISOString().slice(5,7);
  const startStr = twoYearsAgo.toISOString().slice(0,4) + twoYearsAgo.toISOString().slice(5,7);

  const url = `https://ecos.bok.or.kr/api/StatisticSearch/${apiKey}/json/kr/1/100/${statCode}/MM/${startStr}/${endStr}/${itemCode ? itemCode : ''}/`;
  
  const json = await safeFetch(url);
  if (json.StatisticSearch && json.StatisticSearch.row) {
    return json.StatisticSearch.row.map((row: any) => ({
       date: row.TIME.slice(0,4) + '-' + row.TIME.slice(4,6),
       value: parseFloat(row.DATA_VALUE)
    }));
  }
  throw new Error("Invalid ECOS format");
};

export const getEconomicData = async (keys: { fredKey?: string, ecosKey?: string }): Promise<EconomicData> => {
  // Create an array of promises
  const promises = INDICATOR_CONFIG.map(async (config) => {
    let data: DataPoint[] = [];
    
    try {
      if (config.source === 'FRED' && keys.fredKey) {
        data = await fetchFredSeries(keys.fredKey, config.code);
      } else if (config.source === 'ECOS' && keys.ecosKey) {
        data = await fetchEcosSeries(keys.ecosKey, config.code);
      } else {
        throw new Error("Missing Key");
      }
    } catch (error) {
      // Fallback to Mock Data individually per series so one failure doesn't break all
      // console.warn(`Using mock for ${config.name} (${error})`);
      const seedValue = config.id.includes('rate') ? 3.5 : 
                        config.id.includes('index') ? 100 : 
                        config.id.includes('price') ? 200 : 100;
      data = generateMockSeries(seedValue);
    }

    const lastValue = data.length > 0 ? data[data.length - 1].value : 0;
    const prevYearValue = data.length > 12 ? data[data.length - 13].value : lastValue;
    const yoyChange = prevYearValue !== 0 ? ((lastValue - prevYearValue) / prevYearValue) * 100 : 0;

    return {
      ...config,
      data,
      lastValue,
      yoyChange
    } as Indicator;
  });

  const indicators = await Promise.all(promises);

  return {
    indicators,
    lastUpdated: new Date().toLocaleTimeString()
  };
};