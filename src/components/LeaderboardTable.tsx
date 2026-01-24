'use client';

import { useState } from 'react';
import { Project } from '@/lib/types';
import Link from 'next/link';
import { ArrowUp, ArrowDown, ExternalLink, Twitter, MessageCircle, ThumbsUp, TriangleAlert } from 'lucide-react';

interface LeaderboardTableProps {
    projects: Project[];
}

const formatMoney = (val: number) => {
    if (val >= 1000000) return `$${(val / 1000000).toFixed(2)}M`;
    if (val >= 1000) return `$${(val / 1000).toFixed(2)}K`;
    return `$${val.toFixed(2)}`;
};

export function LeaderboardTable({ projects: initialProjects }: LeaderboardTableProps) {
    const [projects, setProjects] = useState(initialProjects);
    const [voted, setVoted] = useState<Record<string, boolean>>({});

    const handleVote = async (e: React.MouseEvent, projectId: string, type: 'upvote' | 'scam_alert') => {
        e.preventDefault();
        e.stopPropagation();

        if (voted[projectId]) return;

        // Optimistic update
        setProjects(prev => prev.map(p => {
            if (p.id === projectId && type === 'upvote') {
                return { ...p, community_votes: (p.community_votes || 0) + 1 };
            }
            return p;
        }));

        setVoted(prev => ({ ...prev, [projectId]: true }));

        try {
            await fetch('/api/vote', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ projectId, voteType: type })
            });
        } catch (err) {
            console.error('Vote failed:', err);
            // Revert changes could happen here, but keeping it simple for now
        }
    };

    return (
        <div className="overflow-x-auto">
            <table className="w-full">
                <thead>
                    <tr className="border-b border-white/10">
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">#</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Project</th>
                        <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Market Cap</th>
                        <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">24h</th>
                        <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Vote</th>
                        <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Score</th>
                        <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Links</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                    {projects.map((project, i) => {
                        const isPositive = (project.price_change_24h || 0) >= 0;

                        return (
                            <tr
                                key={project.mint_address}
                                className="hover:bg-white/5 transition-colors group"
                            >
                                <td className="px-4 py-4 text-sm font-mono text-gray-500">
                                    {i + 1}
                                </td>
                                <td className="px-4 py-4">
                                    <Link href={`/projects/${project.mint_address}`} className="flex items-center gap-3">
                                        <div className="w-8 h-8 rounded-full overflow-hidden bg-white/10 flex-shrink-0">
                                            {project.image_url ? (
                                                <img
                                                    src={project.image_url}
                                                    alt={project.name}
                                                    className="w-full h-full object-cover"
                                                    onError={(e) => {
                                                        (e.target as HTMLImageElement).src = `https://ui-avatars.com/api/?name=${project.symbol}&background=1a1a24&color=fff&size=32`;
                                                    }}
                                                />
                                            ) : (
                                                <div className="w-full h-full flex items-center justify-center text-xs font-bold text-gray-500">
                                                    {project.symbol.slice(0, 2)}
                                                </div>
                                            )}
                                        </div>
                                        <div>
                                            <div className="font-medium text-white group-hover:text-lime-400 transition-colors">
                                                {project.name}
                                            </div>
                                            <div className="text-xs font-mono text-gray-500">${project.symbol}</div>
                                        </div>
                                    </Link>
                                </td>
                                <td className="px-4 py-4 text-right">
                                    <span className="font-mono text-white">{formatMoney(project.market_cap)}</span>
                                </td>
                                <td className="px-4 py-4 text-right">
                                    <span className={`flex items-center justify-end gap-1 font-mono ${isPositive ? 'text-emerald-400' : 'text-red-400'}`}>
                                        {isPositive ? <ArrowUp size={12} /> : <ArrowDown size={12} />}
                                        {Math.abs(project.price_change_24h || 0).toFixed(2)}%
                                    </span>
                                </td>
                                <td className="px-4 py-4 text-center">
                                    <div className="flex items-center justify-center gap-2">
                                        <button
                                            onClick={(e) => handleVote(e, project.id, 'upvote')}
                                            disabled={voted[project.id]}
                                            className={`flex items-center gap-1.5 px-2 py-1 rounded-md text-xs font-medium transition-colors ${voted[project.id]
                                                    ? 'bg-lime-500/20 text-lime-400 cursor-not-allowed'
                                                    : 'bg-white/5 hover:bg-lime-500/20 text-gray-400 hover:text-lime-400'
                                                }`}
                                        >
                                            <ThumbsUp size={12} />
                                            <span>{project.community_votes || 0}</span>
                                        </button>

                                        <button
                                            onClick={(e) => handleVote(e, project.id, 'scam_alert')}
                                            disabled={voted[project.id]}
                                            className="p-1 rounded-md bg-white/5 hover:bg-red-500/20 text-gray-400 hover:text-red-400 transition-colors"
                                            title="Report as Scam"
                                        >
                                            <TriangleAlert size={12} />
                                        </button>
                                    </div>
                                </td>
                                <td className="px-4 py-4 text-right">
                                    <span className="inline-flex items-center px-2 py-1 rounded-full bg-lime-500/20 text-lime-300 text-xs font-bold">
                                        {project.innovation_score || 50}
                                    </span>
                                </td>
                                <td className="px-4 py-4">
                                    <div className="flex items-center justify-center gap-2">
                                        {project.twitter_url && (
                                            <a
                                                href={project.twitter_url}
                                                target="_blank"
                                                onClick={(e) => e.stopPropagation()}
                                                className="p-1 text-gray-500 hover:text-[#1DA1F2] transition-colors"
                                            >
                                                <Twitter size={14} />
                                            </a>
                                        )}
                                        {project.telegram_url && (
                                            <a
                                                href={project.telegram_url}
                                                target="_blank"
                                                onClick={(e) => e.stopPropagation()}
                                                className="p-1 text-gray-500 hover:text-[#0088cc] transition-colors"
                                            >
                                                <MessageCircle size={14} />
                                            </a>
                                        )}
                                        <a
                                            href={`https://pump.fun/${project.mint_address}`}
                                            target="_blank"
                                            onClick={(e) => e.stopPropagation()}
                                            className="p-1 text-gray-500 hover:text-lime-400 transition-colors"
                                        >
                                            <ExternalLink size={14} />
                                        </a>
                                    </div>
                                </td>
                            </tr>
                        );
                    })}
                </tbody>
            </table>
        </div>
    );
}
