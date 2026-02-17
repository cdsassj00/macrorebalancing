import React from 'react';
import { AnalysisResult, MarketRegime } from '../types';
import { BrainCircuit, MessageSquareQuote, TrendingUp, AlertTriangle, Activity } from 'lucide-react';

interface AnalysisPanelProps {
  analysis: AnalysisResult | null;
  loading: boolean;
}

const RegimeBadge: React.FC<{ regime: MarketRegime }> = ({ regime }) => {
  const styles = {
    [MarketRegime.EXPANSION]: "bg-emerald-500/20 text-emerald-400 border-emerald-500/50",
    [MarketRegime.SLOWDOWN]: "bg-yellow-500/20 text-yellow-400 border-yellow-500/50",
    [MarketRegime.CONTRACTION]: "bg-rose-500/20 text-rose-400 border-rose-500/50",
    [MarketRegime.RECOVERY]: "bg-blue-500/20 text-blue-400 border-blue-500/50",
    [MarketRegime.UNKNOWN]: "bg-slate-500/20 text-slate-400 border-slate-500/50",
  };

  const labels = {
    [MarketRegime.EXPANSION]: "경기 확장 (Expansion)",
    [MarketRegime.SLOWDOWN]: "경기 둔화 (Slowdown)",
    [MarketRegime.CONTRACTION]: "경기 위축 (Contraction)",
    [MarketRegime.RECOVERY]: "경기 회복 (Recovery)",
    [MarketRegime.UNKNOWN]: "분석 불가",
  };

  return (
    <span className={`px-3 py-1 rounded-full text-sm font-bold border ${styles[regime]}`}>
      {labels[regime]}
    </span>
  );
};

export const AnalysisPanel: React.FC<AnalysisPanelProps> = ({ analysis, loading }) => {
  if (loading) {
    return (
      <div className="bg-slate-800 border border-slate-700 rounded-xl p-8 shadow-lg animate-pulse flex flex-col items-center justify-center min-h-[400px]">
        <BrainCircuit className="w-12 h-12 text-slate-600 mb-4 animate-spin-slow" />
        <p className="text-slate-400">Gemini AI가 경제 데이터를 분석하고 있습니다...</p>
      </div>
    );
  }

  if (!analysis) return null;

  return (
    <div className="space-y-6">
      {/* Summary Card */}
      <div className="bg-gradient-to-br from-slate-800 to-slate-900 border border-slate-700 rounded-xl p-6 shadow-lg">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Activity className="w-6 h-6 text-purple-400" />
            AI 마켓 인사이트
          </h2>
          <RegimeBadge regime={analysis.regime} />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-slate-800/50 rounded-lg p-5 border border-slate-700/50">
            <h4 className="text-sm font-semibold text-slate-400 mb-2 uppercase tracking-wider flex items-center gap-2">
              <TrendingUp className="w-4 h-4" /> 시장 상황 요약
            </h4>
            <p className="text-slate-200 leading-relaxed whitespace-pre-wrap">{analysis.summary}</p>
          </div>
          
          <div className="bg-slate-800/50 rounded-lg p-5 border border-slate-700/50">
            <h4 className="text-sm font-semibold text-slate-400 mb-2 uppercase tracking-wider flex items-center gap-2">
              <AlertTriangle className="w-4 h-4" /> 포트폴리오 제안
            </h4>
            <p className="text-emerald-300 leading-relaxed whitespace-pre-wrap font-medium">{analysis.recommendation}</p>
          </div>
        </div>
      </div>

      {/* Script Card */}
      <div className="bg-slate-800 border border-slate-700 rounded-xl p-6 shadow-lg">
        <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
          <MessageSquareQuote className="w-6 h-6 text-blue-400" />
          고객 상담 스크립트 (제안)
        </h3>
        <div className="bg-slate-900/50 rounded-lg p-6 border-l-4 border-blue-500">
            <p className="text-slate-300 italic leading-loose text-lg font-serif">
              "{analysis.clientScript}"
            </p>
        </div>
        <div className="mt-4 text-right text-xs text-slate-500">
           분석 시각: {analysis.lastUpdated} | Powered by Gemini
        </div>
      </div>
    </div>
  );
};
