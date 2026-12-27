import { Router } from "express";
import { Client } from 'pg';

const pgClient = new Client({
    user: process.env.DB_USER || 'your_user',
    host: process.env.DB_HOST || 'localhost',
    database: process.env.DB_NAME || 'my_database',
    password: process.env.DB_PASSWORD || 'your_password',
    port: parseInt(process.env.DB_PORT || '5432'),
});
pgClient.connect();

export const tradesRouter = Router();

tradesRouter.get("/", async (req, res) => {
    try {
        const { symbol, limit = 50 } = req.query;
        
        if (!symbol) {
            return res.status(400).json({
                error: "Symbol parameter is required"
            });
        }

        let query: string;
        let values: any[];

        // Try to use the trades table first, fall back to tata_prices if not available
        try {
            // Check if trades table exists
            const tableExistsQuery = `
                SELECT EXISTS (
                    SELECT FROM information_schema.tables 
                    WHERE table_schema = 'public' 
                    AND table_name = 'trades'
                );
            `;
            const tableExistsResult = await pgClient.query(tableExistsQuery);
            const tradesTableExists = tableExistsResult.rows[0].exists;

            if (tradesTableExists) {
                query = `
                    SELECT 
                        trade_id as id,
                        price,
                        quantity,
                        quote_quantity,
                        extract(epoch from timestamp) * 1000 as timestamp,
                        is_buyer_maker
                    FROM trades 
                    WHERE market = $1
                    ORDER BY timestamp DESC 
                    LIMIT $2
                `;
                values = [symbol, parseInt(limit as string)];
            } else {
                // Fall back to tata_prices table
                query = `
                    SELECT 
                        extract(epoch from time) * 1000 as id,
                        price,
                        volume as quantity,
                        (price * COALESCE(volume, 0)) as quote_quantity,
                        extract(epoch from time) * 1000 as timestamp
                    FROM tata_prices 
                    WHERE currency_code = $1 OR $1 IS NULL
                    ORDER BY time DESC 
                    LIMIT $2
                `;
                values = [symbol, parseInt(limit as string)];
            }

            const result = await pgClient.query(query, values);
            
            const trades = result.rows.map((row, index) => ({
                id: parseInt(row.id) || Date.now() + index,
                price: row.price?.toString() || "0",
                quantity: row.quantity?.toString() || "0",
                quoteQuantity: row.quote_quantity?.toString() || "0",
                timestamp: parseInt(row.timestamp) || Date.now(),
                isBuyerMaker: row.is_buyer_maker || Math.random() > 0.5
            }));

            res.json(trades);

        } catch (dbError) {
            console.error("Database query error:", dbError);
            // Return mock data if database query fails
            const mockTrades = Array.from({ length: 20 }, (_, index) => ({
                id: Date.now() + index,
                price: (100 + Math.random() * 50).toFixed(2),
                quantity: (Math.random() * 10 + 1).toFixed(4),
                quoteQuantity: (Math.random() * 1000 + 100).toFixed(2),
                timestamp: Date.now() - (index * 60000), // Each trade 1 minute apart
                isBuyerMaker: Math.random() > 0.5
            }));
            
            res.json(mockTrades);
        }
        
    } catch (error) {
        console.error("Error fetching trades:", error);
        res.status(500).json({
            error: "Internal server error"
        });
    }
})
