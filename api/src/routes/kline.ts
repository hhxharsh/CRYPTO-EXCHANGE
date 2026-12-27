import { Router } from "express";

export const klineRouter = Router();

// Generate mock candlestick data for development
function generateMockKlines(startTime: number, endTime: number, interval: string): any[] {
    const klines = [];
    let currentTime = startTime;
    let price = 100; // Starting price
    
    // Determine interval in seconds
    let intervalSeconds = 3600; // 1 hour default
    if (interval === '1m') intervalSeconds = 60;
    if (interval === '1h') intervalSeconds = 3600;
    if (interval === '1w') intervalSeconds = 604800; // 7 days
    
    while (currentTime < endTime) {
        const nextTime = currentTime + intervalSeconds;
        
        // Generate realistic OHLC data with some volatility
        const open = price;
        const volatility = 0.02; // 2% volatility
        const change = (Math.random() - 0.5) * volatility * price;
        
        const high = Math.max(open, open + Math.abs(change) + Math.random() * price * 0.01);
        const low = Math.min(open, open - Math.abs(change) - Math.random() * price * 0.01);
        const close = open + change;
        
        price = close; // Update price for next candle
        
        klines.push({
            open: open.toFixed(2),
            high: high.toFixed(2),
            low: low.toFixed(2),
            close: close.toFixed(2),
            volume: (Math.random() * 1000 + 100).toFixed(2),
            quoteVolume: (Math.random() * 100000 + 10000).toFixed(2),
            start: new Date(currentTime * 1000).toISOString(),
            end: new Date(nextTime * 1000).toISOString(),
            trades: Math.floor(Math.random() * 100 + 10).toString(),
        });
        
        currentTime = nextTime;
    }
    
    return klines;
}

klineRouter.get("/", async (req, res) => {
    try {
        const { symbol, interval = '1h', startTime, endTime } = req.query;
        
        if (!symbol) {
            return res.status(400).json({ error: "Symbol parameter is required" });
        }
        
        if (!startTime || !endTime) {
            return res.status(400).json({ error: "startTime and endTime parameters are required" });
        }
        
        console.log(`Generating mock klines for ${symbol}, interval: ${interval}, from: ${startTime} to: ${endTime}`);
        
        // Generate mock kline data
        const mockKlines = generateMockKlines(
            parseInt(startTime as string), 
            parseInt(endTime as string), 
            interval as string
        );
        
        console.log(`Generated ${mockKlines.length} candles`);
        res.json(mockKlines);
        
    } catch (error) {
        console.error("Error generating klines:", error);
        res.status(500).json({ error: "Internal server error" });
    }
});