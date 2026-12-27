import { useEffect, useRef } from "react";
import { ChartManager } from "../utils/ChartManager";
import { getKlines } from "../utils/httpClient";
import { KLine } from "../utils/types";

/**
 * TradeView Component - Displays interactive trading charts
 * 
 * This component renders TradingView-style candlestick charts for market analysis:
 * - Fetches historical kline (candlestick) data from the API
 * - Displays OHLC price data with interactive crosshairs
 * - Automatically refreshes when market changes
 * - Handles chart cleanup to prevent memory leaks
 * 
 * Features:
 * - 1-hour candlestick intervals
 * - 7-day historical data window
 * - Dark theme optimized for trading
 * - Responsive design
 */
export function TradeView({
  market,
}: {
  market: string;
}) {
  // React refs for DOM manipulation and chart management
  const chartRef = useRef<HTMLDivElement>(null);         // Chart container DOM element
  const chartManagerRef = useRef<ChartManager>(null);    // Chart instance manager

  useEffect(() => {
    /**
     * Initialize the trading chart with historical data
     * 
     * Process:
     * 1. Fetch 7 days of 1-hour kline data from API
     * 2. Transform data format for lightweight-charts library
     * 3. Create new chart instance with dark theme
     * 4. Clean up previous chart instance to prevent memory leaks
     */
    const init = async () => {
      let klineData: KLine[] = [];
      
      try {
        // Fetch historical kline data (last 7 days, 1-hour intervals)
        const endTime = Math.floor(new Date().getTime() / 1000);
        const startTime = Math.floor((new Date().getTime() - 1000 * 60 * 60 * 24 * 7) / 1000);
        
        klineData = await getKlines(market, "1h", startTime, endTime); 
      } catch (e) { 
        console.error("Failed to fetch kline data:", e);
      }

      if (chartRef.current) {
        // Clean up existing chart instance to prevent memory leaks
        if (chartManagerRef.current) {
          chartManagerRef.current.destroy();
        }
        
        console.log("Initializing chart with", klineData.length, "candles");
        
        // Transform kline data to chart format and sort chronologically
        const chartData = klineData?.map((x) => ({
          close: parseFloat(x.close),
          high: parseFloat(x.high),
          low: parseFloat(x.low),
          open: parseFloat(x.open),
          timestamp: new Date(x.end), 
        })).sort((x, y) => (x.timestamp < y.timestamp ? -1 : 1)) || [];
        
        // Create new chart instance with dark theme
        const chartManager = new ChartManager(
          chartRef.current,
          chartData,
          {
            background: "#0e0f14", 
            color: "white",
          }
        );
        
        // Store chart manager reference for cleanup
        //@ts-ignore
        chartManagerRef.current = chartManager;
      }
    };
    
    init();
  }, [market, chartRef]); // Re-initialize when market changes

  return (
    <>
      <div ref={chartRef} style={{ height: "520px", width: "100%", marginTop: 4 }}></div>
    </>
  );
}
