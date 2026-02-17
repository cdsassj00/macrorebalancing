import React, { useState, useEffect } from 'react';
import { X, ChevronRight } from 'lucide-react';

interface OnboardingProps {
  onComplete: () => void;
}

const steps = [
  {
    target: 'header-settings',
    title: '데이터 설정 (API)',
    content: 'FRED 및 ECOS(한국은행) API 키를 입력하면 30개 이상의 실시간 거시경제 데이터를 불러옵니다. 키가 없어도 데모 모드로 체험 가능합니다.',
    position: 'top-20 right-4'
  },
  {
    target: 'tab-dashboard',
    title: '매크로 그리드 (Macro Grid)',
    content: '성장, 물가, 고용, 금리 등 섹터별 30+ 지표의 추세를 스파크라인 카드로 한눈에 확인하세요. 필터 버튼을 눌러 관심 분야만 볼 수 있습니다.',
    position: 'top-40 left-10'
  },
  {
    target: 'tab-analysis',
    title: 'AI 매크로 분석',
    content: '수집된 30여 개의 데이터를 Gemini AI가 종합 분석하여 현재 경기 국면을 진단하고, 전문적인 투자 전략을 제안합니다.',
    position: 'top-40 left-40'
  },
  {
    target: 'tab-simulator',
    title: '포트폴리오 시뮬레이션',
    content: 'AI의 제안을 내 포트폴리오에 적용해보고, 리밸런싱 전후의 비중 변화를 시각적으로 비교해보세요.',
    position: 'top-40 left-72'
  }
];

export const Onboarding: React.FC<OnboardingProps> = ({ onComplete }) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    // Check if user has seen onboarding
    const seen = localStorage.getItem('onboarding_seen_v2'); // Updated version key
    if (!seen) {
      setVisible(true);
    } else {
      onComplete();
    }
  }, []);

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(prev => prev + 1);
    } else {
      handleClose();
    }
  };

  const handleClose = () => {
    localStorage.setItem('onboarding_seen_v2', 'true');
    setVisible(false);
    onComplete();
  };

  if (!visible) return null;

  const step = steps[currentStep];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm transition-all duration-300">
      
      <div className={`absolute bg-slate-800 border border-emerald-500/50 p-6 rounded-xl shadow-2xl max-w-sm w-full mx-4 transition-all duration-500 ${step.position === 'center' ? '' : step.position}`}>
        <div className="flex justify-between items-start mb-4">
          <div className="flex items-center gap-2">
            <span className="flex items-center justify-center w-6 h-6 rounded-full bg-emerald-500 text-slate-900 text-xs font-bold">
              {currentStep + 1}
            </span>
            <h3 className="text-lg font-bold text-white">{step.title}</h3>
          </div>
          <button onClick={handleClose} className="text-slate-500 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>
        
        <p className="text-slate-300 mb-6 leading-relaxed text-sm">
          {step.content}
        </p>

        <div className="flex justify-between items-center">
            <div className="flex gap-1">
                {steps.map((_, i) => (
                    <div key={i} className={`w-2 h-2 rounded-full ${i === currentStep ? 'bg-emerald-500' : 'bg-slate-600'}`} />
                ))}
            </div>
          <button 
            onClick={handleNext}
            className="flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-sm font-medium transition-colors"
          >
            {currentStep === steps.length - 1 ? '시작하기' : '다음'}
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};