import { GoogleGenAI } from "@google/genai";
import { EconomicData, AnalysisResult, MarketRegime } from '../types';

export const analyzeMarket = async (data: EconomicData): Promise<AnalysisResult> => {
  try {
    const apiKey = process.env.API_KEY;
    if (!apiKey) throw new Error("API Key not found");

    const ai = new GoogleGenAI({ apiKey });

    // Efficiently summarize 30+ indicators for the prompt
    // We group them by category and send the latest trend
    const summaryText = data.indicators.map(ind => 
      `- [${ind.category}] ${ind.name}: ${ind.lastValue} (YoY ${ind.yoyChange > 0 ? '+' : ''}${ind.yoyChange.toFixed(1)}%)`
    ).join('\n');

    // Find specific key indicators for strict rules
    const yieldSpread = data.indicators.find(i => i.id === 'us_10y2y')?.lastValue || 0;
    const usLeiTrend = (data.indicators.find(i => i.id === 'us_lei')?.yoyChange || 0) > 0 ? "상승" : "하락";

    const prompt = `
      당신은 글로벌 자산운용사의 수석 매크로 전략가입니다.
      제공된 30개 이상의 거시경제 지표를 종합 분석하여 시장 국면을 진단하고 포트폴리오 전략을 수립하세요.

      [주요 데이터 요약]
      ${summaryText}

      [핵심 참고 사항]
      - 장단기 금리차: ${yieldSpread}bp (${yieldSpread < 0 ? '역전/침체신호' : '정상'})
      - 경기선행지수 추세: ${usLeiTrend}

      [요청 사항]
      1. 경기 국면 판단 (회복, 확장, 둔화, 위축 중 택1) - ECOS(한국)와 FRED(미국) 데이터를 모두 고려할 것.
      2. 3줄 요약 (글로벌 매크로 관점에서)
      3. 리밸런싱 전략 (주식/채권 비중 조절 논리)
      4. 고객 상담 스크립트 (전문적이지만 친절한 어조, 300자 내외)
      5. 추천 포트폴리오 비중 (JSON 숫자)

      JSON 포맷으로 응답하세요:
      {
        "regime": "EXPANSION" | "SLOWDOWN" | "CONTRACTION" | "RECOVERY",
        "summary": "...",
        "recommendation": "...",
        "clientScript": "...",
        "suggestedPortfolio": {
          "stocks": 50,
          "bonds": 30,
          "cash": 10,
          "alternatives": 10
        }
      }
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        responseMimeType: "application/json"
      }
    });

    const text = response.text;
    if (!text) throw new Error("Empty response from Gemini");

    const json = JSON.parse(text);

    return {
      regime: json.regime as MarketRegime,
      summary: json.summary,
      recommendation: json.recommendation,
      clientScript: json.clientScript,
      suggestedPortfolio: json.suggestedPortfolio || { stocks: 60, bonds: 40, cash: 0, alternatives: 0 },
      lastUpdated: new Date().toLocaleTimeString()
    };

  } catch (error) {
    console.error("Gemini Analysis Failed:", error);
    return {
      regime: MarketRegime.UNKNOWN,
      summary: "분석 서비스를 사용할 수 없습니다.",
      recommendation: "보수적 관점 유지",
      clientScript: "데이터 분석 시스템에 일시적인 오류가 있습니다.",
      suggestedPortfolio: { stocks: 50, bonds: 30, cash: 20, alternatives: 0 },
      lastUpdated: new Date().toLocaleTimeString()
    };
  }
};