import { ScrapedProject } from './types';

const DEXSCREENER_API = 'https://api.dexscreener.com/latest/dex/search';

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

// Pump.fun token metadata structure
interface PumpFunMetadata {
    name: string;
    symbol: string;
    description: string;
    image: string;
    showName: boolean;
    createdOn: string;
    twitter?: string;
    telegram?: string;
    website?: string;
}

export class PumpHunter {

    /**
     * Fetches token metadata from on-chain metadataUri (IPFS/Arweave)
     * This is the most reliable source for descriptions and images
     */
    async fetchOnChainMetadata(mint: string): Promise<Partial<PumpFunMetadata> | null> {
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
                    solanaCount++;

                    // Skip if already found
                    if (allFound.has(pair.baseToken.address)) continue;

                    const mint = pair.baseToken.address;

                    // Get richer metadata from token endpoint
                    const metadata = await this.fetchOnChainMetadata(mint);

                    // Use DexScreener search info as fallback
                    const description = metadata?.description ||
                        pair.info?.description ||
                        pair.info?.header ||
                        `${pair.baseToken.name} - Solana token discovered in BiP Hackathon search.`;

                    const image_url = metadata?.image ||
                        pair.info?.imageUrl ||
                        '';

                    // Extract socials from search result or metadata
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

                    // Rate limit
                    await new Promise(r => setTimeout(r, 100));
                }

                console.log(`   Found ${solanaCount} Solana tokens for "${term}"`);
            } catch (err) {
                console.error(`Error searching ${term}:`, err);
            }
        }

        const results = Array.from(allFound.values());
        console.log(`\n✅ Hunt Complete. Total Unique: ${results.length}`);
        return results;
    }
}
