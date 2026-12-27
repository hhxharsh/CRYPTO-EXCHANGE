import { BASE_CURRENCY } from "./Engine";

/**
 * Order interface - Represents a single buy or sell order
 */
export interface Order {
    price: number;      // Price per unit
    quantity: number;   // Total quantity of the order
    orderId: string;    // Unique identifier for the order
    filled: number;     // Quantity already filled/executed
    side: "buy" | "sell"; // Order direction
    userId: string;     // User who placed the order
}

/**
 * Fill interface - Represents a trade execution between two orders
 */
export interface Fill {
    price: string;      // Execution price
    qty: number;        // Quantity traded
    tradeId: number;    // Unique trade identifier
    otherUserId: string; // Counterparty user ID
    markerOrderId: string; // Order ID that was matched against
}

/**
 * Orderbook - Core order matching engine for a trading pair
 * 
 * This class manages buy and sell orders for a specific trading pair and implements
 * the order matching algorithm. It maintains separate arrays for bids (buy orders)
 * and asks (sell orders), sorted by price priority.
 * 
 * Key Features:
 * - Price-time priority matching algorithm
 * - Partial fill support
 * - Real-time depth calculation
 * - Trade history tracking
 * - Snapshot support for persistence
 * 
 * Matching Rules:
 * - Bids sorted by price descending (highest price first)
 * - Asks sorted by price ascending (lowest price first)
 * - Orders match when bid price >= ask price
 * - Partial fills are supported
 * - Completed orders are automatically removed
 */
export class Orderbook {
    bids: Order[];               // Buy orders (sorted by price desc)
    asks: Order[];               // Sell orders (sorted by price asc)
    baseAsset: string;           // Base asset (e.g., "TATA")
    quoteAsset: string = BASE_CURRENCY; // Quote asset (e.g., "INR")
    lastTradeId: number;         // Counter for unique trade IDs
    currentPrice: number;        // Last traded price

    /**
     * Initialize a new orderbook for a trading pair
     * 
     * @param baseAsset - The base asset symbol (e.g., "TATA")
     * @param bids - Existing buy orders (for snapshot recovery)
     * @param asks - Existing sell orders (for snapshot recovery)
     * @param lastTradeId - Last trade ID (for snapshot recovery)
     * @param currentPrice - Current market price (for snapshot recovery)
     */
    constructor(baseAsset: string, bids: Order[], asks: Order[], lastTradeId: number, currentPrice: number) {
        this.bids = bids;
        this.asks = asks;
        this.baseAsset = baseAsset;
        this.lastTradeId = lastTradeId || 0;
        this.currentPrice = currentPrice || 0;
        this.sortOrders();
    }

    /**
     * Get the trading pair ticker symbol
     * @returns Trading pair in format "BASE_QUOTE" (e.g., "TATA_INR")
     */
        private sortOrders() {
        this.bids.sort((a, b) => b.price - a.price); // highest bid pehle
        this.asks.sort((a, b) => a.price - b.price); // lowest ask pehle
    }
    ticker() {
        return `${this.baseAsset}_${this.quoteAsset}`;
    }

    /**
     * Create a snapshot of current orderbook state for persistence
     * @returns Serializable orderbook state
     */
    getSnapshot() {
        return {
            baseAsset: this.baseAsset,
            bids: this.bids,
            asks: this.asks,
            lastTradeId: this.lastTradeId,
            currentPrice: this.currentPrice
        }
    }

    // TODO: Add self trade prevention to prevent users trading with themselves
    addOrder(order: Order): {
        executedQty: number,
        fills: Fill[]
    } {
        if (order.side === "buy") {
            const {executedQty, fills} = this.matchBid(order); 
            order.filled = executedQty;
            if (executedQty === order.quantity) {
                return {
                    executedQty,
                    fills
                }
            }
            this.bids.push(order);
            this.sortOrders();
            return {
                executedQty,
                fills
            }
        } else {
            const {executedQty, fills} = this.matchAsk(order);
            order.filled = executedQty;
            if (executedQty === order.quantity) {
                return {
                    executedQty,
                    fills
                }
            }
            this.asks.push(order);
            this.sortOrders();
            return {
                executedQty,
                fills
            }
        }
    }

