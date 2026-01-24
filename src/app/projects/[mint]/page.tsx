import { supabase } from '@/lib/supabase';
import { Project } from '@/lib/types';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, ExternalLink, Twitter, MessageCircle, Globe, ArrowUp, AlertTriangle, Sparkles, RefreshCw, Instagram, Edit } from 'lucide-react';
import { unstable_cache } from 'next/cache';
import { cacheConfig } from '@/lib/config';
import { Header } from '@/components/Header';
import { StatsBar } from '@/components/StatsBar';

export const revalidate = cacheConfig.enabled ? cacheConfig.revalidate.projects : 0;
export const dynamic = 'auto';
export const dynamicParams = true;

// Fetch project from database with caching
async function getProject(mint: string): Promise<Project | null> {
    if (cacheConfig.enabled) {
        const getCachedProject = unstable_cache(
            async (mintAddress: string) => {
                const { data, error } = await supabase
                    .from('projects')
                    .select('*')
                    .eq('mint_address', mintAddress)
                    .single();

                if (error) return null;
                return data as Project;
            },
            [`project-${mint}`],
            {
                revalidate: cacheConfig.revalidate.projects,
                tags: [`project-${mint}`]
            }
        );

        return getCachedProject(mint);
    } else {
        // No caching - fetch directly
        const { data, error } = await supabase
            .from('projects')
            .select('*')
            .eq('mint_address', mint)
            .single();

        if (error) return null;
        return data as Project;
    }
}

