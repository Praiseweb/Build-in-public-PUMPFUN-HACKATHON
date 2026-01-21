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

    market_cap: number;
    volume_24h: number;
    price_change_24h: number;
    price_usd: number;

    community_votes: number;
    innovation_score: number;

    created_at: string;
    is_active: boolean;
}
