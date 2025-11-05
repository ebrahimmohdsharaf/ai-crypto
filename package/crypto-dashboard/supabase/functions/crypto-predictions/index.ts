Deno.serve(async (req) => {
    const corsHeaders = {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
        'Access-Control-Allow-Methods': 'POST, GET, OPTIONS, PUT, DELETE, PATCH',
        'Access-Control-Max-Age': '86400',
        'Access-Control-Allow-Credentials': 'false'
    };

    if (req.method === 'OPTIONS') {
        return new Response(null, { status: 200, headers: corsHeaders });
    }

    try {
        const { cryptoId, timeframe } = await req.json();

        if (!cryptoId) {
            throw new Error('Crypto ID is required');
        }

        // Determine days based on timeframe
        const daysMap: Record<string, number> = {
            'intraday': 1,      // For 15min-4hr predictions
            'short': 7,         // For 1-7 day predictions
            'long': 30          // For 1-4 week predictions
        };

        const days = daysMap[timeframe] || 7;

        // Fetch market data from CoinGecko
        const marketDataResponse = await fetch(
            `https://api.coingecko.com/api/v3/coins/${cryptoId}/market_chart?vs_currency=usd&days=${days}`
        );

        if (!marketDataResponse.ok) {
            throw new Error('Failed to fetch market data');
        }

        const marketData = await marketDataResponse.json();
        const prices = marketData.prices.map((p: [number, number]) => p[1]);
        const volumes = marketData.total_volumes.map((v: [number, number]) => v[1]);

        // Calculate technical indicators
        const rsi = calculateRSI(prices, 14);
        const macd = calculateMACD(prices);
        const bollingerBands = calculateBollingerBands(prices, 20);
        const sma20 = calculateSMA(prices, 20);
        const sma50 = calculateSMA(prices, 50);
        const ema12 = calculateEMA(prices, 12);
        const ema26 = calculateEMA(prices, 26);

        // Analyze volume trends
        const volumeTrend = analyzeVolumeTrend(volumes);

        // Detect chart patterns
        const patterns = detectPatterns(prices);

        // Calculate trend
        const trend = calculateTrend(prices);

        // Generate prediction
        const prediction = generatePrediction({
            prices,
            rsi,
            macd,
            bollingerBands,
            sma20,
            sma50,
            ema12,
            ema26,
            volumeTrend,
            patterns,
            trend,
            timeframe
        });

        return new Response(JSON.stringify({ data: prediction }), {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });

    } catch (error) {
        console.error('Prediction error:', error);

        const errorResponse = {
            error: {
                code: 'PREDICTION_FAILED',
                message: error.message
            }
        };

        return new Response(JSON.stringify(errorResponse), {
            status: 500,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
    }
});

// Technical Indicator Calculations

function calculateRSI(prices: number[], period: number = 14): number {
    if (prices.length < period + 1) return 50;

    const changes = [];
    for (let i = 1; i < prices.length; i++) {
        changes.push(prices[i] - prices[i - 1]);
    }

    let gains = 0;
    let losses = 0;

    for (let i = 0; i < period; i++) {
        if (changes[i] >= 0) {
            gains += changes[i];
        } else {
            losses -= changes[i];
        }
    }

    let avgGain = gains / period;
    let avgLoss = losses / period;

    for (let i = period; i < changes.length; i++) {
        const change = changes[i];
        if (change >= 0) {
            avgGain = (avgGain * (period - 1) + change) / period;
            avgLoss = (avgLoss * (period - 1)) / period;
        } else {
            avgGain = (avgGain * (period - 1)) / period;
            avgLoss = (avgLoss * (period - 1) - change) / period;
        }
    }

    if (avgLoss === 0) return 100;
    const rs = avgGain / avgLoss;
    return 100 - (100 / (1 + rs));
}

function calculateSMA(prices: number[], period: number): number {
    if (prices.length < period) return prices[prices.length - 1];
    const slice = prices.slice(-period);
    return slice.reduce((sum, price) => sum + price, 0) / period;
}

function calculateEMA(prices: number[], period: number): number {
    if (prices.length < period) return prices[prices.length - 1];

    const multiplier = 2 / (period + 1);
    let ema = calculateSMA(prices.slice(0, period), period);

    for (let i = period; i < prices.length; i++) {
        ema = (prices[i] - ema) * multiplier + ema;
    }

    return ema;
}

function calculateMACD(prices: number[]): { macd: number; signal: number; histogram: number } {
    const ema12 = calculateEMA(prices, 12);
    const ema26 = calculateEMA(prices, 26);
    const macd = ema12 - ema26;

    // Calculate MACD values for signal line
    const macdValues = [];
    for (let i = 26; i < prices.length; i++) {
        const slice = prices.slice(0, i + 1);
        const e12 = calculateEMA(slice, 12);
        const e26 = calculateEMA(slice, 26);
        macdValues.push(e12 - e26);
    }

    const signal = calculateEMA(macdValues, 9);
    const histogram = macd - signal;

    return { macd, signal, histogram };
}

function calculateBollingerBands(prices: number[], period: number = 20): { upper: number; middle: number; lower: number } {
    const sma = calculateSMA(prices, period);
    const slice = prices.slice(-period);

    const squaredDiffs = slice.map(price => Math.pow(price - sma, 2));
    const variance = squaredDiffs.reduce((sum, diff) => sum + diff, 0) / period;
    const stdDev = Math.sqrt(variance);

    return {
        upper: sma + (stdDev * 2),
        middle: sma,
        lower: sma - (stdDev * 2)
    };
}

function analyzeVolumeTrend(volumes: number[]): string {
    const recentVolume = calculateSMA(volumes.slice(-5), 5);
    const historicalVolume = calculateSMA(volumes, volumes.length);

    if (recentVolume > historicalVolume * 1.2) return 'increasing';
    if (recentVolume < historicalVolume * 0.8) return 'decreasing';
    return 'stable';
}

function detectPatterns(prices: number[]): string[] {
    const patterns: string[] = [];
    const recent = prices.slice(-20);

    // Detect uptrend
    const firstHalf = recent.slice(0, 10);
    const secondHalf = recent.slice(10);
    const firstAvg = firstHalf.reduce((sum, p) => sum + p, 0) / firstHalf.length;
    const secondAvg = secondHalf.reduce((sum, p) => sum + p, 0) / secondHalf.length;

    if (secondAvg > firstAvg * 1.05) patterns.push('uptrend');
    if (secondAvg < firstAvg * 0.95) patterns.push('downtrend');

    // Detect breakout
    const currentPrice = prices[prices.length - 1];
    const sma20 = calculateSMA(prices, 20);
    const sma50 = calculateSMA(prices, 50);

    if (currentPrice > sma20 && currentPrice > sma50) {
        patterns.push('bullish_breakout');
    } else if (currentPrice < sma20 && currentPrice < sma50) {
        patterns.push('bearish_breakout');
    }

    // Detect consolidation
    const recentPrices = prices.slice(-10);
    const maxPrice = Math.max(...recentPrices);
    const minPrice = Math.min(...recentPrices);
    const priceRange = (maxPrice - minPrice) / minPrice;

    if (priceRange < 0.02) patterns.push('consolidation');

    return patterns;
}

function calculateTrend(prices: number[]): { direction: string; strength: number } {
    const n = prices.length;
    let sumX = 0, sumY = 0, sumXY = 0, sumXX = 0;

    for (let i = 0; i < n; i++) {
        sumX += i;
        sumY += prices[i];
        sumXY += i * prices[i];
        sumXX += i * i;
    }

    const slope = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX);
    const avgPrice = sumY / n;
    const strength = Math.abs(slope / avgPrice) * 100;

    return {
        direction: slope > 0 ? 'bullish' : 'bearish',
        strength: Math.min(strength, 100)
    };
}

interface PredictionInput {
    prices: number[];
    rsi: number;
    macd: { macd: number; signal: number; histogram: number };
    bollingerBands: { upper: number; middle: number; lower: number };
    sma20: number;
    sma50: number;
    ema12: number;
    ema26: number;
    volumeTrend: string;
    patterns: string[];
    trend: { direction: string; strength: number };
    timeframe: string;
}

function generatePrediction(input: PredictionInput): any {
    const currentPrice = input.prices[input.prices.length - 1];
    let signal = 'HOLD';
    let confidence = 50;
    let priceTarget = currentPrice;
    let riskLevel = 'Medium';
    const signals: any[] = [];

    // RSI Analysis
    if (input.rsi < 30) {
        signals.push({ indicator: 'RSI', signal: 'BUY', reason: 'Oversold condition', weight: 15 });
        confidence += 15;
    } else if (input.rsi > 70) {
        signals.push({ indicator: 'RSI', signal: 'SELL', reason: 'Overbought condition', weight: 15 });
        confidence += 15;
    } else {
        signals.push({ indicator: 'RSI', signal: 'HOLD', reason: 'Neutral momentum', weight: 5 });
        confidence += 5;
    }

    // MACD Analysis
    if (input.macd.histogram > 0 && input.macd.macd > input.macd.signal) {
        signals.push({ indicator: 'MACD', signal: 'BUY', reason: 'Bullish crossover', weight: 20 });
        confidence += 20;
    } else if (input.macd.histogram < 0 && input.macd.macd < input.macd.signal) {
        signals.push({ indicator: 'MACD', signal: 'SELL', reason: 'Bearish crossover', weight: 20 });
        confidence += 20;
    } else {
        signals.push({ indicator: 'MACD', signal: 'HOLD', reason: 'No clear crossover', weight: 5 });
        confidence += 5;
    }

    // Bollinger Bands Analysis
    if (currentPrice < input.bollingerBands.lower) {
        signals.push({ indicator: 'Bollinger Bands', signal: 'BUY', reason: 'Price below lower band', weight: 15 });
        confidence += 15;
    } else if (currentPrice > input.bollingerBands.upper) {
        signals.push({ indicator: 'Bollinger Bands', signal: 'SELL', reason: 'Price above upper band', weight: 15 });
        confidence += 15;
    } else {
        signals.push({ indicator: 'Bollinger Bands', signal: 'HOLD', reason: 'Price within bands', weight: 5 });
        confidence += 5;
    }

    // Moving Average Analysis
    if (input.ema12 > input.ema26 && currentPrice > input.sma20) {
        signals.push({ indicator: 'Moving Averages', signal: 'BUY', reason: 'Bullish alignment', weight: 15 });
        confidence += 15;
    } else if (input.ema12 < input.ema26 && currentPrice < input.sma20) {
        signals.push({ indicator: 'Moving Averages', signal: 'SELL', reason: 'Bearish alignment', weight: 15 });
        confidence += 15;
    } else {
        signals.push({ indicator: 'Moving Averages', signal: 'HOLD', reason: 'Mixed signals', weight: 5 });
        confidence += 5;
    }

    // Volume Trend Analysis
    if (input.volumeTrend === 'increasing') {
        signals.push({ indicator: 'Volume', signal: 'STRONG', reason: 'Increasing volume confirms trend', weight: 10 });
        confidence += 10;
    } else if (input.volumeTrend === 'decreasing') {
        signals.push({ indicator: 'Volume', signal: 'WEAK', reason: 'Decreasing volume suggests weakening', weight: -5 });
        confidence -= 5;
    }

    // Pattern Analysis
    if (input.patterns.includes('bullish_breakout')) {
        signals.push({ indicator: 'Pattern', signal: 'BUY', reason: 'Bullish breakout detected', weight: 15 });
        confidence += 15;
    } else if (input.patterns.includes('bearish_breakout')) {
        signals.push({ indicator: 'Pattern', signal: 'SELL', reason: 'Bearish breakout detected', weight: 15 });
        confidence += 15;
    }

    // Trend Analysis
    if (input.trend.direction === 'bullish' && input.trend.strength > 20) {
        signals.push({ indicator: 'Trend', signal: 'BUY', reason: 'Strong bullish trend', weight: 20 });
        confidence += 20;
    } else if (input.trend.direction === 'bearish' && input.trend.strength > 20) {
        signals.push({ indicator: 'Trend', signal: 'SELL', reason: 'Strong bearish trend', weight: 20 });
        confidence += 20;
    }

    // Normalize confidence to 0-100
    confidence = Math.min(Math.max(confidence, 0), 100);

    // Determine overall signal
    const buySignals = signals.filter(s => s.signal === 'BUY').reduce((sum, s) => sum + s.weight, 0);
    const sellSignals = signals.filter(s => s.signal === 'SELL').reduce((sum, s) => sum + s.weight, 0);

    if (buySignals > sellSignals + 20) {
        signal = 'BUY';
        priceTarget = currentPrice * 1.05; // 5% upside
        riskLevel = confidence > 70 ? 'Low' : 'Medium';
    } else if (sellSignals > buySignals + 20) {
        signal = 'SELL';
        priceTarget = currentPrice * 0.95; // 5% downside
        riskLevel = confidence > 70 ? 'Low' : 'Medium';
    } else {
        signal = 'HOLD';
        priceTarget = currentPrice;
        riskLevel = 'Medium';
    }

    // Adjust confidence based on signal strength
    if (signal === 'BUY' || signal === 'SELL') {
        confidence = Math.min(confidence + 10, 100);
    }

    // Calculate support and resistance levels
    const recentPrices = input.prices.slice(-20);
    const support = Math.min(...recentPrices);
    const resistance = Math.max(...recentPrices);

    return {
        signal,
        confidence,
        priceTarget,
        currentPrice,
        support,
        resistance,
        riskLevel,
        timeframe: input.timeframe,
        indicators: {
            rsi: input.rsi,
            macd: input.macd,
            bollingerBands: input.bollingerBands,
            sma20: input.sma20,
            sma50: input.sma50,
            ema12: input.ema12,
            ema26: input.ema26
        },
        signals,
        patterns: input.patterns,
        trend: input.trend,
        volumeTrend: input.volumeTrend,
        timestamp: new Date().toISOString()
    };
}
