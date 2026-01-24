'use client';

import { TrendingUp, Users, DollarSign, Activity, Clock } from 'lucide-react';
import { motion } from 'framer-motion';

interface StatsBarProps {
    totalProjects: number;
    totalMarketCap: number;
    topGainer?: { name: string; change: number };
    lastUpdate?: string;
}

const formatMoney = (val: number) => {
    if (val >= 1000000000) return `$${(val / 1000000000).toFixed(2)}B`;
    if (val >= 1000000) return `$${(val / 1000000).toFixed(2)}M`;
    if (val >= 1000) return `$${(val / 1000).toFixed(2)}K`;
    return `$${val.toFixed(2)}`;
};

export function StatsBar({ totalProjects, totalMarketCap, topGainer, lastUpdate }: StatsBarProps) {
    return (
        <div className="border-b border-white/5 bg-gradient-to-r from-lime-500/5 via-transparent to-green-500/5 ">
            <div className="container mx-auto px-4 mx-4 lg:mx-10">
                <div className="flex items-center gap-6 md:gap-12 py-3 overflow-x-auto scrollbar-hide">
                    {/* Live Indicator */}
                    <div className="flex items-center gap-2 shrink-0">
                        <span className="relative flex h-2 w-2">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                        </span>
                        <span className="text-xs font-mono text-emerald-400">LIVE</span>
                    </div>

                    {/* Divider */}
                    <div className="h-4 w-px bg-white/10 shrink-0" />

                    {/* Stats */}
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="flex items-center gap-2 shrink-0"
                    >
                        <Users size={14} className="text-gray-500" />
                        <span className="text-xs text-gray-400">Projects:</span>
                        <span className="text-sm font-bold text-white">{totalProjects}</span>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                        className="flex items-center gap-2 shrink-0"
                    >
                        <DollarSign size={14} className="text-gray-500" />
                        <span className="text-xs text-gray-400">Total MCap:</span>
                        <span className="text-sm font-bold text-white">{formatMoney(totalMarketCap)}</span>
                    </motion.div>

                    {topGainer && (
                        <motion.div
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.2 }}
                            className="flex items-center gap-2 shrink-0"
                        >
                            <TrendingUp size={14} className="text-emerald-400" />
                            <span className="text-xs text-gray-400">Top Gainer:</span>
                            <span className="text-sm font-bold text-emerald-400">
                                {topGainer.name} +{topGainer.change.toFixed(1)}%
                            </span>
                        </motion.div>
                    )}

                    {lastUpdate && (
                        <motion.div
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.3 }}
                            className="flex items-center gap-2 shrink-0 ml-auto"
                        >
                            <Clock size={14} className="text-gray-500" />
                            <span className="text-xs text-gray-500">Updated {lastUpdate}</span>
                        </motion.div>
                    )}
                </div>
            </div>
        </div>
    );
}
