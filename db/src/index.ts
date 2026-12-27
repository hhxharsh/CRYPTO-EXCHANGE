import 'dotenv/config';

import { Client } from 'pg';
import { createClient } from 'redis';  
import { DbMessage } from './types';

/**
 * Database Service - Handles persistent storage of trade data
 * 
 * This service:
 * - Listens to trade events from Redis
 * - Stores trade data in TimescaleDB (PostgreSQL)
 * - Maintains historical price and volume data
 */

// PostgreSQL client configuration - UPDATE THESE VALUES
const pgClient = new Client({
    user: process.env.DB_USER || 'your_user',
    host: process.env.DB_HOST || 'localhost',
    database: process.env.DB_NAME || 'my_database', 
    password: process.env.DB_PASSWORD || 'your_password',
    port: parseInt(process.env.DB_PORT || '5432'),
});
pgClient.connect()
    .then(() => console.log("Connected to PostgreSQL"))
    .catch(err => console.error("PostgreSQL connection error:", err));
/**
 * Main database processing loop
 * 
 * Continuously processes trade data from Redis queue and stores it in PostgreSQL.
 * This enables historical analysis, charting, and market data queries.
 */
async function main() {
    const redisClient = createClient();
    await redisClient.connect();
    console.log("connected to redis");

    while (true) {
        const response = await redisClient.rPop("db_processor" as string)
        if (!response) {
            // No message available, add small delay to prevent busy waiting
            await new Promise(resolve => setTimeout(resolve, 100));
        } else {
            const data: DbMessage = JSON.parse(response);
            if (data.type === "TRADE_ADDED") {
                console.log("adding trade data to database");
                console.log(data);
                
                const price = data.data.price;
                const quantity = data.data.quantity;
                const quoteQuantity = data.data.quoteQuantity;
                const timestamp = new Date(data.data.timestamp);
                const tradeId = data.data.id;
                const market = data.data.market;
                const isBuyerMaker = data.data.isBuyerMaker;
                
                try {
                    // Insert into trades table if it exists
                    const tradesQuery = `
                        INSERT INTO trades (trade_id, market, price, quantity, quote_quantity, timestamp, is_buyer_maker) 
                        VALUES ($1, $2, $3, $4, $5, $6, $7)
                        ON CONFLICT (trade_id) DO NOTHING
                    `;
                    const tradesValues = [tradeId, market, price, quantity, quoteQuantity, timestamp, isBuyerMaker];
                    
                    try {
                        await pgClient.query(tradesQuery, tradesValues);
                        console.log("Trade data inserted into trades table");
                    } catch (tradesError) {
                        console.log("Trades table might not exist, using legacy tata_prices table");
                        
                        // Fall back to legacy tata_prices table
                        const legacyQuery = 'INSERT INTO tata_prices (time, price, volume, currency_code) VALUES ($1, $2, $3, $4)';
                        const legacyValues = [timestamp, price, quantity, market];
                        await pgClient.query(legacyQuery, legacyValues);
                        console.log("Trade data inserted into tata_prices table");
                    }
                    
                } catch (error) {
                    console.error("Error inserting trade data:", error);
                }
            }
        }
    }
}

main();