'use client';

import Link from 'next/link';
import { Radar, Search, Menu, X, Github, Twitter } from 'lucide-react';
import { useState } from 'react';

export function Header() {
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');

    return (
        <header className="sticky top-0 z-50 border-b border-white/5 bg-[#0a0a0f]/80 backdrop-blur-xl mx-4 lg:mx-10">
            <div className="container mx-auto px-4">
                <div className="flex items-center justify-between h-16">
                    {/* Logo */}
                    <Link href="/" className="flex items-center gap-2 group">
                        <div className="p-2 rounded-lg bg-lime-500/20 group-hover:bg-lime-500/30 transition-colors">
                            <Radar className="w-5 h-5 text-lime-400" />
                        </div>
                        <span className="font-black text-xl">
                            PUMP<span className="text-lime-400">RADAR</span>
                        </span>
                    </Link>

                    {/* Desktop Nav */}
                    <nav className="hidden md:flex items-center gap-6">
                        <Link href="/" className="text-sm text-gray-400 hover:text-white transition-colors">
                            Leaderboard
                        </Link>
                        <Link href="/projects" className="text-sm text-gray-400 hover:text-white transition-colors">
                            Projects
                        </Link>
                        <Link href="/submit" className="text-sm text-gray-400 hover:text-white transition-colors">
                            Submit Token
                        </Link>
                        <a
                            href="https://pump.fun"
                            target="_blank"
                            className="text-sm text-gray-400 hover:text-white transition-colors"
                        >
                            Pump.fun ↗
                        </a>
                    </nav>

                    {/* Search Bar (Desktop) */}
                    <div className="hidden md:flex items-center gap-4">
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                            <input
                                type="text"
                                placeholder="Search projects..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-64 pl-10 pr-4 py-2 bg-white/5 border border-white/10 rounded-lg text-sm text-white placeholder-gray-500 focus:outline-none focus:border-lime-500/50 focus:ring-1 focus:ring-lime-500/50 transition-all"
                            />
                        </div>

                        <div className="flex items-center gap-2">
                            <a
                                href="https://x.com/praisefad"
                                target="_blank"
                                className="p-2 text-gray-400 hover:text-white hover:bg-white/5 rounded-lg transition-colors"
                            >
                                <Twitter size={18} />
                            </a>
                            <a
                                href="https://github.com/Praiseweb/Build-in-public-PUMPFUN-HACKATHON"
                                target="_blank"
                                className="p-2 text-gray-400 hover:text-white hover:bg-white/5 rounded-lg transition-colors"
                            >
                                <Github size={18} />
                            </a>
                        </div>
                    </div>

                    {/* Mobile Menu Button */}
                    <button
                        className="md:hidden p-2 text-gray-400 hover:text-white"
                        onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                    >
                        {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
                    </button>
                </div>

                {/* Mobile Menu */}
                {mobileMenuOpen && (
                    <div className="md:hidden py-4 border-t border-white/5">
                        <div className="relative mb-4">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                            <input
                                type="text"
                                placeholder="Search projects..."
                                className="w-full pl-10 pr-4 py-2 bg-white/5 border border-white/10 rounded-lg text-sm text-white placeholder-gray-500 focus:outline-none focus:border-lime-500/50"
                            />
                        </div>
                        <nav className="flex flex-col gap-2">
                            <Link href="/" className="px-4 py-2 text-gray-400 hover:text-white hover:bg-white/5 rounded-lg transition-colors">
                                Leaderboard
                            </Link>
                            <Link href="/projects" className="px-4 py-2 text-gray-400 hover:text-white hover:bg-white/5 rounded-lg transition-colors">
                                Projects
                            </Link>
                            <Link href="/submit" className="px-4 py-2 text-gray-400 hover:text-white hover:bg-white/5 rounded-lg transition-colors">
                                Submit Token
                            </Link>
                        </nav>
                    </div>
                )}
            </div>
        </header>
    );
}
