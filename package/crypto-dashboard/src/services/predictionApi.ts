// Prediction API Service
// This will be configured with actual Supabase credentials

export interface TechnicalIndicators {
  rsi: number;
  macd: {
    macd: number;
    signal: number;
    histogram: number;
  };
  bollingerBands: {
    upper: number;
    middle: number;
    lower: number;
  };
  sma20: number;
  sma50: number;
  ema12: number;
  ema26: number;
}

export interface PredictionSignal {
  indicator: string;
  signal: string;
  reason: string;
  weight: number;
}

export interface CryptoPrediction {
  signal: 'BUY' | 'SELL' | 'HOLD';
  confidence: number;
  priceTarget: number;
  currentPrice: number;
  support: number;
  resistance: number;
  riskLevel: 'Low' | 'Medium' | 'High';
  timeframe: string;
  indicators: TechnicalIndicators;
  signals: PredictionSignal[];
  patterns: string[];
  trend: {
    direction: string;
    strength: number;
  };
  volumeTrend: string;
  timestamp: string;
}

class PredictionApiService {
  private supabaseUrl: string = '';
  private supabaseAnonKey: string = '';

  configure(url: string, anonKey: string) {
    this.supabaseUrl = url;
    this.supabaseAnonKey = anonKey;
  }

  async getPrediction(
    cryptoId: string,
    timeframe: 'intraday' | 'short' | 'long' = 'short'
  ): Promise<CryptoPrediction> {
    try {
      if (!this.supabaseUrl || !this.supabaseAnonKey) {
        throw new Error('Prediction service not configured. Using mock data.');
      }

      const response = await fetch(
        `${this.supabaseUrl}/functions/v1/crypto-predictions`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${this.supabaseAnonKey}`,
          },
          body: JSON.stringify({ cryptoId, timeframe }),
        }
      );

      if (!response.ok) {
        throw new Error('Failed to fetch prediction');
      }

      const result = await response.json();
      return result.data;
    } catch (error) {
      console.warn('Using mock prediction data:', error);
      // Return mock data for development
      return this.getMockPrediction(cryptoId, timeframe);
    }
  }

  private getMockPrediction(
    cryptoId: string,
    timeframe: string
  ): CryptoPrediction {
    // Mock data for development purposes
    const mockSignals: ('BUY' | 'SELL' | 'HOLD')[] = ['BUY', 'SELL', 'HOLD'];
    const signal = mockSignals[Math.floor(Math.random() * mockSignals.length)];
    const confidence = 60 + Math.random() * 30;
    const currentPrice = 50000 + Math.random() * 10000;
    
    return {
      signal,
      confidence: Math.round(confidence),
      priceTarget: currentPrice * (signal === 'BUY' ? 1.05 : signal === 'SELL' ? 0.95 : 1.0),
      currentPrice,
      support: currentPrice * 0.95,
      resistance: currentPrice * 1.05,
      riskLevel: confidence > 75 ? 'Low' : confidence > 50 ? 'Medium' : 'High',
      timeframe,
      indicators: {
        rsi: 50 + Math.random() * 30,
        macd: {
          macd: Math.random() * 100 - 50,
          signal: Math.random() * 100 - 50,
          histogram: Math.random() * 50 - 25,
        },
        bollingerBands: {
          upper: currentPrice * 1.05,
          middle: currentPrice,
          lower: currentPrice * 0.95,
        },
        sma20: currentPrice * (0.98 + Math.random() * 0.04),
        sma50: currentPrice * (0.96 + Math.random() * 0.08),
        ema12: currentPrice * (0.99 + Math.random() * 0.02),
        ema26: currentPrice * (0.97 + Math.random() * 0.06),
      },
      signals: [
        { indicator: 'RSI', signal: 'BUY', reason: 'Oversold condition', weight: 15 },
        { indicator: 'MACD', signal: 'HOLD', reason: 'Neutral momentum', weight: 5 },
      ],
      patterns: ['uptrend', 'consolidation'],
      trend: {
        direction: signal === 'BUY' ? 'bullish' : signal === 'SELL' ? 'bearish' : 'neutral',
        strength: 50 + Math.random() * 30,
      },
      volumeTrend: 'stable',
      timestamp: new Date().toISOString(),
    };
  }
}

export const predictionApiService = new PredictionApiService();
export default predictionApiService;
