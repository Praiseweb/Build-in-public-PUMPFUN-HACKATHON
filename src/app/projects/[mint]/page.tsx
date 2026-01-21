import { supabase } from '@/lib/supabase';
import { Project } from '@/lib/types';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, ExternalLink, Twitter, MessageCircle, Globe, ArrowUp, AlertTriangle, Sparkles } from 'lucide-react';

export const revalidate = 60;

async function getProject(mint: string): Promise<Project | null> {
    const { data, error } = await supabase
        .from('projects')
        .select('*')
        .eq('mint_address', mint)
        .single();

    if (error) return null;
    return data as Project;
}

async function getVoteCounts(projectId: string) {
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

const formatMoney = (val: number) => {
    if (val >= 1000000) return `$${(val / 1000000).toFixed(2)}M`;
    if (val >= 1000) return `$${(val / 1000).toFixed(2)}K`;
    return `$${val.toFixed(2)}`;
};

export default async function ProjectDetailPage({
    params
}: {
    params: Promise<{ mint: string }>
}) {
    const { mint } = await params;
    const project = await getProject(mint);

    if (!project) {
        notFound();
    }

    const votes = await getVoteCounts(project.id);

    return (
        <main className="min-h-screen pb-20">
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
                            {project.image_url ? (
                                <img
                                    src={project.image_url}
                                    alt={project.name}
                                    className="w-full h-full object-cover"
                                />
                            ) : (
                                <div className="w-full h-full flex items-center justify-center text-2xl font-bold text-gray-600">
                                    {project.symbol.slice(0, 2)}
                                </div>
                            )}
                        </div>

                        {/* Title & Meta */}
                        <div className="flex-1">
                            <h1 className="text-4xl font-black text-white mb-2">
                                {project.name}
                            </h1>
                            <div className="flex items-center gap-4 text-gray-400">
                                <span className="font-mono text-lime-400">${project.symbol}</span>
                                <span className="text-sm">•</span>
                                <span className="text-sm">Trust Score: <strong className="text-white">{project.innovation_score || 50}</strong></span>
                            </div>

                            {/* Social Links */}
                            <div className="flex gap-3 mt-4">
                                {project.twitter_url && (
                                    <a href={project.twitter_url} target="_blank" className="p-2 bg-white/5 hover:bg-white/10 rounded-lg text-gray-400 hover:text-[#1DA1F2] transition-colors">
                                        <Twitter size={18} />
                                    </a>
                                )}
                                {project.telegram_url && (
                                    <a href={project.telegram_url} target="_blank" className="p-2 bg-white/5 hover:bg-white/10 rounded-lg text-gray-400 hover:text-[#0088cc] transition-colors">
                                        <MessageCircle size={18} />
                                    </a>
                                )}
                                {project.website_url && (
                                    <a href={project.website_url} target="_blank" className="p-2 bg-white/5 hover:bg-white/10 rounded-lg text-gray-400 hover:text-white transition-colors">
                                        <Globe size={18} />
                                    </a>
                                )}
                                <a
                                    href={`https://pump.fun/${project.mint_address}`}
                                    target="_blank"
                                    className="flex items-center gap-2 px-4 py-2 bg-lime-500/20 hover:bg-lime-500/30 text-lime-300 rounded-lg transition-colors"
                                >
                                    View on Pump.fun <ExternalLink size={14} />
                                </a>
                            </div>
                        </div>

                        {/* Price Card */}
                        <div className="glass-card p-6 rounded-xl text-right">
                            <div className="text-sm text-gray-500 mb-1">Market Cap</div>
                            <div className="text-3xl font-black text-white">{formatMoney(project.market_cap)}</div>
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
                                {project.description || "No description available."}
                            </p>
                        </div>

                        {/* Mint Address */}
                        <div className="glass-card rounded-xl p-6">
                            <h2 className="text-lg font-bold text-white mb-4">Contract Address</h2>
                            <code className="block bg-black/30 p-4 rounded-lg text-sm font-mono text-gray-300 break-all">
                                {project.mint_address}
                            </code>
                        </div>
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
                                    <span className="text-white font-mono">{formatMoney(project.volume_24h || 0)}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-gray-400">24h Change</span>
                                    <span className={`font-mono ${(project.price_change_24h || 0) >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                                        {(project.price_change_24h || 0).toFixed(2)}%
                                    </span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-gray-400">Listed</span>
                                    <span className="text-white">{new Date(project.created_at).toLocaleDateString()}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </main>
    );
}
