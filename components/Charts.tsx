import React, { useState } from 'react';
import {
  LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceLine
} from 'recharts';
import { EconomicData, Indicator, IndicatorCategory } from '../types';
import { TrendingUp, TrendingDown, Minus, Filter, Activity } from 'lucide-react';

interface ChartsProps {
  data: EconomicData;
}

const CATEGORIES: { id: IndicatorCategory | 'ALL'; label: string }[] = [
  { id: 'ALL', label: '전체 (All)' },
  { id: 'GROWTH', label: '성장 (Growth)' },
  { id: 'INFLATION', label: '물가 (Inflation)' },
  { id: 'RATES_MONEY', label: '금리/통화 (Rates)' },
  { id: 'EMPLOYMENT', label: '고용 (Jobs)' },
  { id: 'HOUSING', label: '부동산 (Housing)' },
  { id: 'SENTIMENT_OTHER', label: '심리/기타 (Sentiment)' },
];

const SparklineCard: React.FC<{ indicator: Indicator }> = ({ indicator }) => {
  const isPositive = indicator.yoyChange > 0;
  const isNeutral = Math.abs(indicator.yoyChange) < 0.1;

  // Determine color based on category/trend context could be complex, 
  // keeping it simple: Green for up, Red for down (standard financial colors)
  // For some indicators like unemployment, up is bad, but let's stick to numerical trend first.
  const trendColor = isNeutral ? '#94a3b8' : isPositive ? '#10b981' : '#f43f5e';
  
  return (
    <div className="bg-slate-800 border border-slate-700 rounded-xl p-4 shadow-sm hover:border-slate-500 transition-all group">
      <div className="flex justify-between items-start mb-2">
        <div>
          <h4 className="text-slate-400 text-xs font-semibold uppercase tracking-wider overflow-hidden text-ellipsis whitespace-nowrap max-w-[120px]" title={indicator.name}>
            {indicator.name}
          </h4>
          <span className="text-xs text-slate-600 bg-slate-900 px-1.5 py-0.5 rounded mt-1 inline-block">
            {indicator.source}
          </span>
        </div>
        <div className="text-right">
          <div className="text-lg font-bold text-white">
            {indicator.lastValue.toLocaleString(undefined, { maximumFractionDigits: 2 })}
          </div>
          <div className={`text-xs font-medium flex items-center justify-end gap-0.5 ${isPositive ? 'text-emerald-400' : isNeutral ? 'text-slate-400' : 'text-rose-400'}`}>
            {isPositive ? <TrendingUp className="w-3 h-3" /> : isNeutral ? <Minus className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
            {indicator.yoyChange > 0 ? '+' : ''}{indicator.yoyChange.toFixed(1)}% (YoY)
          </div>
        </div>
      </div>
      
      <div className="h-16 w-full mt-3 opacity-70 group-hover:opacity-100 transition-opacity">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={indicator.data}>
            <Line 
              type="monotone" 
              dataKey="value" 
              stroke={trendColor} 
              strokeWidth={2} 
              dot={false} 
            />
            {/* Invisible Reference Line to center chart if needed, or simple min-max scaling */}
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export const Charts: React.FC<ChartsProps> = ({ data }) => {
  const [filter, setFilter] = useState<IndicatorCategory | 'ALL'>('ALL');

  const filteredIndicators = filter === 'ALL' 
    ? data.indicators 
    : data.indicators.filter(ind => ind.category === filter);

  // Grouping for 'All' view to keep things organized visually even without filtering
  const displayIndicators = filteredIndicators;

  return (
    <div className="space-y-6">
      {/* Control Bar */}
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4 bg-slate-800/50 p-2 rounded-xl border border-slate-700">
        <div className="flex items-center gap-2 px-2">
            <Activity className="w-5 h-5 text-emerald-400" />
            <span className="text-white font-bold text-sm hidden sm:inline">지표 필터</span>
        </div>
        
        <div className="flex flex-wrap gap-1 justify-center sm:justify-end w-full">
          {CATEGORIES.map(cat => (
            <button
              key={cat.id}
              onClick={() => setFilter(cat.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                filter === cat.id 
                  ? 'bg-emerald-600 text-white shadow-md' 
                  : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Grid of Sparklines */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 animate-fade-in">
        {displayIndicators.map(indicator => (
          <SparklineCard key={indicator.id} indicator={indicator} />
        ))}
      </div>

      <div className="text-center text-slate-500 text-xs mt-4">
        총 {displayIndicators.length}개의 지표가 표시되었습니다. (Source: FRED & ECOS)
      </div>
    </div>
  );
};