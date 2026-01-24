import { useState } from 'react';
import { Project } from '@/lib/types';
import { motion } from 'framer-motion';
import { ArrowUpRight, MessageCircle, Twitter, Globe, ArrowUp, ArrowDown, Instagram, ThumbsUp, TriangleAlert } from 'lucide-react';
import { useRouter } from 'next/navigation';

const formatMoney = (val: number) => {
    if (val >= 1000000) return `$${(val / 1000000).toFixed(2)}M`;
    if (val >= 1000) return `$${(val / 1000).toFixed(2)}K`;
    return `$${val.toFixed(2)}`;
};

export function ProjectCard({ project: initialProject, rank }: { project: Project; rank: number }) {
    const router = useRouter();
    const [project, setProject] = useState(initialProject);
    const [voted, setVoted] = useState(false);
    const isPositive = (project.price_change_24h || 0) >= 0;

    const handleCardClick = () => {
        router.push(`/projects/${project.mint_address}`);
    };

    const handleVote = async (e: React.MouseEvent, type: 'upvote' | 'scam_alert') => {
        e.stopPropagation();
        if (voted) return;

        // Optimistic update
        if (type === 'upvote') {
            setProject(prev => ({ ...prev, community_votes: (prev.community_votes || 0) + 1 }));
        }
        setVoted(true);

        try {
            await fetch('/api/vote', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ projectId: project.id, voteType: type })
            });
        } catch (err) {
            console.error('Vote failed:', err);
        }
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: rank * 0.05 }}
            className="glass-card group relative overflow-hidden rounded-xl p-5 hover:border-lime-500/50 transition-all duration-300 hover:shadow-[0_0_30px_-5px_var(--accent-glow)] cursor-pointer w-full"
            onClick={handleCardClick}
        >

            {/* Rank Badge */}
            <div className="absolute top-0 left-0 bg-lime-900/30 px-3 py-1 rounded-br-lg text-xs font-mono text-lime-300 border-r border-b border-white/5">
                #{rank}
            </div>

            <div className="flex items-start justify-between mb-4 mt-2">
                <div className="flex items-center gap-3">
                    <div className="relative w-12 h-12 rounded-full overflow-hidden border border-white/10 bg-white/5">
                        {project.image_url ? (
                            <img
                                src={project.image_url}
                                alt={project.name}
                                className="object-cover w-full h-full"
                                onError={(e) => {
                                    (e.target as HTMLImageElement).src = `https://ui-avatars.com/api/?name=${project.name}&background=1a1a24&color=fff`;
                                }}
                            />
                        ) : (
                            <div className="w-full h-full flex items-center justify-center text-xs font-bold text-gray-500">
                                N/A
                            </div>
                        )}
                    </div>
                    <div className="overflow-hidden">
                        <h3 className="font-bold text-lg leading-tight text-white group-hover:text-lime-400 transition-colors truncate pr-2">
                            {project.name}
                        </h3>
                        <span className="text-xs font-mono text-gray-500 block truncate">$ {project.symbol}</span>
                    </div>
                </div>

                <div className="text-right flex-shrink-0">
                    <div className="text-sm font-medium text-gray-400">Trust Score</div>
                    <div className="text-xl font-black text-transparent bg-clip-text bg-gradient-to-r from-lime-400 to-green-400">
                        {project.innovation_score || 50}
                    </div>
                </div>
            </div>

            <p className="text-sm text-gray-400 line-clamp-2 h-10 mb-4">
                {project.description || "Building something cool on Pump.fun..."}
            </p>

            {/* Metrics Grid */}
            <div className="grid grid-cols-2 gap-2 mb-4">
                <div className="bg-white/5 rounded-lg p-2 border border-white/5">
                    <div className="text-[10px] uppercase tracking-wider text-gray-500">Market Cap</div>
                    <div className="font-mono font-bold text-white">{formatMoney(project.market_cap)}</div>
                </div>
                <div className="bg-white/5 rounded-lg p-2 border border-white/5">
                    <div className="text-[10px] uppercase tracking-wider text-gray-500">24h Change</div>
                    <div className={`font-mono font-bold flex items-center gap-1 ${isPositive ? 'text-emerald-400' : 'text-red-400'}`}>
                        {isPositive ? <ArrowUp size={12} /> : <ArrowDown size={12} />}
                        {Math.abs(project.price_change_24h || 0).toFixed(2)}%
                    </div>
                </div>
            </div>

            {/* Footer / Actions */}
            <div className="flex items-center justify-between pt-3 border-t border-white/5">
                <div className="flex gap-1.5">
                    {/* Vote Buttons */}
                    <button
                        onClick={(e) => handleVote(e, 'upvote')}
                        disabled={voted}
                        className={`flex items-center gap-1 px-2 py-1.5 rounded-full text-xs font-medium transition-colors ${voted ? 'bg-lime-500/10 text-lime-400' : 'bg-white/5 hover:bg-lime-500/20 text-gray-400 hover:text-lime-400'
                            }`}
                        title="Upvote Project"
                    >
                        <ThumbsUp size={12} />
                        {project.community_votes || 0}
                    </button>

                    <button
                        onClick={(e) => handleVote(e, 'scam_alert')}
                        disabled={voted}
                        className="p-1.5 rounded-full bg-white/5 hover:bg-red-500/20 text-gray-400 hover:text-red-400 transition-colors"
                        title="Report Scam"
                    >
                        <TriangleAlert size={12} />
                    </button>
                </div>

                <div className="flex gap-2">
                    {project.twitter_url && (
                        <a
                            href={project.twitter_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            className="p-1.5 hover:bg-white/10 rounded-full transition-colors text-gray-400 hover:text-[#1DA1F2]"
                        >
                            <Twitter size={14} />
                        </a>
                    )}
                    <a
                        href={`https://pump.fun/${project.mint_address}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="flex items-center gap-1 text-xs font-bold text-lime-400 hover:text-lime-300 transition-colors ml-1"
                    >
                        PUMP <ArrowUpRight size={12} />
                    </a>
                </div>
            </div>
        </motion.div>
    );
}
