import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { unstable_cache } from 'next/cache';
import { cacheConfig } from '@/lib/config';

export const dynamic = 'auto';

// Cached function to get total stats
async function getTotalStats() {
    if (cacheConfig.enabled) {
        const getCachedStats = unstable_cache(
            async () => {
                const { data, error } = await supabase
                    .from('projects')
                    .select('market_cap, price_change_24h, name, community_votes, innovation_score')
                    .eq('is_active', true);

                if (error) {
                    console.error('Error fetching stats:', error);
                    return {
                        totalProjects: 0,
                        totalMarketCap: 0,
                        topGainer: null,
                        topVoted: null,
                        topInnovation: null,
                        averageMarketCap: 0
                    };
                }

                const projects = data || [];
                const totalMarketCap = projects.reduce((acc, p) => acc + (p.market_cap || 0), 0);
                const averageMarketCap = projects.length > 0 ? totalMarketCap / projects.length : 0;

                // Find top gainer
                const topGainer = projects.reduce((best, p) => {
                    if (!best || (p.price_change_24h || 0) > (best.price_change_24h || 0)) {
                        return p;
                    }
                    return best;
                }, null);

                // Find top voted
                const topVoted = projects.reduce((best, p) => {
                    if (!best || (p.community_votes || 0) > (best.community_votes || 0)) {
                        return p;
                    }
                    return best;
                }, null);

                // Find top innovation
                const topInnovation = projects.reduce((best, p) => {
                    if (!best || (p.innovation_score || 0) > (best.innovation_score || 0)) {
                        return p;
                    }
                    return best;
                }, null);

                return {
                    totalProjects: projects.length,
                    totalMarketCap,
                    averageMarketCap,
                    topGainer: topGainer ? {
                        name: topGainer.name,
                        change: topGainer.price_change_24h || 0
                    } : null,
                    topVoted: topVoted ? {
                        name: topVoted.name,
                        votes: topVoted.community_votes || 0
                    } : null,
                    topInnovation: topInnovation ? {
                        name: topInnovation.name,
                        score: topInnovation.innovation_score || 0
                    } : null
                };
            },
            ['api-total-stats'],
            {
                revalidate: cacheConfig.revalidate.projects,
                tags: ['api-total-stats']
            }
        );
        return getCachedStats();
    } else {
        const { data, error } = await supabase
            .from('projects')
            .select('market_cap, price_change_24h, name, community_votes, innovation_score')
            .eq('is_active', true);

        if (error) {
            console.error('Error fetching stats:', error);
            return {
                totalProjects: 0,
                totalMarketCap: 0,
                topGainer: null,
                topVoted: null,
                topInnovation: null,
                averageMarketCap: 0
            };
        }

        const projects = data || [];
        const totalMarketCap = projects.reduce((acc, p) => acc + (p.market_cap || 0), 0);
        const averageMarketCap = projects.length > 0 ? totalMarketCap / projects.length : 0;

        // Find top gainer
        const topGainer = projects.reduce((best, p) => {
            if (!best || (p.price_change_24h || 0) > (best.price_change_24h || 0)) {
                return p;
            }
            return best;
        }, null);

        // Find top voted
        const topVoted = projects.reduce((best, p) => {
            if (!best || (p.community_votes || 0) > (best.community_votes || 0)) {
                return p;
            }
            return best;
        }, null);

        // Find top innovation
        const topInnovation = projects.reduce((best, p) => {
            if (!best || (p.innovation_score || 0) > (best.innovation_score || 0)) {
                return p;
            }
            return best;
        }, null);

        return {
            totalProjects: projects.length,
            totalMarketCap,
            averageMarketCap,
            topGainer: topGainer ? {
                name: topGainer.name,
                change: topGainer.price_change_24h || 0
            } : null,
            topVoted: topVoted ? {
                name: topVoted.name,
                votes: topVoted.community_votes || 0
            } : null,
            topInnovation: topInnovation ? {
                name: topInnovation.name,
                score: topInnovation.innovation_score || 0
            } : null
        };
    }
}

/**
 * GET /api/stats
 * Get total market cap and statistics
 */
export async function GET() {
    try {
        const stats = await getTotalStats();

        return NextResponse.json({
            success: true,
            data: stats,
            cached: cacheConfig.enabled,
            lastUpdated: new Date().toISOString()
        });

    } catch (error) {
        console.error('Get stats error:', error);
        return NextResponse.json(
            { success: false, error: 'Failed to fetch stats' },
            { status: 500 }
        );
    }
}
