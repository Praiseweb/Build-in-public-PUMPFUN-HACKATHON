import { ScrapedProject } from './types';

const DEXSCREENER_API = 'https://api.dexscreener.com/latest/dex/search';

// Search terms - Focused on BiP Hackathon specific keywords
// REMOVED 'dev', 'builder', 'shipping' to avoid noise (e.g. BTC)
const SEARCH_TERMS = [
    'BiP Hackathon',
    'Build in Public',
    'BiP2025',
    'bags hackathon',
    'pump hackathon',
    'bip hackathon',
    'hackathon'
];

// Keywords to exclude spam
const NEGATIVE_KEYWORDS = [
    'bitcoin', 'btc', 'bnb', 'ethereum', 'eth', 'bsc', // Other chains
    'pump.fun', 'pump fun', // Generic platform names defined as tokens
    'test', 'testing', 'dev', // Test tokens
    'pepe', 'doge', 'shib', // Generic memes
    'trump', 'biden', // PolitiFi spam
    'wif', 'hat' // Derivatives
];

interface DexScreenerPair {
    chainId: string;
    dexId: string;
    url: string;
    pairAddress: string;
    baseToken: {
        address: string;
        name: string;
        symbol: string;
    };
    quoteToken: {
        symbol: string;
    };
    priceUsd: string;
    txns: { h24: { buys: number; sells: number } };
    volume: { h24: number };
    priceChange: { h24: number };
    liquidity: { usd: number };
    fdv: number;
    pairCreatedAt: number;
    info?: {
        imageUrl?: string;
        header?: string;
        description?: string;
        websites?: { url: string }[];
        socials?: { type: string; url: string }[];
    };
}

export class PumpHunter {

    /**
     * Fetches token metadata from on-chain metadataUri (IPFS/Arweave)
     * This is the most reliable source for descriptions and images
     */
    async fetchOnChainMetadata(mint: string) {
        try {
            // Try DexScreener token endpoint first (has more info than search)
            const dexRes = await fetch(`https://api.dexscreener.com/latest/dex/tokens/${mint}`);
            if (dexRes.ok) {
                const dexData = await dexRes.json();
                const pair = dexData.pairs?.[0];
                if (pair?.info) {
                    return {
                        name: pair.baseToken?.name,
                        symbol: pair.baseToken?.symbol,
                        description: pair.info.description || pair.info.header || '',
                        image: pair.info.imageUrl || '',
                        twitter: pair.info.socials?.find((s: any) => s.type === 'twitter')?.url,
                        telegram: pair.info.socials?.find((s: any) => s.type === 'telegram')?.url,
                        website: pair.info.websites?.[0]?.url
                    };
                }
            }
            return null;
        } catch (e) {
            console.warn(`⚠️ Metadata fetch failed for ${mint}`);
            return null;
        }
    }

    private isValidProject(name: string, symbol: string, description: string): boolean {
        const text = `${name} ${symbol} ${description}`.toLowerCase();

        // Check negative keywords
        if (NEGATIVE_KEYWORDS.some(k => text.includes(k))) return false;

        // Check for generic names
        if (name.toLowerCase() === 'pump.fun' || symbol.toUpperCase() === 'PUMP') return false;

        return true;
    }

    /**
     * Fetches tokens from DexScreener matching our keywords
     */
    async hunt(): Promise<ScrapedProject[]> {
        console.log('🏹 Starting Hunt via DexScreener...');
        console.log(`   Searching ${SEARCH_TERMS.length} keywords...`);
        const allFound = new Map<string, ScrapedProject>();

        for (const term of SEARCH_TERMS) {
            try {
                const url = `${DEXSCREENER_API}?q=${encodeURIComponent(term)}`;
                console.log(`🔎 Searching: "${term}"...`);

                const res = await fetch(url);
                if (!res.ok) continue;

                const data = await res.json();
                const pairs: DexScreenerPair[] = data.pairs || [];

                let solanaCount = 0;
                for (const pair of pairs) {
                    // Filter for Solana only
                    if (pair.chainId !== 'solana') continue;

                    // Filter out very low liquidity (spam)
                    if ((pair.liquidity?.usd || 0) < 100) continue;

                    // Skip if already found
                    if (allFound.has(pair.baseToken.address)) continue;

                    const mint = pair.baseToken.address;

                    // Validate Name/Symbol immediately
                    if (!this.isValidProject(pair.baseToken.name, pair.baseToken.symbol, '')) continue;

                    // Get richer metadata from token endpoint
                    const metadata = await this.fetchOnChainMetadata(mint);

                    const image_url = metadata?.image || pair.info?.imageUrl || '';

                    // CRITICAL: Filter out projects without an image (Low Quality)
                    if (!image_url) continue;

                    // Use DexScreener search info as fallback
                    const description = metadata?.description ||
                        pair.info?.description ||
                        pair.info?.header ||
                        '';

                    // Filter if description is empty or too short
                    if (description.length < 10) continue;

                    // Final Validation with full text
                    if (!this.isValidProject(pair.baseToken.name, pair.baseToken.symbol, description)) continue;

                    // Extract socials
                    let twitter = metadata?.twitter || null;
                    let telegram = metadata?.telegram || null;
                    let website = metadata?.website || null;

                    if (pair.info?.socials) {
                        for (const s of pair.info.socials) {
                            if (s.type === 'twitter' && !twitter) twitter = s.url;
                            if (s.type === 'telegram' && !telegram) telegram = s.url;
                        }
                    }
                    if (pair.info?.websites?.[0] && !website) {
                        website = pair.info.websites[0].url;
                    }

                    const project: ScrapedProject = {
                        mint_address: mint,
                        name: pair.baseToken.name,
                        symbol: pair.baseToken.symbol,
                        description: description,
                        image_url: image_url,
                        twitter_url: twitter,
                        telegram_url: telegram,
                        website_url: website,
                        market_cap: pair.fdv || 0,
                        created_at: pair.pairCreatedAt || Date.now(),
                        is_hackathon: true,
                        match_reason: `Keyword: ${term}`
                    };

                    allFound.set(mint, project);
                    solanaCount++;

                    // Rate limit to avoid rate limiting
                    await new Promise(r => setTimeout(r, 100));
                }

                console.log(`   Found ${solanaCount} Clean Solana tokens for "${term}"`);
            } catch (err) {
                console.error(`Error searching ${term}:`, err);
            }
        }

        const results = Array.from(allFound.values());
        console.log(`\n✅ Hunt Complete. Total High Quality: ${results.length}`);
        return results;
    }
}
