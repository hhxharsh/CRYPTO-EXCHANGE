import { createClient, } from "redis";
import { Engine } from "./trade/Engine";

/**
 * Engine Service Entry Point
 * 
 * This service runs the core trading engine that processes all orders.
 * It continuously polls Redis for new messages from the API service
 * and processes them through the Engine class.
 * 
 * Architecture:
 * - Single-threaded order processing ensures consistent state
 * - Redis-based message queue for API communication
 * - Snapshot-based persistence for crash recovery
 */

async function main() {
    const engine = new Engine(); 
    const redisClient = createClient();
    await redisClient.connect();
    console.log("connected to redis");

    // Main processing loop - polls Redis for new messages
    while (true) {
        const response = await redisClient.rPop("messages" as string)
        if (!response) {
            // No message available, add small delay to prevent busy waiting
            await new Promise(resolve => setTimeout(resolve, 1));
        } else {
            // Process the trading message
            engine.process(JSON.parse(response));
        }        
    }
}

main();