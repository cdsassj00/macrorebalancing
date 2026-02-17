import React, { useState, useEffect } from 'react';
import { PortfolioAllocation, AnalysisResult } from '../types';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import { RefreshCcw, ArrowRight } from 'lucide-react';

interface SimulatorProps {
  analysis: AnalysisResult | null;
}

const COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#8b5cf6']; // Emerald, Blue, Amber, Violet

export const Simulator: React.FC<SimulatorProps> = ({ analysis }) => {
  const [current, setCurrent] = useState<PortfolioAllocation>({
    stocks: 60,
    bonds: 30,
    cash: 10,
    alternatives: 0
  });

  const [suggested, setSuggested] = useState<PortfolioAllocation>({
    stocks: 60, bonds: 30, cash: 10, alternatives: 0
  });

  useEffect(() => {
    if (analysis?.suggestedPortfolio) {
      setSuggested(analysis.suggestedPortfolio);
    }
  }, [analysis]);

  const handleSliderChange = (key: keyof PortfolioAllocation, value: number) => {
    setCurrent(prev => ({ ...prev, [key]: value }));
  };

  const totalCurrent = Object.values(current).reduce((a: number, b: number) => a + b, 0);

  const formatData = (portfolio: PortfolioAllocation) => [
    { name: '주식', value: portfolio.stocks },
    { name: '채권', value: portfolio.bonds },
    { name: '현금', value: portfolio.cash },
    { name: '대체자산', value: portfolio.alternatives },
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      {/* Input Section */}
      <div className="bg-slate-800 border border-slate-700 rounded-xl p-6 shadow-lg">
        <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
          <RefreshCcw className="w-5 h-5 text-emerald-400" />
          내 포트폴리오 설정
        </h3>
        
        <div className="space-y-6">
          {(Object.keys(current) as Array<keyof PortfolioAllocation>).map((key, index) => (
            <div key={key}>
              <div className="flex justify-between mb-2">
                <span className="text-slate-300 capitalize font-medium">
                  {key === 'stocks' ? '주식 (Stocks)' : 
                   key === 'bonds' ? '채권 (Bonds)' : 
                   key === 'cash' ? '현금 (Cash)' : '대체자산 (Alt)'}
                </span>
                <span className="text-emerald-400 font-bold">{current[key]}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={current[key]}
                onChange={(e) => handleSliderChange(key, parseInt(e.target.value))}
                className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-emerald-500"
              />
            </div>
          ))}
          
          <div className={`mt-4 p-3 rounded-lg text-center font-bold ${totalCurrent === 100 ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400'}`}>
            총 비중 합계: {totalCurrent}% 
            {totalCurrent !== 100 && <span className="block text-xs font-normal mt-1">합계가 100%가 되어야 합니다.</span>}
          </div>
        </div>
      </div>

      {/* Comparison Section */}
      <div className="bg-slate-800 border border-slate-700 rounded-xl p-6 shadow-lg flex flex-col">
        <h3 className="text-xl font-bold text-white mb-2">AI 리밸런싱 제안</h3>
        <p className="text-slate-400 text-sm mb-6">현재 경기 국면에 최적화된 포트폴리오와 비교해보세요.</p>

        <div className="flex-1 grid grid-cols-2 gap-2 items-center">
            {/* Current Chart */}
            <div className="h-48 relative">
                <p className="text-center text-sm text-slate-400 mb-2">Before (현재)</p>
                <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                    <Pie
                        data={formatData(current)}
                        cx="50%"
                        cy="50%"
                        innerRadius={40}
                        outerRadius={60}
                        paddingAngle={5}
                        dataKey="value"
                        stroke="none"
                    >
                        {formatData(current).map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} opacity={0.6} />
                        ))}
                    </Pie>
                    <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px' }} />
                    </PieChart>
                </ResponsiveContainer>
            </div>

            {/* Suggested Chart */}
            <div className="h-48 relative">
                <p className="text-center text-sm text-emerald-400 font-bold mb-2">After (AI 제안)</p>
                <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                    <Pie
                        data={formatData(suggested)}
                        cx="50%"
                        cy="50%"
                        innerRadius={40}
                        outerRadius={65}
                        paddingAngle={5}
                        dataKey="value"
                        stroke="none"
                    >
                        {formatData(suggested).map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                    </Pie>
                    <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px' }} />
                    </PieChart>
                </ResponsiveContainer>
            </div>
        </div>

        {/* Legend */}
        <div className="mt-4 grid grid-cols-4 gap-2 text-xs text-slate-400 text-center">
            {['주식', '채권', '현금', '대체'].map((label, i) => (
                <div key={label} className="flex items-center justify-center gap-1">
                    <span className="w-2 h-2 rounded-full" style={{ background: COLORS[i] }}></span>
                    {label}
                </div>
            ))}
        </div>
      </div>
    </div>
  );
};