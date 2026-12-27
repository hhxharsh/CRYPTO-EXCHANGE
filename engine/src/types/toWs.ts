
export type TickerUpdateMessage = {
    stream: string, // e.g -> btcusdt@ticker
    data: {
        c?: string  // closed price
        h?: string  // high price
        l?: string  // low price
        v?: string  // volume of base Asset e.g-> total BTC traded
        V?: string  // volume of quote asset e.g -> total USDT traded
        s?: string  // Symbol e.g-> BTC_USDT
        id: number  // MessageId
        e: "ticker" // Event type always "ticker" 
    }
}

export type DepthUpdateMessage = {
    stream: string
    data: {
        b?: [string, string][]  // bids(buy)
        a?: [string, string][]  // asks(sell)
        e: "depth"              // event type always depth (orderbook)         
    }
}

export type TradeAddedMessage = {
    stream: string
    data: {
        e: "trade"
        t: number   // Traded time 
        m: boolean  // is buyer the market maker 
        p: string   // price at which trade happened    
        q: string   // quantity traded
        s: string   // Symbol
    }
}

export type WsMessage = TickerUpdateMessage | DepthUpdateMessage | TradeAddedMessage