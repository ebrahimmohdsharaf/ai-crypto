import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { TrendingUp, TrendingDown, Clock, BarChart3, Activity } from 'lucide-react';
import PredictionCard from './PredictionCard';
import GlassCard from '../ui/GlassCard';
import Icon from '../ui/Icon';
import Loading from '../ui/Loading';
import CollapsibleSection from '../ui/CollapsibleSection';
import predictionApiService, { CryptoPrediction } from '../../services/predictionApi';

interface PredictionOverviewProps {
  cryptoId: string;
  cryptoName: string;
  className?: string;
}

const PredictionOverview: React.FC<PredictionOverviewProps> = ({
  cryptoId,
  cryptoName,
  className = ''
}) => {
  const [selectedTimeframe, setSelectedTimeframe] = useState<'intraday' | 'short' | 'long'>('short');

  // Fetch predictions for different timeframes
  const { data: intradayPrediction, isLoading: intradayLoading } = useQuery({
    queryKey: ['prediction', cryptoId, 'intraday'],
    queryFn: () => predictionApiService.getPrediction(cryptoId, 'intraday'),
    refetchInterval: 60000, // Refresh every minute
    staleTime: 50000,
  });

  const { data: shortPrediction, isLoading: shortLoading } = useQuery({
    queryKey: ['prediction', cryptoId, 'short'],
    queryFn: () => predictionApiService.getPrediction(cryptoId, 'short'),
    refetchInterval: 300000, // Refresh every 5 minutes
    staleTime: 240000,
  });

  const { data: longPrediction, isLoading: longLoading } = useQuery({
    queryKey: ['prediction', cryptoId, 'long'],
    queryFn: () => predictionApiService.getPrediction(cryptoId, 'long'),
    refetchInterval: 600000, // Refresh every 10 minutes
    staleTime: 540000,
  });

  const timeframes = [
    { id: 'intraday', label: 'Intraday', icon: Clock, prediction: intradayPrediction, loading: intradayLoading },
    { id: 'short', label: 'Short-term', icon: Activity, prediction: shortPrediction, loading: shortLoading },
    { id: 'long', label: 'Long-term', icon: TrendingUp, prediction: longPrediction, loading: longLoading },
  ];

  const selectedPrediction = timeframes.find(t => t.id === selectedTimeframe);

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Timeframe Selector */}
      <div className="flex items-center space-x-3 overflow-x-auto pb-2">
        {timeframes.map((timeframe) => (
          <button
            key={timeframe.id}
            onClick={() => setSelectedTimeframe(timeframe.id as any)}
            className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-all duration-200 whitespace-nowrap ${
              selectedTimeframe === timeframe.id
                ? 'bg-primary-500 text-white shadow-lg'
                : 'bg-glass-white/20 text-text-secondary hover:bg-glass-white/30 border border-glass-border/50'
            }`}
          >
            <Icon icon={timeframe.icon} size="sm" className={selectedTimeframe === timeframe.id ? 'text-white' : ''} />
            <span className="font-medium">{timeframe.label}</span>
            {timeframe.prediction && (
              <span className={`w-2 h-2 rounded-full ${
                timeframe.prediction.signal === 'BUY' ? 'bg-crypto-green' :
                timeframe.prediction.signal === 'SELL' ? 'bg-crypto-red' :
                'bg-crypto-ethereum'
              }`} />
            )}
          </button>
        ))}
      </div>

      {/* Main Prediction Card */}
      {selectedPrediction?.loading ? (
        <GlassCard className="p-12" elevated>
          <Loading text="Analyzing market data..." size="lg" />
        </GlassCard>
      ) : selectedPrediction?.prediction ? (
        <PredictionCard 
          prediction={selectedPrediction.prediction} 
          cryptoName={cryptoName}
        />
      ) : (
        <GlassCard className="p-12 text-center" elevated>
          <div className="space-y-4">
            <div className="w-16 h-16 mx-auto rounded-full bg-glass-white/20 flex items-center justify-center">
              <Icon icon={BarChart3} size="xl" variant="info" />
            </div>
            <div>
              <h3 className="text-text-primary font-semibold text-lg mb-2">No Prediction Available</h3>
              <p className="text-text-tertiary">Unable to generate prediction at this time</p>
            </div>
          </div>
        </GlassCard>
      )}

      {/* Technical Indicators Detail */}
      {selectedPrediction?.prediction && (
        <CollapsibleSection
          title="Technical Indicators"
          icon={<BarChart3 className="w-5 h-5" />}
          className=""
          contentClassName="space-y-4"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* RSI */}
            <GlassCard className="p-4" elevated>
              <div className="space-y-2">
                <p className="text-text-tertiary text-sm font-medium">RSI (14)</p>
                <p className="text-text-primary font-bold text-2xl">
                  {selectedPrediction.prediction.indicators.rsi.toFixed(2)}
                </p>
                <div className="w-full bg-glass-white/20 rounded-full h-2">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      selectedPrediction.prediction.indicators.rsi < 30 ? 'bg-crypto-green' :
                      selectedPrediction.prediction.indicators.rsi > 70 ? 'bg-crypto-red' :
                      'bg-crypto-ethereum'
                    }`}
                    style={{ width: `${selectedPrediction.prediction.indicators.rsi}%` }}
                  />
                </div>
                <p className="text-text-muted text-xs">
                  {selectedPrediction.prediction.indicators.rsi < 30 ? 'Oversold' :
                   selectedPrediction.prediction.indicators.rsi > 70 ? 'Overbought' :
                   'Neutral'}
                </p>
              </div>
            </GlassCard>

            {/* MACD */}
            <GlassCard className="p-4" elevated>
              <div className="space-y-2">
                <p className="text-text-tertiary text-sm font-medium">MACD</p>
                <div className="space-y-1">
                  <div className="flex justify-between items-center">
                    <span className="text-text-muted text-xs">MACD</span>
                    <span className="text-text-secondary text-sm font-semibold">
                      {selectedPrediction.prediction.indicators.macd.macd.toFixed(2)}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-text-muted text-xs">Signal</span>
                    <span className="text-text-secondary text-sm font-semibold">
                      {selectedPrediction.prediction.indicators.macd.signal.toFixed(2)}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-text-muted text-xs">Histogram</span>
                    <span className={`text-sm font-bold ${
                      selectedPrediction.prediction.indicators.macd.histogram > 0 ? 'text-crypto-green' : 'text-crypto-red'
                    }`}>
                      {selectedPrediction.prediction.indicators.macd.histogram.toFixed(2)}
                    </span>
                  </div>
                </div>
              </div>
            </GlassCard>

            {/* Moving Averages */}
            <GlassCard className="p-4" elevated>
              <div className="space-y-2">
                <p className="text-text-tertiary text-sm font-medium">Moving Averages</p>
                <div className="space-y-1">
                  <div className="flex justify-between items-center">
                    <span className="text-text-muted text-xs">SMA 20</span>
                    <span className="text-text-secondary text-sm font-semibold">
                      ${selectedPrediction.prediction.indicators.sma20.toFixed(2)}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-text-muted text-xs">SMA 50</span>
                    <span className="text-text-secondary text-sm font-semibold">
                      ${selectedPrediction.prediction.indicators.sma50.toFixed(2)}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-text-muted text-xs">EMA 12</span>
                    <span className="text-text-secondary text-sm font-semibold">
                      ${selectedPrediction.prediction.indicators.ema12.toFixed(2)}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-text-muted text-xs">EMA 26</span>
                    <span className="text-text-secondary text-sm font-semibold">
                      ${selectedPrediction.prediction.indicators.ema26.toFixed(2)}
                    </span>
                  </div>
                </div>
              </div>
            </GlassCard>

            {/* Bollinger Bands */}
            <GlassCard className="p-4" elevated>
              <div className="space-y-2">
                <p className="text-text-tertiary text-sm font-medium">Bollinger Bands</p>
                <div className="space-y-1">
                  <div className="flex justify-between items-center">
                    <span className="text-text-muted text-xs">Upper</span>
                    <span className="text-text-secondary text-sm font-semibold">
                      ${selectedPrediction.prediction.indicators.bollingerBands.upper.toFixed(2)}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-text-muted text-xs">Middle</span>
                    <span className="text-text-secondary text-sm font-semibold">
                      ${selectedPrediction.prediction.indicators.bollingerBands.middle.toFixed(2)}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-text-muted text-xs">Lower</span>
                    <span className="text-text-secondary text-sm font-semibold">
                      ${selectedPrediction.prediction.indicators.bollingerBands.lower.toFixed(2)}
                    </span>
                  </div>
                </div>
              </div>
            </GlassCard>
          </div>
        </CollapsibleSection>
      )}

      {/* Signal Analysis */}
      {selectedPrediction?.prediction?.signals && selectedPrediction.prediction.signals.length > 0 && (
        <CollapsibleSection
          title="Signal Analysis"
          icon={<Activity className="w-5 h-5" />}
          className=""
          contentClassName="space-y-3"
        >
          {selectedPrediction.prediction.signals.map((signal, index) => (
            <div key={index} className="flex items-start justify-between p-3 rounded-lg bg-glass-white/10 border border-glass-border/30">
              <div className="flex-1">
                <div className="flex items-center space-x-2 mb-1">
                  <span className="text-text-secondary font-semibold text-sm">{signal.indicator}</span>
                  <span className={`px-2 py-0.5 rounded text-xs font-bold ${
                    signal.signal === 'BUY' ? 'bg-crypto-green/20 text-crypto-green' :
                    signal.signal === 'SELL' ? 'bg-crypto-red/20 text-crypto-red' :
                    'bg-crypto-ethereum/20 text-crypto-ethereum'
                  }`}>
                    {signal.signal}
                  </span>
                </div>
                <p className="text-text-muted text-xs">{signal.reason}</p>
              </div>
              <div className="ml-4">
                <span className="text-text-tertiary text-xs font-medium">Weight: {signal.weight}</span>
              </div>
            </div>
          ))}
        </CollapsibleSection>
      )}
    </div>
  );
};

export default PredictionOverview;
