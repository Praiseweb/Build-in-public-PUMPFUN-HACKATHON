'use client';

import { useState } from 'react';
import { LayoutGrid, List, SlidersHorizontal, ChevronDown } from 'lucide-react';

interface FilterBarProps {
    viewMode: 'cards' | 'table';
    setViewMode: (mode: 'cards' | 'table') => void;
    sortBy: string;
    setSortBy: (sort: string) => void;
    projectCount: number;
}

const SORT_OPTIONS = [
    { value: 'market_cap', label: 'Market Cap' },
    { value: 'votes', label: 'Community Votes' },
    { value: 'newest', label: 'Newest First' },
    { value: 'score', label: 'Trust Score' },
];

export function FilterBar({ viewMode, setViewMode, sortBy, setSortBy, projectCount }: FilterBarProps) {
    const [showSort, setShowSort] = useState(false);

    return (
        <div className="sticky top-16 z-40 py-4 bg-[#0a0a0f]/90 backdrop-blur-xl border-b border-white/5 mx-4 lg:mx-10">
            <div className="container mx-auto px-4">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    {/* Left: Title & Count */}
                    <div id="leaderboard">
                        <h2 className="text-2xl font-black text-white">Leaderboard</h2>
                        <p className="text-sm text-gray-500">{projectCount} projects tracked</p>
                    </div>

                    {/* Right: Controls */}
                    <div className="flex items-center gap-3">
                        {/* Sort Dropdown */}
                        <div className="relative">
                            <button
                                onClick={() => setShowSort(!showSort)}
                                className="flex items-center gap-2 px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-sm text-gray-300 hover:bg-white/10 transition-colors"
                            >
                                <SlidersHorizontal size={14} />
                                <span>{SORT_OPTIONS.find(o => o.value === sortBy)?.label || 'Sort'}</span>
                                <ChevronDown size={14} className={`transition-transform ${showSort ? 'rotate-180' : ''}`} />
                            </button>

                            {showSort && (
                                <div className="absolute right-0 mt-2 w-48 py-2 bg-[#1a1a24] border border-white/10 rounded-lg shadow-xl z-50">
                                    {SORT_OPTIONS.map(option => (
                                        <button
                                            key={option.value}
                                            onClick={() => {
                                                setSortBy(option.value);
                                                setShowSort(false);
                                            }}
                                            className={`w-full px-4 py-2 text-left text-sm transition-colors ${sortBy === option.value
                                                    ? 'bg-lime-500/20 text-lime-300'
                                                    : 'text-gray-400 hover:bg-white/5 hover:text-white'
                                                }`}
                                        >
                                            {option.label}
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* View Toggle */}
                        <div className="flex items-center bg-white/5 border border-white/10 rounded-lg p-1">
                            <button
                                onClick={() => setViewMode('cards')}
                                className={`p-2 rounded-md transition-colors ${viewMode === 'cards'
                                        ? 'bg-lime-500/20 text-lime-400'
                                        : 'text-gray-500 hover:text-white'
                                    }`}
                            >
                                <LayoutGrid size={16} />
                            </button>
                            <button
                                onClick={() => setViewMode('table')}
                                className={`p-2 rounded-md transition-colors ${viewMode === 'table'
                                        ? 'bg-lime-500/20 text-lime-400'
                                        : 'text-gray-500 hover:text-white'
                                    }`}
                            >
                                <List size={16} />
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
