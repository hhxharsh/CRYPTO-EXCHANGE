import axios from "axios";

/**
 * Market Maker Bot - Provides liquidity to the exchange
 * 
 * This bot continuously:
 * - Maintains a spread of buy/sell orders around current market price
 * - Cancels stale orders that are too far from market price
 * - Adds new orders to maintain target liquidity levels
 * - Simulates realistic market depth for testing and demo purposes
 * 
 * Configuration:
 * - Maintains 15 bid orders and 15 ask orders
 * - Operates on TATA_INR market
 * - Uses user ID "5" (ensure this user has sufficient balance)
 * - Price ranges around 1000 INR with small random variations
 */

const BASE_URL = "http://localhost:3000";
const TOTAL_BIDS = 15;    // Target number of buy orders to maintain
const TOTAL_ASK = 15;     // Target number of sell orders to maintain  
const MARKET = "TATA_INR"; // Trading pair to provide liquidity for
const USER_ID = "5";      // Market maker user ID (ensure sufficient balance)

/**
 * Main market making loop
 * 
 * Continuously maintains market liquidity by:
 * 1. Determining current market price (with random walk)
 * 2. Canceling orders too far from current price
 * 3. Adding new orders to maintain target depth
 */
async function main() {
    // Generate current market price with random walk around 1000
    const price = 1000 + Math.random() * 10;
    
    // Get all current open orders for this market maker
    const openOrders = await axios.get(`${BASE_URL}/api/v1/order/open?userId=${USER_ID}&market=${MARKET}`);

    // Count existing orders by side
    const totalBids = openOrders.data.filter((o: any) => o.side === "buy").length;
    const totalAsks = openOrders.data.filter((o: any) => o.side === "sell").length;

    // Cancel orders that are too far from current market price
    const cancelledBids = await cancelBidsMoreThan(openOrders.data, price);
    const cancelledAsks = await cancelAsksLessThan(openOrders.data, price);

    // Calculate how many new orders we need to add
    let bidsToAdd = TOTAL_BIDS - totalBids - cancelledBids;
    let asksToAdd = TOTAL_ASK - totalAsks - cancelledAsks;

    // Add new orders to reach target depth
    while(bidsToAdd > 0 || asksToAdd > 0) {
        if (bidsToAdd > 0) {
            // Add buy order slightly below market price
            await axios.post(`${BASE_URL}/api/v1/order`, {
                market: MARKET,
                price: (price - Math.random() * 1).toFixed(1).toString(),
                quantity: "1",
                side: "buy",
                userId: USER_ID
            });
            bidsToAdd--;
        }
        if (asksToAdd > 0) {
            // Add sell order slightly above market price
            await axios.post(`${BASE_URL}/api/v1/order`, {
                market: MARKET,
                price: (price + Math.random() * 1).toFixed(1).toString(),
                quantity: "1",
                side: "sell",
                userId: USER_ID
            });
            asksToAdd--;
        }
    }

    // Wait 1 second before next iteration
    await new Promise(resolve => setTimeout(resolve, 1000));

    // Recursive call to continue market making
    main();
}

/**
 * Cancel buy orders that are priced too high or randomly selected for refreshing
 * 
 * @param openOrders - Array of current open orders
 * @param price - Current market price reference
 * @returns Number of orders cancelled
 */
async function cancelBidsMoreThan(openOrders: any[], price: number) {
    let promises: any[] = [];
    openOrders.map(o => {
        if (o.side === "buy" && (o.price > price || Math.random() < 0.1)) {
            promises.push(axios.delete(`${BASE_URL}/api/v1/order`, {
                data: {
                    orderId: o.orderId,
                    market: MARKET
                }
            }));
        }
    });
    await Promise.all(promises);
    return promises.length;
}

/**
 * Cancel sell orders that are priced too low or randomly selected for refreshing
 * 
 * @param openOrders - Array of current open orders
 * @param price - Current market price reference  
 * @returns Number of orders cancelled
 */
async function cancelAsksLessThan(openOrders: any[], price: number) {
    let promises: any[] = [];
    openOrders.map(o => {
        if (o.side === "sell" && (o.price < price || Math.random() < 0.5)) {
            promises.push(axios.delete(`${BASE_URL}/api/v1/order`, {
                data: {
                    orderId: o.orderId,
                    market: MARKET
                }
            }));
        }
    });

    await Promise.all(promises);
    return promises.length;
}

// Start the market maker bot
main();