// Fetch real-time data from Pump.fun API
async function getPumpFunData(mint: string) {
    try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/api/pumpfun/${mint}`, {
            cache: 'no-store'
        });
        
        if (response.ok) {
            const data = await response.json();
            return data;
        }
    } catch (error) {
        console.error('Error fetching Pump.fun data:', error);
    }
    return null;
}

// Fetch vote counts with caching
async function getVoteCounts(projectId: string) {
    if (cacheConfig.enabled) {
        const getCachedVotes = unstable_cache(
            async (id: string) => {
                const { data } = await supabase
                    .from('votes')
                    .select('vote_type')
                    .eq('project_id', id);

                if (!data) return { upvotes: 0, innovation: 0, scam_alerts: 0 };

                return {
                    upvotes: data.filter(v => v.vote_type === 'upvote').length,
                    innovation: data.filter(v => v.vote_type === 'innovation').length,
                    scam_alerts: data.filter(v => v.vote_type === 'scam_alert').length
                };
            },
            [`votes-${projectId}`],
            {
                revalidate: cacheConfig.revalidate.votes,
                tags: [`votes-${projectId}`]
            }
        );

        return getCachedVotes(projectId);
    } else {
        // No caching - fetch directly
        const { data } = await supabase
            .from('votes')
            .select('vote_type')
            .eq('project_id', projectId);

        if (!data) return { upvotes: 0, innovation: 0, scam_alerts: 0 };

        return {
            upvotes: data.filter(v => v.vote_type === 'upvote').length,
            innovation: data.filter(v => v.vote_type === 'innovation').length,
            scam_alerts: data.filter(v => v.vote_type === 'scam_alert').length
        };
    }
}

// Get total stats for StatsBar from all projects
async function getTotalStats() {
    if (cacheConfig.enabled) {
        const getCachedStats = unstable_cache(
            async () => {
                const { data, error } = await supabase
                    .from('projects')
                    .select('market_cap, price_change_24h, name')
                    .eq('is_active', true);

                if (error) {
                    console.error('Error fetching total stats:', error);
                    return { totalMarketCap: 0, topGainer: null, totalProjects: 0 };
                }

                const projects = data as Project[];
                const totalMarketCap = projects.reduce((acc, p) => acc + (p.market_cap || 0), 0);
                const topGainer = projects.reduce((best, p) => {
                    if (!best || (p.price_change_24h || 0) > (best.price_change_24h || 0)) {
                        return p;
                    }
                    return best;
                }, null as Project | null);

                return {
                    totalMarketCap,
                    topGainer: topGainer ? {
                        name: topGainer.name,
                        change: topGainer.price_change_24h || 0
                    } : null,
                    totalProjects: projects.length
                };
            },
            ['total-stats'],
            {
                revalidate: cacheConfig.revalidate.projects,
                tags: ['total-stats']
            }
        );
        return getCachedStats();
    } else {
        // No caching - fetch directly
        const { data, error } = await supabase
            .from('projects')
            .select('market_cap, price_change_24h, name')
            .eq('is_active', true);

        if (error) {
            console.error('Error fetching total stats:', error);
            return { totalMarketCap: 0, topGainer: null, totalProjects: 0 };
        }

        const projects = data as Project[];
        const totalMarketCap = projects.reduce((acc, p) => acc + (p.market_cap || 0), 0);
        const topGainer = projects.reduce((best, p) => {
            if (!best || (p.price_change_24h || 0) > (best.price_change_24h || 0)) {
                return p;
            }
            return best;
        }, null as Project | null);

        return {
            totalMarketCap,
            topGainer: topGainer ? {
                name: topGainer.name,
                change: topGainer.price_change_24h || 0
            } : null,
            totalProjects: projects.length
        };
    }
}

const formatMoney = (val: number) => {
    if (val >= 1000000) return `$${(val / 1000000).toFixed(2)}M`;
    if (val >= 1000) return `$${(val / 1000).toFixed(2)}K`;
    return `$${val.toFixed(2)}`;
};

const formatNumber = (val: number) => {
    if (val >= 1000000000) return `${(val / 1000000000).toFixed(2)}B`;
    if (val >= 1000000) return `${(val / 1000000).toFixed(2)}M`;
    if (val >= 1000) return `${(val / 1000).toFixed(2)}K`;
    return val.toFixed(0);
};

export default async function ProjectDetailPage({
    params
}: {
    params: Promise<{ mint: string }>
}) {
    const { mint } = await params;
    const [project, pumpData, totalStats] = await Promise.all([
        getProject(mint),
        getPumpFunData(mint),
        getTotalStats()
    ]);

    // If not in database but exists on Pump.fun, show it anyway
    if (!project && !pumpData) {
        notFound();
    }

    // Use Pump.fun data if available, otherwise fall back to database
    const displayData = pumpData || project;
    const votes = project ? await getVoteCounts(project.id) : { upvotes: 0, innovation: 0, scam_alerts: 0 };

    // Calculate price change if we have Pump.fun data
    const priceChange = pumpData ? 
        ((pumpData.market_cap - (pumpData.ath_market_cap * 0.1)) / (pumpData.ath_market_cap * 0.1)) * 100 : 
        (project?.price_change_24h || 0);

    return (
        <>
            <Header />
            <StatsBar 
                totalProjects={totalStats.totalProjects}
                totalMarketCap={totalStats.totalMarketCap}
                topGainer={totalStats.topGainer || undefined}
                lastUpdate="just now"
            />
            <main className="min-h-screen pb-20 mx-4 lg:mx-10">
            {/* Header */}
            <div className="border-b border-white/5 bg-[#0a0a0f]">
                <div className="container mx-auto px-4 py-6">
                    <Link
                        href="/"
                        className="inline-flex items-center gap-2 text-gray-400 hover:text-white transition-colors mb-6"
                    >
                        <ArrowLeft size={16} />
                        Back to Leaderboard
                    </Link>

                    <div className="flex flex-col md:flex-row gap-6 items-start">
                        {/* Logo */}
                        <div className="w-24 h-24 rounded-2xl overflow-hidden border border-white/10 bg-white/5 flex-shrink-0">
                            {(displayData?.image_url || displayData?.image_uri) ? (
                                <img
                                    src={displayData.image_url || displayData.image_uri}
                                    alt={displayData.name}
                                    className="w-full h-full object-cover"
                                />
                            ) : (
                                <div className="w-full h-full flex items-center justify-center text-2xl font-bold text-gray-600">
                                    {displayData?.symbol?.slice(0, 2) || '??'}
                                </div>
                            )}
                        </div>

                        {/* Title & Meta */}
                        <div className="flex-1">
                            <h1 className="text-4xl font-black text-white mb-2">
                                {displayData?.name || 'Unknown Token'}
                            </h1>
                            <div className="flex items-center gap-4 text-gray-400">
                                <span className="font-mono text-lime-400">${displayData?.symbol || 'UNKNOWN'}</span>
                                <span className="text-sm">•</span>
                                <span className="text-sm">Trust Score: <strong className=" font-thin">{project?.innovation_score || 'coming soon'}</strong></span>
                                {pumpData && (
                                    <>
                                        <span className="text-sm">•</span>
                                        <span className="text-xs px-2 py-1 bg-lime-500/20 text-lime-300 rounded-full flex items-center gap-1">
                                            <RefreshCw size={12} />
                                            Live Data
                                        </span>
                                    </>
                                )}
                            </div>

                            {/* Social Links */}
                            <div className="flex gap-3 mt-4">
                                {project?.twitter_url && (
                                    <a href={project.twitter_url} target="_blank" className="p-2 bg-white/5 hover:bg-white/10 rounded-lg text-gray-400 hover:text-[#1DA1F2] transition-colors">
                                        <Twitter size={18} />
                                    </a>
                                )}
                                {project?.telegram_url && (
                                    <a href={project.telegram_url} target="_blank" className="p-2 bg-white/5 hover:bg-white/10 rounded-lg text-gray-400 hover:text-[#0088cc] transition-colors">
                                        <MessageCircle size={18} />
                                    </a>
                                )}
                                {project?.website_url && (
                                    <a href={project.website_url} target="_blank" className="p-2 bg-white/5 hover:bg-white/10 rounded-lg text-gray-400 hover:text-white transition-colors">
                                        <Globe size={18} />
                                    </a>
                                )}
                                {project?.instagram_url && (
                                    <a href={project.instagram_url} target="_blank" className="p-2 bg-white/5 hover:bg-white/10 rounded-lg text-gray-400 hover:text-pink-400 transition-colors">
                                        <Instagram size={18} />
                                    </a>
                                )}
                               <a
                                    href={`https://pump.fun/coin/${mint}`}
                                    target="_blank"
                                    className="flex items-center gap-2 px-4 py-2 bg-lime-500/20 hover:bg-lime-500/30 text-lime-300 rounded-lg transition-colors"
                                >
                                    View on Pump.fun <ExternalLink size={14} />
                                </a>
                                 <button
                                    className="flex items-center gap-2 px-4 py-2 bg-blue-500/20 hover:bg-blue-500/30 text-blue-300 rounded-lg transition-colors"
                                    title="Submit a change (coming soon)"
                                >
                                    <Edit size={14} />
                                    Submit a Change
                                </button>
                                
                            </div>
                        </div>

                        {/* Price Card */}
                        <div className="glass-card p-6 rounded-xl text-right">
                            <div className="text-sm text-gray-500 mb-1">Market Cap</div>
                            <div className="text-3xl font-black text-white">
                                {formatMoney(pumpData?.usd_market_cap || displayData?.market_cap || 0)}
                            </div>
                            {pumpData && pumpData.ath_market_cap && (
                                <div className="text-xs text-gray-500 mt-1">
                                    ATH: {formatMoney(pumpData.ath_market_cap)}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Content */}
            <div className="container mx-auto px-4 py-8">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Main Content */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* Description */}
                        <div className="glass-card rounded-xl p-6">
                            <h2 className="text-lg font-bold text-white mb-4">About</h2>
                            <p className="text-gray-300 whitespace-pre-wrap">
                                {displayData?.description || "No description available."}
                            </p>
                        </div>

                        {/* Mint Address */}
                        <div className="glass-card rounded-xl p-6">
                            <h2 className="text-lg font-bold text-white mb-4">Contract Address</h2>
                            <code className="block bg-black/30 p-4 rounded-lg text-sm font-mono text-gray-300 break-all">
                                {mint}
                            </code>
                        </div>

                        {/* Additional Pump.fun Data */}
                        {pumpData && (
                            <div className="glass-card rounded-xl p-6">
                                <h2 className="text-lg font-bold text-white mb-4">Token Analytics</h2>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <div className="text-sm text-gray-500">Creator</div>
                                        <code className="text-xs font-mono text-gray-400">
                                            {pumpData.creator.slice(0, 8)}...{pumpData.creator.slice(-8)}
                                        </code>
                                    </div>
                                    <div>
                                        <div className="text-sm text-gray-500">Total Supply</div>
                                        <div className="text-white font-mono">
                                            {formatNumber(pumpData.total_supply)}
                                        </div>
                                    </div>
                                    <div>
                                        <div className="text-sm text-gray-500">Virtual SOL Reserves</div>
                                        <div className="text-white font-mono">
                                            {formatNumber(pumpData.virtual_sol_reserves)}
                                        </div>
                                    </div>
                                    <div>
                                        <div className="text-sm text-gray-500">Virtual Token Reserves</div>
                                        <div className="text-white font-mono">
                                            {formatNumber(pumpData.virtual_token_reserves)}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Sidebar */}
                    <div className="space-y-6">
                        {/* Voting Card */}
                        <div className="glass-card rounded-xl p-6">
                            <h2 className="text-lg font-bold text-white mb-4">Community Votes</h2>

                            <div className="space-y-3">
                                <div className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
                                    <div className="flex items-center gap-2 text-emerald-400">
                                        <ArrowUp size={18} />
                                        <span>Upvotes</span>
                                    </div>
                                    <span className="font-bold text-white">{votes.upvotes}</span>
                                </div>

                                <div className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
                                    <div className="flex items-center gap-2 text-lime-400">
                                        <Sparkles size={18} />
                                        <span>Innovation</span>
                                    </div>
                                    <span className="font-bold text-white">{votes.innovation}</span>
                                </div>

                                <div className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
                                    <div className="flex items-center gap-2 text-red-400">
                                        <AlertTriangle size={18} />
                                        <span>Scam Alerts</span>
                                    </div>
                                    <span className="font-bold text-white">{votes.scam_alerts}</span>
                                </div>
                            </div>

                            <p className="text-xs text-gray-500 mt-4">
                                Voting coming soon. One vote per IP per category.
                            </p>
                        </div>

                        {/* Stats Card */}
                        <div className="glass-card rounded-xl p-6">
                            <h2 className="text-lg font-bold text-white mb-4">Quick Stats</h2>
                            <div className="space-y-3">
                                <div className="flex justify-between">
                                    <span className="text-gray-400">24h Volume</span>
                                    <span className="text-white font-mono">
                                        {formatMoney(project?.volume_24h || 0)}
                                    </span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-gray-400">24h Change</span>
                                    <span className={`font-mono ${priceChange >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                                        {priceChange.toFixed(2)}%
                                    </span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-gray-400">Created</span>
                                    <span className="text-white">
                                        {pumpData ? 
                                            new Date(pumpData.created_timestamp).toLocaleDateString() :
                                            new Date(project?.created_at || 0).toLocaleDateString()
                                        }
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </main>
        </>
    );
}
