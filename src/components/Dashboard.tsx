'use client';

import { useState, useMemo } from 'react';
import { Project } from '@/lib/types';
import Link from 'next/link';
import { Header } from '@/components/Header';
import { StatsBar } from '@/components/StatsBar';
import { TrendingSection } from '@/components/TrendingSection';
import { FilterBar } from '@/components/FilterBar';
import { ProjectCard } from '@/components/ProjectCard';
import { LeaderboardTable } from '@/components/LeaderboardTable';
import { Radar, Github, Twitter } from 'lucide-react';

interface DashboardProps {
    projects: Project[];

}

export function Dashboard({ projects }: DashboardProps) {
    const [viewMode, setViewMode] = useState<'cards' | 'table'>('cards');
    const [sortBy, setSortBy] = useState('market_cap');

    // Calculate stats
    const totalMarketCap = projects.reduce((acc, p) => acc + (p.market_cap || 0), 0);
    const topGainer = projects.reduce((best, p) => {
        if (!best || (p.price_change_24h || 0) > (best.price_change_24h || 0)) {
            return p;
        }
        return best;
    }, null as Project | null);

    // Sort projects
    const sortedProjects = useMemo(() => {
        const sorted = [...projects];
        switch (sortBy) {
            case 'votes':
                return sorted.sort((a, b) => (b.community_votes || 0) - (a.community_votes || 0));
            case 'newest':
                return sorted.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
            case 'score':
                return sorted.sort((a, b) => (b.innovation_score || 0) - (a.innovation_score || 0));
            case 'market_cap':
            default:
                return sorted.sort((a, b) => (b.market_cap || 0) - (a.market_cap || 0));
        }
    }, [projects, sortBy]);

    return (
        <div className="min-h-screen bg-[#0a0a0f]">
            {/* Header */}
            <Header />

            {/* Live Stats Bar */}
            <StatsBar
                totalProjects={projects.length}
                totalMarketCap={totalMarketCap}
                topGainer={topGainer ? { name: topGainer.symbol, change: topGainer.price_change_24h || 0 } : undefined}
                lastUpdate="just now"
            />

            {/* Hero Section */}
            <section className="relative border-b border-white/5 overflow-hidden ">
                <div className="absolute inset-0 bg-gradient-to-b from-lime-500/10 via-transparent to-transparent pointer-events-none" />
                <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-5 pointer-events-none" />

                <div className="container mx-auto px-4 py-16 md:py-20 relative z-10 mx-4 lg:mx-10">
                    <div className="max-w-3xl">
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-lime-500/10 border border-lime-500/20 text-lime-300 text-xs font-mono mb-6">
                            <span className="relative flex h-2 w-2">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-lime-400 opacity-75"></span>
                                <span className="relative inline-flex rounded-full h-2 w-2 bg-lime-500"></span>
                            </span>
                            LIVE TRACKING BiP HACKATHON
                        </div>

                        <h1 className="text-5xl md:text-6xl font-black tracking-tight mb-6">
                            The Intelligence Layer for{' '}
                            <span className="text-lime-400">
                                Pump.fun Builders
                            </span>
                        </h1>

                        <p className="text-xl text-gray-400 mb-8 max-w-2xl">
                            Track every hackathon project. Real-time analytics, community trust scores,
                            and the data you need to find the next 100x.
                        </p>

                        <div className="flex flex-wrap gap-4">
                            <a
                                href="#leaderboard"
                                className="px-6 py-3 bg-lime-600 hover:bg-lime-500 text-white font-bold rounded-lg transition-all shadow-lg shadow-lime-500/25 hover:shadow-lime-500/40"
                            >
                                Explore Projects →
                            </a>
                            <Link
                                href="/submit"
                                className="px-6 py-3 bg-white/5 hover:bg-white/10 border border-white/10 text-white font-bold rounded-lg transition-all"
                            >
                                Submit Your Token
                            </Link>
                        </div>
                    </div>
                </div>
            </section>

            {/* Trending Section */}
            <TrendingSection projects={sortedProjects} />

            {/* Filter Bar */}
            <FilterBar
                viewMode={viewMode}
                setViewMode={setViewMode}
                sortBy={sortBy}
                setSortBy={setSortBy}
                projectCount={projects.length}
            />

            {/* Main Content */}
            <main className="containerd mx-auto px-4 py-8 mx-4 lg:mx-10">
                {viewMode === 'cards' ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {sortedProjects.map((project, i) => (
                            <ProjectCard key={project.mint_address} project={project} rank={i + 1} />
                        ))}
                    </div>
                ) : (
                    <div className="glass-card rounded-xl overflow-hidden">
                        <LeaderboardTable projects={sortedProjects} />
                    </div>
                )}

                {projects.length === 0 && (
                    <div className="text-center py-20">
                        <Radar className="w-16 h-16 text-gray-700 mx-auto mb-4" />
                        <h3 className="text-xl font-bold text-white mb-2">Scanning the Mempool...</h3>
                        <p className="text-gray-500">Projects will appear once the hunter finds them.</p>
                    </div>
                )}
            </main>

            {/* Footer */}
            <footer className="border-t border-white/5 py-12 mt-12 mx-4 lg:mx-10">
                <div className="container mx-auto px-4">
                    <div className="flex flex-col md:flex-row items-center justify-between gap-6">
                        <div className="flex items-center gap-2">
                            <Radar className="w-5 h-5 text-lime-400" />
                            <span className="font-bold text-white">PumpRadar</span>
                            <span className="text-gray-500 text-sm">v1.0</span>
                        </div>

                        <p className="text-sm text-gray-500 text-center">
                            Not affiliated with Pump.fun. Built for the culture. 🚀
                        </p>

                        <div className="flex items-center gap-4">
                            <a href="https://twitter.com" target="_blank" className="text-gray-500 hover:text-white transition-colors">
                                <Twitter size={18} />
                            </a>
                            <a href="https://github.com" target="_blank" className="text-gray-500 hover:text-white transition-colors">
                                <Github size={18} />
                            </a>
                        </div>
                    </div>
                </div>
            </footer>
        </div>
    );
}
