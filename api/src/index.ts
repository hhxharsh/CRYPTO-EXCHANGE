import express from "express";
import cors from "cors";
import { orderRouter } from "./routes/order";
import { depthRouter } from "./routes/depth";
import { tradesRouter } from "./routes/trades";
import { klineRouter } from "./routes/kline";
import { tickersRouter } from "./routes/ticker";

/**
 * API Server - RESTful API for the exchange platform
 * 
 * This service provides HTTP endpoints for:
 * - Order management (create, cancel, query orders)
 * - Market data (depth, trades, candlestick data)
 * - Ticker information
 * 
 * Architecture:
 * - Redis-based communication with trading engine
 * - Modular route structure for maintainability
 */

const app = express();

// Middleware setup
app.use(cors()); 
app.use(express.json()); 

app.use("/api/v1/order", orderRouter);    // Order management endpoints
app.use("/api/v1/depth", depthRouter);    // Orderbook depth data
app.use("/api/v1/trades", tradesRouter);  // Recent trades data
app.use("/api/v1/klines", klineRouter);   // Candlestick/OHLC data
app.use("/api/v1/tickers", tickersRouter); // Market ticker information

// Start the server
app.listen(3000, () => {
    console.log("API Server is running on port 3000");
    console.log("Available endpoints:");
    console.log("- POST   /api/v1/order     - Create new order");
    console.log("- DELETE /api/v1/order     - Cancel order");
    console.log("- GET    /api/v1/order/open - Get open orders");
    console.log("- GET    /api/v1/depth     - Get orderbook depth");
    console.log("- GET    /api/v1/trades    - Get recent trades");
    console.log("- GET    /api/v1/klines    - Get candlestick data");
    console.log("- GET    /api/v1/tickers   - Get market tickers");
});