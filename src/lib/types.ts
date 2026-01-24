export interface PumpFunToken {
    mint: string;
    name: string;
    symbol: string;
    description: string;
    image_uri: string;
    metadata_uri: string;
    twitter: string | null;
    telegram: string | null;
    website: string | null;
    created_timestamp: number;
    market_cap: number;
    usd_market_cap: number;
    bonding_curve: string;
    associated_bonding_curve: string;
    creator: string;
}

export interface ScrapedProject {
    mint_address: string;
    name: string;
    symbol: string;
    description: string;
    image_url: string;
    twitter_url: string | null;
    telegram_url: string | null;
    website_url: string | null;
    market_cap: number;
    created_at: number;
    is_hackathon: boolean;
    match_reason: string;
}

export interface Project {
    id: string;
    mint_address: string;
    name: string;
    symbol: string;
    description: string;
    image_url: string;

    twitter_url?: string;
    telegram_url?: string;
    website_url?: string;
    instagram_url?: string;

    market_cap: number;
    volume_24h: number;
    price_change_24h: number;
    price_usd: number;

    community_votes: number;
    innovation_score: number;

    created_at: string;
    is_active: boolean;
    
    // Hackathon specific
    is_hackathon?: boolean;
    match_reason?: string;
    
    // Pump.fun specific data
    bonding_curve?: string;
    associated_bonding_curve?: string;
    creator?: string;
    pump_created_timestamp?: number;
    complete?: boolean;
    virtual_sol_reserves?: number;
    virtual_token_reserves?: number;
    total_supply?: number;
    last_trade_timestamp?: number;
    ath_market_cap?: number;
    
    // Submission tracking
    is_submitted?: boolean;
    submitted_at?: string;
    submitter_ip?: string;
}
