# Cryptocurrency Exchange Platform

A full-stack cryptocurrency exchange platform built with TypeScript, featuring real-time trading, order matching, and market data streaming.

## Services Description

### 1. **Frontend** (`/frontend`)
- **Technology**: Next.js, React, TypeScript, TailwindCSS
- **Purpose**: User interface for trading, viewing markets, and managing orders
- **Features**: 
  - Real-time candlestick charts using TradingView Lightweight Charts
  - Live orderbook depth visualization
  - Order placement and management
  - Market overview and navigation

### 2. **API** (`/api`)
- **Technology**: Express.js, TypeScript
- **Purpose**: RESTful API gateway for all client requests
- **Features**:
  - Order management endpoints (create, cancel, query)
  - Market data endpoints (depth, trades, klines, tickers)
  - Redis-based communication with trading engine
  - CORS enabled for frontend access

### 3. **Engine** (`/engine`)
- **Technology**: TypeScript, Redis
- **Purpose**: Core trading engine for order matching and execution
- **Features**:
  - High-performance order matching algorithm
  - Balance management and validation
  - Trade execution and settlement
  - Snapshot-based crash recovery
  - Real-time market data broadcasting

### 4. **WebSocket** (`/ws`)
- **Technology**: WebSocket, TypeScript, Redis
- **Purpose**: Real-time data streaming to connected clients
- **Features**:
  - Live orderbook updates
  - Real-time trade notifications
  - Price ticker streaming
  - User session management

### 5. **Database** (`/db`)
- **Technology**: PostgreSQL (TimescaleDB), TypeScript
- **Purpose**: Persistent storage of trade history and market data
- **Features**:
  - Trade data archival
  - Historical price storage
  - Time-series data optimization
  - Market analysis data preparation

### 6. **Market Maker** (`/mm`)
- **Technology**: TypeScript, Axios
- **Purpose**: Automated liquidity provision for testing and demo
- **Features**:
  - Continuous bid/ask order placement
  - Dynamic price adjustment
  - Liquidity depth maintenance
  - Realistic market simulation

## Prerequisites

Before setting up the project, ensure you have the following installed:

- **Node.js** (v18 or higher)
- **npm** or **yarn**
- **Docker** and **Docker Compose**
- **Redis** (via Docker or local installation)
- **PostgreSQL** with TimescaleDB extension (via Docker)

## Installation & Setup

### 1. Clone the Repository
```bash
git clone <repository-url>
cd exchange
```

### 2. Start Infrastructure Services
```bash
# Start Redis and TimescaleDB using Docker Compose
cd docker
docker-compose up -d

# Verify services are running
docker ps
```

### 3. Install Dependencies
Install dependencies for all services:

```bash
# API Service
cd api
npm install

# Engine Service  
cd ../engine
npm install

# WebSocket Service
cd ../ws
npm install

# Database Service
cd ../db
npm install

# Market Maker
cd ../mm
npm install

# Frontend
cd ../frontend
npm install
```

### 4. Database Setup

#### Configure Database Connection
Update the database connection details in `/db/src/index.ts`:

```typescript
const pgClient = new Client({
    user: 'your_user',
    host: 'localhost', 
    database: 'my_database',
    password: 'your_password',
    port: 5432,
});
```

Or use environment variables:
```bash
export DB_USER=your_user
export DB_PASSWORD=your_password
export DB_NAME=my_database
export DB_HOST=localhost
export DB_PORT=5432
```

#### Create Database Schema
Connect to your PostgreSQL database and create the required tables:

```sql
-- Connect to your database
\c my_database;

-- Enable TimescaleDB extension
CREATE EXTENSION IF NOT EXISTS timescaledb CASCADE;

-- Create price data table
CREATE TABLE tata_prices (
    time TIMESTAMPTZ NOT NULL,
    price NUMERIC NOT NULL
);

-- Convert to hypertable for time-series optimization
SELECT create_hypertable('tata_prices', 'time');

-- Create additional indexes for better query performance
CREATE INDEX ON tata_prices (time DESC);
```

### 5. Build All Services
```bash
# Build each service (run from project root)
cd api && npm run build
cd ../engine && npm run build  
cd ../ws && npm run build
cd ../db && npm run build
cd ../mm && npm run build
cd ../frontend && npm run build
```

## Running the Platform

The services should be started in the following order:

### 1. Start Infrastructure (if not already running)
```bash
cd docker
docker-compose up -d
```

### 2. Start Core Services

#### Terminal 1 - API Service
```bash
cd api
npm run dev
# API will be available at http://localhost:3000
```

#### Terminal 2 - Trading Engine
```bash
cd engine
npm run dev
# Engine will start processing orders from Redis queue
```

