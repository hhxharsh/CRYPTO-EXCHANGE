
import { Router } from "express";
import { RedisManager } from "../RedisManager";
import { GET_DEPTH } from "../types";

export const depthRouter = Router();

// Generate mock orderbook data
function generateMockDepth() {
    const basePrice = 100;
    const bids = [];
    const asks = [];
    
    // Generate 10 bid levels (buy orders below current price)
    for (let i = 0; i < 10; i++) {
        const price = (basePrice - (i + 1) * 0.5).toFixed(2);
        const quantity = (Math.random() * 10 + 1).toFixed(4);
        bids.push([price, quantity]);
    }
    
    // Generate 10 ask levels (sell orders above current price)
    for (let i = 0; i < 10; i++) {
        const price = (basePrice + (i + 1) * 0.5).toFixed(2);
        const quantity = (Math.random() * 10 + 1).toFixed(4);
        asks.push([price, quantity]);
    }
    
    return {
        bids,
        asks,
        lastUpdateId: Date.now().toString()
    };
}

depthRouter.get("/", async (req, res) => {
    const { symbol } = req.query;
    
    try {
        const response = await RedisManager.getInstance().sendAndAwait({
            type: GET_DEPTH,
            data: {
                market: symbol as string
            }
        });
        res.json(response.payload);
    } catch (error) {
        console.error("Error fetching depth from Redis:", error);
        // Return mock data if Redis is not available
        const mockDepth = generateMockDepth();
        res.json(mockDepth);
    }
});
