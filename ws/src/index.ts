import { WebSocketServer } from "ws";
import { UserManager } from "./UserManager";

/**
 * WebSocket Server - Real-time data streaming for the exchange
 * 
 * This service provides real-time updates to connected clients:
 * - Live orderbook depth changes
 * - Real-time trade executions
 * - Price ticker updates
 * - Order status updates
 * 
 * Features:
 * - WebSocket-based bidirectional communication
 * - User session management
 * - Subscription-based data streaming
 * - Redis integration for real-time event broadcasting
 */

// Initialize WebSocket server on port 3001
const wss = new WebSocketServer({ port: 3001 });

console.log("WebSocket server starting on port 3001");

// Handle new WebSocket connections
wss.on("connection", (ws) => {
    console.log("New WebSocket connection established");
    
    // Register the new user with the UserManager
    // This handles user session management and message routing
    UserManager.getInstance().addUser(ws);
});

console.log("WebSocket server is running on port 3001");
console.log("Clients can connect to: ws://localhost:3001");

