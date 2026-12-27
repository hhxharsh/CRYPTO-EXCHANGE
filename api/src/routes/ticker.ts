
import { Router } from "express";

export const tickersRouter = Router();

// Mock ticker data for development
const mockTickers = [
    {
        symbol: "TATA_INR",
        firstPrice: "100.00",
        high: "150.00",
        lastPrice: "125.50",
        low: "95.00",
        priceChange: "25.50",
        priceChangePercent: "25.50",
        quoteVolume: "1000000",
        trades: "500",
        volume: "10000"
    },
    {
        symbol: "SOL_USDC",
        firstPrice: "80.00",
        high: "95.00",
        lastPrice: "87.25",
        low: "79.50",
        priceChange: "7.25",
        priceChangePercent: "9.06",
        quoteVolume: "2500000",
        trades: "1250",
        volume: "28000"
    },
    {
        symbol: "BTC_USDT",
        firstPrice: "45000.00",
        high: "48000.00",
        lastPrice: "46500.00",
        low: "44500.00",
        priceChange: "1500.00",
        priceChangePercent: "3.33",
        quoteVolume: "10000000",
        trades: "2500",
        volume: "215"
    }
];

tickersRouter.get("/", async (req, res) => {    
    // TODO: Replace with actual database query
    // For now, return mock data
    res.json(mockTickers);
});