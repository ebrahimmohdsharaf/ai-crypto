# AI-Powered Crypto Prediction System - Setup Guide

## Overview
This document describes the AI-powered prediction system integrated into the crypto dashboard.

## What's Been Implemented

### 1. Backend - Supabase Edge Function
Location: `supabase/functions/crypto-predictions/index.ts`

**Technical Indicators:**
- RSI (Relative Strength Index) - 14 period
- MACD (Moving Average Convergence Divergence) - 12/26/9
- Bollinger Bands - 20 period, 2 std dev
- Simple Moving Averages (SMA 20, SMA 50)
- Exponential Moving Averages (EMA 12, EMA 26)

**Analysis Features:**
- Volume trend analysis (increasing/decreasing/stable)
- Chart pattern detection (uptrend, downtrend, breakouts, consolidation)
- Linear regression trend calculation
- Support and resistance level identification
- Multi-signal confidence scoring system

**Prediction Timeframes:**
- Intraday: 1 day data (for 15min-4hr predictions)
- Short-term: 7 days data (for 1-7 day predictions)
- Long-term: 30 days data (for 1-4 week predictions)

**Signal Generation:**
- BUY/SELL/HOLD recommendations
- Confidence scores (0-100%)
- Price targets with support/resistance
- Risk levels (Low/Medium/High)
- Detailed signal breakdown by indicator

### 2. Frontend Components

**PredictionCard** (`src/components/predictions/PredictionCard.tsx`)
- Full prediction display with signal, confidence, price targets
- Support/resistance levels
- Risk assessment
- Trend information
- Detected patterns

**PredictionOverview** (`src/components/predictions/PredictionOverview.tsx`)
- Multiple timeframe views (Intraday/Short/Long)
- Technical indicators detail section
- Signal analysis breakdown
- Real-time updates

**QuickPrediction** (`src/components/predictions/QuickPrediction.tsx`)
- Compact prediction cards
- Used in dashboard and market overview
- Shows key metrics: signal, confidence, target, risk

### 3. Dashboard Integration

**Dashboard Tab:**
- AI Predictions section with Bitcoin, Ethereum, and BNB quick predictions

**Charts Tab:**
- Bitcoin AI Predictions with full PredictionOverview

**Predictions Tab (New):**
- Dedicated page for AI predictions
- Bitcoin and Ethereum detailed predictions
- Top 6 altcoins quick predictions

**Sidebar:**
- New "AI Predictions" menu item with Target icon

## Setup Instructions

### Step 1: Deploy Supabase Edge Function

1. Get your Supabase credentials:
   - SUPABASE_URL
   - SUPABASE_ANON_KEY
   - SUPABASE_SERVICE_ROLE_KEY

2. Deploy the edge function:
   ```bash
   # The edge function is ready at:
   # supabase/functions/crypto-predictions/index.ts
   
   # Use the batch_deploy_edge_functions tool with:
   functions:
     - slug: "crypto-predictions"
       file_path: "supabase/functions/crypto-predictions/index.ts"
       type: "normal"
       description: "AI-powered crypto predictions with technical analysis"
   ```

### Step 2: Configure Frontend

Update `src/config/supabase.ts`:
```typescript
export const SUPABASE_URL = 'YOUR_SUPABASE_URL';
export const SUPABASE_ANON_KEY = 'YOUR_SUPABASE_ANON_KEY';
```

### Step 3: Rebuild and Deploy

```bash
cd /workspace/crypto-dashboard
pnpm build
# Deploy the updated build
```

### Step 4: Test the Predictions

Test the edge function:
```bash
curl -X POST 'YOUR_SUPABASE_URL/functions/v1/crypto-predictions' \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer YOUR_SUPABASE_ANON_KEY' \
  -d '{"cryptoId": "bitcoin", "timeframe": "short"}'
```

Expected response structure:
```json
{
  "data": {
    "signal": "BUY" | "SELL" | "HOLD",
    "confidence": 75,
    "priceTarget": 52500.00,
    "currentPrice": 50000.00,
    "support": 48500.00,
    "resistance": 52000.00,
    "riskLevel": "Low" | "Medium" | "High",
    "timeframe": "short",
    "indicators": { ... },
    "signals": [ ... ],
    "patterns": [ ... ],
    "trend": { ... }
  }
}
```

## Features by Timeframe

### Intraday (Fast Trading)
- 1 day historical data
- Best for: Day trading, scalping
- Update frequency: Every 1 minute
- Signals: 15min, 30min, 1hr, 4hr intervals

### Short-term (Swing Trading)
- 7 days historical data
- Best for: Swing trading, weekly positions
- Update frequency: Every 5 minutes
- Signals: 1-7 day predictions

### Long-term (Position Trading)
- 30 days historical data
- Best for: Long-term holds, investment decisions
- Update frequency: Every 10 minutes
- Signals: 1-4 week predictions

## Current Status

✅ **Completed:**
- Edge function with full technical analysis
- Frontend prediction components
- Dashboard integration
- Sidebar navigation
- Build successful

⏳ **Pending:**
- Supabase credentials for deployment
- Edge function deployment
- Frontend configuration update
- End-to-end testing

## Mock Data Fallback

The system currently uses mock prediction data when Supabase is not configured. This allows:
- Testing the UI without backend
- Development without credentials
- Seamless fallback if backend is unavailable

Once Supabase is configured, it will automatically use real predictions.

## Technical Architecture

```
User Request
    ↓
Frontend (React Query)
    ↓
Supabase Edge Function
    ↓
CoinGecko API (fetch price data)
    ↓
Technical Analysis Engine
    ├── RSI Calculation
    ├── MACD Calculation
    ├── Bollinger Bands
    ├── Moving Averages
    ├── Volume Analysis
    ├── Pattern Detection
    └── Trend Analysis
    ↓
Signal Generation
    ├── Buy/Sell/Hold
    ├── Confidence Score
    ├── Price Targets
    └── Risk Assessment
    ↓
Response to Frontend
    ↓
Display in UI
```

## Files Modified/Created

**New Files:**
- `supabase/functions/crypto-predictions/index.ts`
- `src/services/predictionApi.ts`
- `src/components/predictions/PredictionCard.tsx`
- `src/components/predictions/PredictionOverview.tsx`
- `src/components/predictions/QuickPrediction.tsx`
- `src/config/supabase.ts`

**Modified Files:**
- `src/App.tsx` - Added predictions sections and new tab
- `src/components/layout/Sidebar.tsx` - Added AI Predictions menu item

## Next Steps

1. **Provide Supabase Credentials** to deploy the edge function
2. **Deploy Edge Function** using batch_deploy_edge_functions
3. **Update Configuration** in src/config/supabase.ts
4. **Rebuild & Deploy** the frontend
5. **Test** all prediction features
6. **Monitor** prediction accuracy and adjust weights if needed

## Support

If you encounter issues:
1. Check browser console for errors
2. Verify Supabase configuration
3. Test edge function with curl
4. Check network tab for API responses
5. Review edge function logs in Supabase dashboard