#### Terminal 3 - WebSocket Service
```bash
cd ws
npm run dev
# WebSocket server will be available at ws://localhost:3001
```

#### Terminal 4 - Database Service
```bash
cd db
npm run dev
# Database processor will start consuming trade data
```

#### Terminal 5 - Frontend
```bash
cd frontend
npm run dev
# Frontend will be available at http://localhost:3000
```

#### Terminal 6 - Market Maker (Optional)
```bash
cd mm
npm run dev
# Market maker bot will start providing liquidity
```

## 🔧 Configuration

### Environment Variables

Create `.env` files in each service directory as needed:

#### Database Service (`.env`)
```bash
DB_USER=your_user
DB_PASSWORD=your_password
DB_NAME=my_database
DB_HOST=localhost
DB_PORT=5432
REDIS_URL=redis://localhost:6379
```

#### Engine Service (`.env`)
```bash
WITH_SNAPSHOT=true
REDIS_URL=redis://localhost:6379
```

### API Endpoints

The API provides the following endpoints:

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/v1/order` | Create a new order |
| DELETE | `/api/v1/order` | Cancel an existing order |
| GET | `/api/v1/order/open` | Get user's open orders |
| GET | `/api/v1/depth` | Get orderbook depth |
| GET | `/api/v1/trades` | Get recent trades |
| GET | `/api/v1/klines` | Get candlestick data |
| GET | `/api/v1/tickers` | Get market tickers |

### WebSocket Events

The WebSocket server streams the following events:

- **depth_update**: Real-time orderbook changes
- **trade**: New trade executions
- **ticker**: Price and volume updates
- **order_update**: Order status changes

## Testing

### 1. Unit Tests
```bash
# Run tests for the engine (example)
cd engine
npm test
```

### 2. Manual Testing
1. Start all services as described above
2. Open the frontend at `http://localhost:3000`
3. Navigate to a trading pair (e.g., TATA_INR)
4. Place buy/sell orders and observe real-time updates

### 3. API Testing
```bash
# Create an order
curl -X POST http://localhost:3000/api/v1/order \
  -H "Content-Type: application/json" \
  -d '{
    "market": "TATA_INR",
    "price": "1000",
    "quantity": "1", 
    "side": "buy",
    "userId": "1"
  }'

# Get orderbook depth
curl http://localhost:3000/api/v1/depth?symbol=TATA_INR
```

## Important Notes

### Security Considerations
- This is a **development/demo platform** - not production ready
- No authentication/authorization implemented
- No rate limiting or DDoS protection
- User balances are hardcoded for testing
- No SSL/TLS encryption

### Performance Considerations
- Single-threaded order matching (suitable for demo/testing)
- In-memory order storage with periodic snapshots
- Redis used for inter-service communication
- TimescaleDB for efficient time-series data storage

### Known Issues & TODOs
1. **Floating Point Precision**: Replace float arithmetic with decimal library
2. **Self-Trade Prevention**: Add logic to prevent users trading with themselves  
3. **Balance Validation**: Improve balance checking and error handling
4. **Authentication**: Add user authentication and session management
5. **Order Types**: Support market orders, stop orders, etc.
6. **Volume Tracking**: Add volume data to database schema
7. **Error Handling**: Improve error handling and logging across services

## 🔧 Troubleshooting

### Common Issues

1. **Redis Connection Errors**
   ```bash
   # Check if Redis is running
   docker ps | grep redis
   
   # Restart Redis if needed
   cd docker && docker-compose restart redis
   ```

2. **Database Connection Errors**
   ```bash
   # Check PostgreSQL status
   docker ps | grep timescale
   
   # Check database logs
   docker-compose logs timescaledb
   ```

3. **Port Conflicts**
   - API: 3000
   - WebSocket: 3001  
   - Redis: 6379
   - PostgreSQL: 5432
   
   Make sure these ports are available or update the configuration.

4. **Build Errors**
   ```bash
   # Clean build artifacts and rebuild
   rm -rf dist/
   npm run build
   ```

### Debugging Tips

1. **Check Service Logs**: Each service outputs detailed logs to the console
2. **Redis Monitoring**: Use `redis-cli monitor` to see message queue activity
3. **Database Queries**: Connect to PostgreSQL to verify data persistence
4. **Network Tab**: Use browser dev tools to inspect API calls and WebSocket messages

##  Development Guide

### Adding New Features

1. **New Trading Pairs**: Add orderbooks in `Engine.ts` constructor
2. **New Order Types**: Extend the order matching logic in `Orderbook.ts`
3. **Additional Endpoints**: Create new route files in `/api/src/routes/`
4. **Frontend Components**: Add React components in `/frontend/app/components/`


---
