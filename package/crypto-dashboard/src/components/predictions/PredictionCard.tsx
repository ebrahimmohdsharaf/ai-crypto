import React from 'react';
import { TrendingUp, TrendingDown, Minus, Activity, Target, Shield } from 'lucide-react';
import GlassCard from '../ui/GlassCard';
import Icon from '../ui/Icon';
import { CryptoPrediction } from '../../services/predictionApi';

interface PredictionCardProps {
  prediction: CryptoPrediction;
  cryptoName?: string;
  className?: string;
}

const PredictionCard: React.FC<PredictionCardProps> = ({ 
  prediction, 
  cryptoName = 'Cryptocurrency',
  className = '' 
}) => {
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

  const getRiskColor = (risk: string) => {
    switch (risk) {
      case 'Low':
        return 'text-crypto-green';
      case 'High':
        return 'text-crypto-red';
      default:
        return 'text-crypto-ethereum';
    }
  };

  const SignalIcon = getSignalIcon(prediction.signal);

  return (
    <GlassCard className={`p-6 ${className}`} elevated gradient>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-start justify-between">
          <div>
            <h3 className="text-text-primary font-bold text-lg mb-1">
              AI Prediction - {cryptoName}
            </h3>
            <p className="text-text-tertiary text-sm">
              {prediction.timeframe === 'intraday' ? 'Intraday' : 
               prediction.timeframe === 'short' ? 'Short-term' : 'Long-term'} Analysis
            </p>
          </div>
          <div className={`px-4 py-2 rounded-lg ${getSignalBgColor(prediction.signal)} flex items-center space-x-2`}>
            <Icon icon={SignalIcon} size="sm" className={getSignalColor(prediction.signal)} />
            <span className={`font-bold text-lg ${getSignalColor(prediction.signal)}`}>
              {prediction.signal}
            </span>
          </div>
        </div>

        {/* Confidence Score */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-text-secondary text-sm font-medium">Confidence</span>
            <span className="text-text-primary font-bold">{prediction.confidence}%</span>
          </div>
          <div className="w-full bg-glass-white/20 rounded-full h-2 overflow-hidden">
            <div
              className={`h-full transition-all duration-500 ${
                prediction.confidence > 70 ? 'bg-crypto-green' :
                prediction.confidence > 50 ? 'bg-crypto-ethereum' : 'bg-crypto-red'
              }`}
              style={{ width: `${prediction.confidence}%` }}
            />
          </div>
        </div>

        {/* Price Targets */}
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1">
            <div className="flex items-center space-x-2">
              <Icon icon={Activity} size="sm" variant="info" />
              <p className="text-text-tertiary text-xs font-medium">Current Price</p>
            </div>
            <p className="text-text-primary font-bold text-lg">
              ${prediction.currentPrice.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </p>
          </div>
          <div className="space-y-1">
            <div className="flex items-center space-x-2">
              <Icon icon={Target} size="sm" variant="success" />
              <p className="text-text-tertiary text-xs font-medium">Price Target</p>
            </div>
            <p className={`font-bold text-lg ${getSignalColor(prediction.signal)}`}>
              ${prediction.priceTarget.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </p>
          </div>
        </div>

        {/* Support & Resistance */}
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1 p-3 rounded-lg bg-glass-white/10">
            <p className="text-text-tertiary text-xs font-medium">Support</p>
            <p className="text-text-secondary font-semibold text-sm">
              ${prediction.support.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </p>
          </div>
          <div className="space-y-1 p-3 rounded-lg bg-glass-white/10">
            <p className="text-text-tertiary text-xs font-medium">Resistance</p>
            <p className="text-text-secondary font-semibold text-sm">
              ${prediction.resistance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </p>
          </div>
        </div>

        {/* Risk Level */}
        <div className="flex items-center justify-between p-3 rounded-lg bg-glass-white/10">
          <div className="flex items-center space-x-2">
            <Icon icon={Shield} size="sm" variant="info" />
            <span className="text-text-secondary text-sm font-medium">Risk Level</span>
          </div>
          <span className={`font-bold ${getRiskColor(prediction.riskLevel)}`}>
            {prediction.riskLevel}
          </span>
        </div>

        {/* Trend Information */}
        <div className="flex items-center justify-between p-3 rounded-lg bg-glass-white/10">
          <div className="flex items-center space-x-2">
            <Icon 
              icon={prediction.trend.direction === 'bullish' ? TrendingUp : TrendingDown} 
              size="sm" 
              variant={prediction.trend.direction === 'bullish' ? 'success' : 'danger'}
            />
            <span className="text-text-secondary text-sm font-medium">Market Trend</span>
          </div>
          <span className="text-text-primary font-semibold capitalize">
            {prediction.trend.direction} ({prediction.trend.strength.toFixed(0)}%)
          </span>
        </div>

        {/* Technical Indicators Summary */}
        {prediction.patterns && prediction.patterns.length > 0 && (
          <div className="space-y-2">
            <p className="text-text-secondary text-xs font-medium">Detected Patterns</p>
            <div className="flex flex-wrap gap-2">
              {prediction.patterns.map((pattern, index) => (
                <span
                  key={index}
                  className="px-2 py-1 rounded-md bg-primary-500/20 text-primary-300 text-xs font-medium"
                >
                  {pattern.replace(/_/g, ' ')}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Timestamp */}
        <p className="text-text-muted text-xs text-center pt-2 border-t border-glass-border/30">
          Updated: {new Date(prediction.timestamp).toLocaleString()}
        </p>
      </div>
    </GlassCard>
  );
};

export default PredictionCard;
