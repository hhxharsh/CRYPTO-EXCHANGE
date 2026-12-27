import {
  ColorType,
  createChart as createLightWeightChart,
  CrosshairMode,
  ISeriesApi,
  UTCTimestamp,
} from "lightweight-charts";

/**
 * ChartManager - Manages TradingView lightweight charts for displaying candlestick data
 * 
 * This class handles:
 * - Chart initialization with custom styling
 * - Real-time candlestick data updates
 * - Chart cleanup and memory management
 * 
 * Key Features:
 * - Displays OHLC (Open, High, Low, Close) candlestick data
 * - Supports real-time price updates
 * - Handles new candle creation based on time intervals
 * - Automatic chart resizing
 */
export class ChartManager {
  // Core chart components and state
  private candleSeries: ISeriesApi<"Candlestick">;
  private lastUpdateTime: number = 0;
  private chart: any;
  
  // Current candle data structure for tracking OHLC values
  private currentBar: {
    open: number | null;
    high: number | null;
    low: number | null;
    close: number | null;
  } = {
    open: null,
    high: null,
    low: null,
    close: null,
  };

  /**
   * Initialize the chart with configuration and initial data
   * 
   * @param ref - DOM element reference where the chart will be mounted
   * @param initialData - Historical candlestick data for initial chart population
   * @param layout - Theme configuration for chart appearance
   */
  constructor(
    ref: any,
    initialData: any[],
    layout: { background: string; color: string }
  ) {
    // Create the lightweight chart with comprehensive configuration
    const chart = createLightWeightChart(ref, {
      autoSize: true, // Automatically resize chart to container
      overlayPriceScales: {
        ticksVisible: true,
        borderVisible: true,
      },
      crosshair: {
        mode: CrosshairMode.Normal, // Enable crosshair for price/time tracking
      },
      rightPriceScale: {
        visible: true,
        ticksVisible: true,
        entireTextOnly: true, // Show only complete price labels
      },
      grid: {
        horzLines: {
          visible: false, // Hide horizontal grid lines for cleaner look
        },
        vertLines: {
          visible: false, // Hide vertical grid lines for cleaner look
        },
      },
      layout: {
        background: {
          type: ColorType.Solid,
          color: layout.background,
        },
        textColor: "white",
      },
    });
    this.chart = chart;
    
    // Add candlestick series to the chart
    this.candleSeries = chart.addCandlestickSeries();

    // Load initial historical data and convert timestamps
    this.candleSeries.setData(
      initialData.map((data) => ({
        ...data,
        time: (data.timestamp / 1000) as UTCTimestamp, // Convert milliseconds to seconds for lightweight-charts
      }))
    );
  }
  /**
   * Update the chart with new price data
   * 
   * This method handles real-time price updates and manages candle creation.
   * It can either update the current candle or create a new one based on the
   * newCandleInitiated flag.
   * 
   * @param updatedPrice - New price data containing OHLC values and timing info
   */
  public update(updatedPrice: any) {
    // Initialize the update timestamp on first update
    if (!this.lastUpdateTime) {
      this.lastUpdateTime = new Date().getTime();
    }

    // Update the current candle with new price data
    this.candleSeries.update({
      time: (this.lastUpdateTime / 1000) as UTCTimestamp,
      close: updatedPrice.close,
      low: updatedPrice.low,
      high: updatedPrice.high,
      open: updatedPrice.open,
    });

    // If a new candle period has started, update the timestamp
    if (updatedPrice.newCandleInitiated) {
      this.lastUpdateTime = updatedPrice.time;
    }
  }
  
  /**
   * Clean up and destroy the chart instance
   * 
   * This method should be called when the component unmounts to prevent
   * memory leaks and properly dispose of the chart resources.
   */
  public destroy() {
    this.chart.remove();
  }
}
