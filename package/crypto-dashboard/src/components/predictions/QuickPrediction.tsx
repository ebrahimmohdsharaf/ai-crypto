import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { TrendingUp, TrendingDown, Minus, Activity } from 'lucide-react';
import GlassCard from '../ui/GlassCard';
import Icon from '../ui/Icon';
import Loading from '../ui/Loading';
import predictionApiService from '../../services/predictionApi';

interface QuickPredictionProps {
  cryptoId: string;
  cryptoName: string;
  timeframe?: 'intraday' | 'short' | 'long';
  className?: string;
}

const QuickPrediction: React.FC<QuickPredictionProps> = ({
  cryptoId,
  cryptoName,
  timeframe = 'short',
  className = ''
}) => {
  const { data: prediction, isLoading } = useQuery({
    queryKey: ['prediction', cryptoId, timeframe],
    queryFn: () => predictionApiService.getPrediction(cryptoId, timeframe),
    refetchInterval: timeframe === 'intraday' ? 60000 : 300000,
    staleTime: timeframe === 'intraday' ? 50000 : 240000,
  });

  const getSignalColor = (signal: string) => {
    switch (signal) {
      case 'BUY':
        return 'text-crypto-green';
      case 'SELL':
        return 'text-crypto-red';
      default:
        return 'text-crypto-ethereum';
    }
  };

  const getSignalBgColor = (signal: string) => {
    switch (signal) {
      case 'BUY':
        return 'bg-crypto-green/20';
      case 'SELL':
        return 'bg-crypto-red/20';
      default:
        return 'bg-crypto-ethereum/20';
    }
  };

  const getSignalIcon = (signal: string) => {
    switch (signal) {
      case 'BUY':
        return TrendingUp;
      case 'SELL':
        return TrendingDown;
      default:
        return Minus;
    }
  };

  if (isLoading) {
    return (
      <GlassCard className={`p-4 ${className}`} elevated>
        <Loading text="Loading prediction..." size="sm" />
      </GlassCard>
    );
  }

  if (!prediction) {
    return null;
  }

  const SignalIcon = getSignalIcon(prediction.signal);

  return (
    <GlassCard className={`p-4 ${className}`} elevated>
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h4 className="text-text-secondary font-semibold text-sm">{cryptoName}</h4>
            <p className="text-text-muted text-xs">
              {timeframe === 'intraday' ? 'Intraday' : 
               timeframe === 'short' ? 'Short-term' : 'Long-term'}
            </p>
          </div>
          <div className={`px-3 py-1 rounded-lg ${getSignalBgColor(prediction.signal)} flex items-center space-x-1.5`}>
            <Icon icon={SignalIcon} size="sm" className={getSignalColor(prediction.signal)} />
            <span className={`font-bold ${getSignalColor(prediction.signal)}`}>
              {prediction.signal}
            </span>
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="text-text-tertiary">Confidence</span>
            <span className="text-text-primary font-semibold">{prediction.confidence}%</span>
          </div>
          <div className="w-full bg-glass-white/20 rounded-full h-1.5 overflow-hidden">
            <div
              className={`h-full transition-all duration-500 ${
                prediction.confidence > 70 ? 'bg-crypto-green' :
                prediction.confidence > 50 ? 'bg-crypto-ethereum' : 'bg-crypto-red'
              }`}
              style={{ width: `${prediction.confidence}%` }}
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 pt-2 border-t border-glass-border/30">
          <div>
            <p className="text-text-muted text-xs">Target</p>
            <p className={`font-semibold text-sm ${getSignalColor(prediction.signal)}`}>
              ${prediction.priceTarget.toLocaleString(undefined, { maximumFractionDigits: 0 })}
            </p>
          </div>
          <div>
            <p className="text-text-muted text-xs">Risk</p>
            <p className={`font-semibold text-sm ${
              prediction.riskLevel === 'Low' ? 'text-crypto-green' :
              prediction.riskLevel === 'High' ? 'text-crypto-red' :
              'text-crypto-ethereum'
            }`}>
              {prediction.riskLevel}
            </p>
          </div>
        </div>
      </div>
    </GlassCard>
  );
};

export default QuickPrediction;
