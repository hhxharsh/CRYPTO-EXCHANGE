
CREATE TABLE IF NOT EXISTS trades (
    id SERIAL PRIMARY KEY,
    trade_id VARCHAR(50) UNIQUE NOT NULL,
    market VARCHAR(20) NOT NULL,
    price DECIMAL(18, 8) NOT NULL,
    quantity DECIMAL(18, 8) NOT NULL,
    quote_quantity DECIMAL(18, 8) NOT NULL,
    timestamp TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    is_buyer_maker BOOLEAN NOT NULL DEFAULT false,
    buyer_order_id VARCHAR(50),
    seller_order_id VARCHAR(50),
    maker_fee DECIMAL(10, 8) DEFAULT 0,
    taker_fee DECIMAL(10, 8) DEFAULT 0
);

CREATE INDEX IF NOT EXISTS idx_trades_market_timestamp ON trades(market, timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_trades_timestamp ON trades(timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_trades_trade_id ON trades(trade_id);

-- Create a hypertable for time-series optimization (if using TimescaleDB)
-- SELECT create_hypertable('trades', 'timestamp', if_not_exists => TRUE);