    matchBid(order: Order): {fills: Fill[], executedQty: number} {
        const fills: Fill[] = [];
        let executedQty = 0;

        for (let i = 0; i < this.asks.length; i++) {
            if (this.asks[i].price <= order.price && executedQty < order.quantity) {
                const filledQty = Math.min((order.quantity - executedQty), this.asks[i].quantity);
                executedQty += filledQty;
                this.asks[i].filled += filledQty;
                fills.push({
                    price: this.asks[i].price.toString(),
                    qty: filledQty,
                    tradeId: this.lastTradeId++,
                    otherUserId: this.asks[i].userId,
                    markerOrderId: this.asks[i].orderId
                });
            }
        }
        for (let i = 0; i < this.asks.length; i++) {
            if (this.asks[i].filled === this.asks[i].quantity) {
                this.asks.splice(i, 1);
                i--;
            }
        }
        return {
            fills,
            executedQty
        };
    }

    matchAsk(order: Order): {fills: Fill[], executedQty: number} {
        const fills: Fill[] = [];
        let executedQty = 0;
        
        for (let i = 0; i < this.bids.length; i++) {
            if (this.bids[i].price >= order.price && executedQty < order.quantity) {
                const amountRemaining = Math.min(order.quantity - executedQty, this.bids[i].quantity);
                executedQty += amountRemaining;
                this.bids[i].filled += amountRemaining;
                fills.push({
                    price: this.bids[i].price.toString(),
                    qty: amountRemaining,
                    tradeId: this.lastTradeId++,
                    otherUserId: this.bids[i].userId,
                    markerOrderId: this.bids[i].orderId
                });
            }
        }
        for (let i = 0; i < this.bids.length; i++) {
            if (this.bids[i].filled === this.bids[i].quantity) {
                this.bids.splice(i, 1);
                i--;
            }
        }
        return {
            fills,
            executedQty
        };
    }

    //TODO: Can you make this faster? Can you compute this during order matches?
    getDepth() {
        const bids: [string, string][] = [];
        const asks: [string, string][] = [];

        const bidsObj: {[key: string]: number} = {};
        const asksObj: {[key: string]: number} = {};

        for (let i = 0; i < this.bids.length; i++) {
            const order = this.bids[i];
            if (!bidsObj[order.price]) {
                bidsObj[order.price] = 0;
            }
            bidsObj[order.price] += order.quantity-order.filled;
        }

        for (let i = 0; i < this.asks.length; i++) {
            const order = this.asks[i];
            if (!asksObj[order.price]) {
                asksObj[order.price] = 0;
            }
            asksObj[order.price] += order.quantity-order.filled;
        }

        for (const price in bidsObj) {
            bids.push([price, bidsObj[price].toString()]);
        }

        for (const price in asksObj) {
            asks.push([price, asksObj[price].toString()]);
        }
                bids.sort((a, b) => Number(b[0]) - Number(a[0]));
        asks.sort((a, b) => Number(a[0]) - Number(b[0]));
        return {
            bids,
            asks
        };
    }

    getOpenOrders(userId: string): Order[] {
        const asks = this.asks.filter(x => x.userId === userId);
        const bids = this.bids.filter(x => x.userId === userId);
        return [...asks, ...bids];
    }

    cancelBid(order: Order) {
        const index = this.bids.findIndex(x => x.orderId === order.orderId);
        if (index !== -1) {
            const price = this.bids[index].price;
            this.bids.splice(index, 1);
            return price
        }
    }

    cancelAsk(order: Order) {
        const index = this.asks.findIndex(x => x.orderId === order.orderId);
        if (index !== -1) {
            const price = this.asks[index].price;
            this.asks.splice(index, 1);
            return price
        }
    }

}
