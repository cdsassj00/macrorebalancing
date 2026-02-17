import React, { useState, useEffect } from 'react';
import { Settings, RefreshCw, BarChart2, PieChart as PieChartIcon, BrainCircuit, LayoutDashboard } from 'lucide-react';
import { EconomicData, ApiKeys, AnalysisResult } from './types';
import { getEconomicData } from './services/dataService';
import { analyzeMarket } from './services/geminiService';
import { Charts } from './components/Charts';
import { SettingsModal } from './components/SettingsModal';
import { AnalysisPanel } from './components/AnalysisPanel';
import { Simulator } from './components/Simulator';
import { Onboarding } from './components/Onboarding';

const App: React.FC = () => {
  const [data, setData] = useState<EconomicData | null>(null);
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [analyzing, setAnalyzing] = useState<boolean>(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'analysis' | 'simulator'>('dashboard');
  
  const [apiKeys, setApiKeys] = useState<ApiKeys>(() => {
    try {
      const saved = localStorage.getItem('macro_api_keys');
      return saved ? JSON.parse(saved) : { fredKey: '', ecosKey: '' };
    } catch (e) {
      return { fredKey: '', ecosKey: '' };
    }
  });

  const fetchDataAndAnalyze = async (keys: ApiKeys) => {
    setLoading(true);
    setAnalyzing(true);
    try {
      const economicData = await getEconomicData(keys);
      setData(economicData);
      setLoading(false);

      const result = await analyzeMarket(economicData);
      setAnalysis(result);
    } catch (error) {
      console.error("Workflow failed", error);
    } finally {
      setLoading(false);
      setAnalyzing(false);
    }
  };

  useEffect(() => {
    fetchDataAndAnalyze(apiKeys);
  }, []);

  const handleSaveKeys = (newKeys: ApiKeys) => {
    setApiKeys(newKeys);
    localStorage.setItem('macro_api_keys', JSON.stringify(newKeys));
    fetchDataAndAnalyze(newKeys);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 pb-20 relative overflow-x-hidden">
      <Onboarding onComplete={() => {}} />

      {/* Header */}
      <header className="sticky top-0 z-40 bg-slate-900/80 backdrop-blur-md border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-emerald-500 rounded-lg flex items-center justify-center">
              <BarChart2 className="text-white w-5 h-5" />
            </div>
            <h1 className="text-xl font-bold text-white tracking-tight hidden sm:block">MacroRebalance AI</h1>
          </div>
          
          <div className="flex items-center gap-3">
            <button 
              onClick={() => fetchDataAndAnalyze(apiKeys)}
              disabled={loading || analyzing}
              className={`p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-all ${analyzing ? 'animate-spin' : ''}`}
              title="데이터 새로고침"
            >
              <RefreshCw className="w-5 h-5" />
            </button>
            <button 
              id="header-settings"
              onClick={() => setIsSettingsOpen(true)}
              className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
              title="설정"
            >
              <Settings className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        
        {/* Navigation Tabs */}
        <div className="flex space-x-1 bg-slate-900/50 p-1 rounded-xl border border-slate-800 max-w-md mx-auto mb-8">
          <button
            id="tab-dashboard"
            onClick={() => setActiveTab('dashboard')}
            className={`flex-1 flex items-center justify-center gap-2 py-2 px-4 rounded-lg text-sm font-medium transition-all ${
              activeTab === 'dashboard' ? 'bg-slate-700 text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <LayoutDashboard className="w-4 h-4" />
            대시보드
          </button>
          <button
            id="tab-analysis"
            onClick={() => setActiveTab('analysis')}
            className={`flex-1 flex items-center justify-center gap-2 py-2 px-4 rounded-lg text-sm font-medium transition-all ${
              activeTab === 'analysis' ? 'bg-slate-700 text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <BrainCircuit className="w-4 h-4" />
            AI 분석
          </button>
          <button
            id="tab-simulator"
            onClick={() => setActiveTab('simulator')}
            className={`flex-1 flex items-center justify-center gap-2 py-2 px-4 rounded-lg text-sm font-medium transition-all ${
              activeTab === 'simulator' ? 'bg-slate-700 text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <PieChartIcon className="w-4 h-4" />
            시뮬레이터
          </button>
        </div>

        {/* Tab Content */}
        <div className="min-h-[500px]">
          {activeTab === 'dashboard' && (
            <section className="animate-fade-in">
              {loading && !data ? (
                <div className="h-96 w-full bg-slate-800 rounded-xl animate-pulse flex items-center justify-center border border-slate-700">
                  <span className="text-slate-500">경제 데이터를 불러오는 중...</span>
                </div>
              ) : data ? (
                <Charts data={data} />
              ) : null}
            </section>
          )}

          {activeTab === 'analysis' && (
            <section className="animate-fade-in">
              <AnalysisPanel analysis={analysis} loading={analyzing} />
            </section>
          )}

          {activeTab === 'simulator' && (
            <section className="animate-fade-in">
              {analyzing ? (
                <div className="text-center py-20">
                  <RefreshCw className="w-8 h-8 text-slate-500 animate-spin mx-auto mb-4" />
                  <p className="text-slate-400">AI가 포트폴리오를 계산 중입니다...</p>
                </div>
              ) : (
                <Simulator analysis={analysis} />
              )}
            </section>
          )}
        </div>

      </main>

      <SettingsModal 
        isOpen={isSettingsOpen} 
        onClose={() => setIsSettingsOpen(false)} 
        apiKeys={apiKeys} 
        onSave={handleSaveKeys} 
      />
    </div>
  );
};

export default App;