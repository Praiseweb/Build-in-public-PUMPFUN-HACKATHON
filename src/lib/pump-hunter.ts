import { ScrapedProject } from './types';

const PUMPFUN_API = 'https://frontend-api-v3.pump.fun/coins-v2';

// Search terms - Focused on BiP Hackathon specific keywords
const SEARCH_TERMS = [
    'BiP',
    'Hackathon',
    'Build in Public',
    'BiP2025',
    'pump.fun hackathon',
    'bags hackathon',
    'pump hackathon',
    'pumphackathon',
    'bip hackathon'
];

// Pump.fun API response structure
interface PumpFunCoin {
    mint: string;
    initialized: boolean;
    name: string;
    symbol: string;
    description: string;
    image_uri: string;
    metadata_uri: string;
    bonding_curve: string;
    associated_bonding_curve: string;
    creator: string;
    created_timestamp: number;
    complete: boolean;
    virtual_sol_reserves: number;
    virtual_token_reserves: number;
    total_supply: number;
    show_name: boolean;
    last_trade_timestamp: number;
    market_cap: number;
    nsfw: boolean;
    inverted: boolean;
    is_banned: boolean;
    pump_swap_pool: string;
    real_sol_reserves: number;
    real_token_reserves: number;
    updated_at: number;
    livestream_ban_expiry: number;
    last_reply: number;
    reply_count: number;
    is_currently_live: boolean;
    ath_market_cap: number;
    ath_market_cap_timestamp: number;
    hide_banner: boolean;
    program: string;
    token_program: string;
    usd_market_cap: number;
}

export class PumpHunter {

    /**
     * Fetches detailed token data from Pump.fun API
     */
    async fetchTokenDetails(mint: string): Promise<PumpFunCoin | null> {
        try {
            const res = await fetch(`${PUMPFUN_API}/${mint}`);
            if (!res.ok) return null;
            return await res.json();
        } catch (e) {
            console.warn(`⚠️ Failed to fetch details for ${mint}`);
            return null;
        }
    }

    /**
     * Fetches all coins from Pump.fun and filters for hackathon-related ones
     */
    async hunt(): Promise<ScrapedProject[]> {
        console.log('🏹 Starting Hunt via Pump.fun API...');
        console.log(`   Searching ${SEARCH_TERMS.length} keywords...`);
        
        try {
            // Fetch all coins from Pump.fun
            const res = await fetch(PUMPFUN_API);
            if (!res.ok) {
                throw new Error(`API request failed: ${res.status}`);
            }

            const allCoins: PumpFunCoin[] = await res.json();
            console.log(`   Fetched ${allCoins.length} total coins from Pump.fun`);

            const allFound = new Map<string, ScrapedProject>();
            let matchCount = 0;

            for (const coin of allCoins) {
                // Skip if not initialized or banned
                if (!coin.initialized || coin.is_banned || coin.nsfw) continue;

                // Check if any keyword matches in name, symbol, or description
                const searchText = `${coin.name} ${coin.symbol} ${coin.description}`.toLowerCase();
                let matchedKeyword = '';

                for (const term of SEARCH_TERMS) {
                    if (searchText.includes(term.toLowerCase())) {
                        matchedKeyword = term;
                        matchCount++;
                        break;
                    }
                }

                if (matchedKeyword) {
                    // Skip if already found
                    if (allFound.has(coin.mint)) continue;

                    const project: ScrapedProject = {
                        mint_address: coin.mint,
                        name: coin.name || 'Unknown',
                        symbol: coin.symbol || 'UNKNOWN',
                        description: coin.description || `${coin.name} - Pump.fun token discovered in BiP Hackathon search.`,
                        image_url: coin.image_uri || '',
                        twitter_url: null, // Not provided by Pump.fun API
                        telegram_url: null, // Not provided by Pump.fun API
                        website_url: null, // Not provided by Pump.fun API
                        market_cap: coin.usd_market_cap || 0,
                        created_at: coin.created_timestamp || Date.now(),
                        is_hackathon: true,
                        match_reason: `Keyword: ${matchedKeyword}`
                    };

                    allFound.set(coin.mint, project);
                    console.log(`   ✓ Found match: ${coin.name} (${coin.symbol}) - "${matchedKeyword}"`);
                }
            }

            const results = Array.from(allFound.values());
            console.log(`\n✅ Hunt Complete. Found ${results.length} unique hackathon projects out of ${matchCount} total matches.`);
            return results;

        } catch (err) {
            console.error('❌ Error fetching from Pump.fun API:', err);
            return [];
        }
    }

    /**
     * Get detailed information for a specific token
     */
    async getTokenDetails(mint: string): Promise<ScrapedProject | null> {
        const coin = await this.fetchTokenDetails(mint);
        if (!coin) return null;

        return {
            mint_address: coin.mint,
            name: coin.name,
            symbol: coin.symbol,
            description: coin.description,
            image_url: coin.image_uri,
            twitter_url: null,
            telegram_url: null,
            website_url: null,
            market_cap: coin.usd_market_cap,
            created_at: coin.created_timestamp,
            is_hackathon: false, // Individual tokens aren't necessarily hackathon projects
            match_reason: 'Direct lookup'
        };
    }
}
