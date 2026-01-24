'use client';

import { Project } from '@/lib/types';
import { motion } from 'framer-motion';
import { TrendingUp, Flame, ArrowRight } from 'lucide-react';
import Link from 'next/link';

interface TrendingSectionProps {
    projects: Project[];
}

const formatMoney = (val: number) => {
    if (val >= 1000000) return `$${(val / 1000000).toFixed(2)}M`;
    if (val >= 1000) return `$${(val / 1000).toFixed(2)}K`;
    return `$${val.toFixed(2)}`;
};

export function TrendingSection({ projects }: TrendingSectionProps) {
    // Get top 5 by market cap as "trending"
    const trending = projects.slice(0, 5);

    if (trending.length === 0) return null;

    return (
        <section id="trending" className="py-8 border-b border-white/5 mx-4 lg:mx-10">
            <div className="container mx-auto px-4">
                <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-3">
                        <div className="p-2 rounded-lg bg-orange-500/20">
                            <Flame className="w-5 h-5 text-orange-400" />
                        </div>
                        <h2 className="text-xl font-bold text-white">Trending Projects</h2>
                    </div>
                    <Link href="#leaderboard" className="flex items-center gap-1 text-sm text-gray-400 hover:text-white transition-colors">
                        View All <ArrowRight size={14} />
                    </Link>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                    {trending.map((project, i) => (
                        <Link key={project.mint_address} href={`/projects/${project.mint_address}`}>
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: i * 0.1 }}
                                className="group relative p-4 rounded-xl bg-gradient-to-br from-white/5 to-transparent border border-white/5 hover:border-lime-500/30 transition-all cursor-pointer"
                            >
                                {/* Rank Badge */}
                                <div className="absolute -top-2 -left-2 w-6 h-6 rounded-full bg-gradient-to-br from-orange-400 to-orange-600 flex items-center justify-center text-xs font-bold text-white shadow-lg">
                                    {i + 1}
                                </div>

                                <div className="flex items-center gap-3 mb-3">
                                    <div className="w-10 h-10 rounded-full overflow-hidden bg-white/10 flex-shrink-0">
                                        {project.image_url ? (
                                            <img
                                                src={project.image_url}
                                                alt={project.name}
                                                className="w-full h-full object-cover"
                                                onError={(e) => {
                                                    (e.target as HTMLImageElement).src = `https://ui-avatars.com/api/?name=${project.symbol}&background=1a1a24&color=fff`;
                                                }}
                                            />
                                        ) : (
                                            <div className="w-full h-full flex items-center justify-center text-xs font-bold text-gray-500">
                                                {project.symbol.slice(0, 2)}
                                            </div>
                                        )}
                                    </div>
                                    <div className="min-w-0">
                                        <h3 className="font-bold text-white truncate group-hover:text-lime-400 transition-colors">
                                            {project.name}
                                        </h3>
                                        <span className="text-xs font-mono text-gray-500">${project.symbol}</span>
                                    </div>
                                </div>

                                <div className="flex items-center justify-between">
                                    <span className="text-sm font-mono text-white">{formatMoney(project.market_cap)}</span>
                                    <div className="flex items-center gap-1 text-emerald-400">
                                        <TrendingUp size={12} />
                                        <span className="text-xs font-bold">#{i + 1}</span>
                                    </div>
                                </div>
                            </motion.div>
                        </Link>
                    ))}
                </div>
            </div>
        </section>
    );
}
