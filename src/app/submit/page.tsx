'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { Search, Plus, ExternalLink, AlertCircle, CheckCircle, Loader2 } from 'lucide-react';
import Link from 'next/link';

interface PumpFunData {
    mint: string;
    name: string;
    symbol: string;
    description: string;
    image_uri: string;
    metadata_uri: string;
    bonding_curve: string;
    associated_bonding_curve: string;
    creator: string;
    created_timestamp: number;
    complete: boolean;
    virtual_sol_reserves: number;
    virtual_token_reserves: number;
    total_supply: number;
    show_name: boolean;
    last_trade_timestamp: number;
    market_cap: number;
    nsfw: boolean;
    inverted: boolean;
    is_banned: boolean;
    pump_swap_pool: string;
    real_sol_reserves: number;
    real_token_reserves: number;
    updated_at: number;
    livestream_ban_expiry: number;
    last_reply: number;
    reply_count: number;
    is_currently_live: boolean;
    ath_market_cap: number;
    ath_market_cap_timestamp: number;
    hide_banner: boolean;
    program: string;
    token_program: string;
    usd_market_cap: number;
}

export default function SubmitTokenPage() {
    const router = useRouter();
    const [mintAddress, setMintAddress] = useState('');
    const [loading, setLoading] = useState(false);
    const [tokenData, setTokenData] = useState<PumpFunData | null>(null);
    const [editedDescription, setEditedDescription] = useState('');
    const [socials, setSocials] = useState({
        twitter: '',
        website: '',
        instagram: '',
        telegram: ''
    });
    const [socialErrors, setSocialErrors] = useState({
        twitter: '',
        website: '',
        instagram: '',
        telegram: ''
    });
    const [error, setError] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [submitted, setSubmitted] = useState(false);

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

    const fetchToken = async () => {
        if (!mintAddress.trim()) {
            setError('Please enter a mint address');
            return;
        }

        setLoading(true);
        setError('');
        setTokenData(null);

        try {
            const response = await fetch(`/api/pumpfun/${mintAddress.trim()}`);
            
            if (!response.ok) {
                const error = await response.json();
                if (response.status === 404) {
                    setError('Token not found. Please check the mint address.');
                } else {
                    setError(error.error || 'Failed to fetch token data. Please try again.');
                }
                return;
            }

            const data = await response.json();
            
            if (data.is_banned) {
                setError('This token has been banned and cannot be submitted.');
                return;
            }

            if (data.nsfw) {
                setError('NSFW tokens cannot be submitted.');
                return;
            }

            setTokenData(data);
            setEditedDescription(data.description || '');
        } catch (err) {
            setError('Failed to fetch token data. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    // Validation functions
    const validateTwitter = (value: string) => {
        if (!value.trim()) {
            return 'Twitter/X account is required';
        }
        const twitterRegex = /^https:\/\/(twitter\.com|x\.com)\/.+/i;
        if (!twitterRegex.test(value.trim())) {
            return 'Twitter must be a valid URL starting with https:// (e.g., https://x.com/yourproject)';
        }
        return '';
    };

    const validateWebsite = (value: string) => {
        if (!value.trim()) return '';
        const websiteRegex = /^https:\/\/.+/i;
        if (!websiteRegex.test(value.trim())) {
            return 'Website must be a valid URL starting with https://';
        }
        return '';
    };

    const validateInstagram = (value: string) => {
        if (!value.trim()) return '';
        const instagramRegex = /^https:\/\/(instagram\.com|www\.instagram\.com)\/.+/i;
        if (!instagramRegex.test(value.trim())) {
            return 'Instagram must be a valid URL starting with https:// (e.g., https://instagram.com/yourproject)';
        }
        return '';
    };

    const validateTelegram = (value: string) => {
        if (!value.trim()) return '';
        const telegramRegex = /^https:\/\/(t\.me|telegram\.me|www\.t\.me)\/.+/i;
        if (!telegramRegex.test(value.trim())) {
            return 'Telegram must be a valid URL starting with https:// (e.g., https://t.me/yourproject)';
        }
        return '';
    };

    const submitToken = async () => {
        if (!tokenData) return;

        // Validate all fields
        const newErrors = {
            twitter: validateTwitter(socials.twitter),
            website: validateWebsite(socials.website),
            instagram: validateInstagram(socials.instagram),
            telegram: validateTelegram(socials.telegram)
        };

        // If there are any errors, show them and stop
        if (Object.values(newErrors).some(error => error)) {
            setSocialErrors(newErrors);
            return;
        }

        setSubmitting(true);
        setError('');
        setSocialErrors({ twitter: '', website: '', instagram: '', telegram: '' });

        try {
            // Get client IP for rate limiting
            const ipResponse = await fetch('https://api.ipify.org?format=json');
            const { ip } = await ipResponse.json();

            const response = await fetch('/api/submit-token', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    tokenData: {
                        ...tokenData,
                        description: editedDescription, // Use edited description
                    },
                    socials, // Include social links at the top level
                    submitterIp: ip,
                }),
            });

            if (!response.ok) {
                const error = await response.json();
                setError(error.message || 'Failed to submit token.');
                return;
            }

            setSubmitted(true);
            setTimeout(() => {
                router.push('/');
            }, 3000);
        } catch (err) {
            setError('Failed to submit token. Please try again.');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <main className="min-h-screen pt-20">
            <div className="container mx-auto px-4 py-8 max-w-4xl">
                {/* Header */}
                <div className="text-center mb-8">
                    <motion.h1 
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="text-4xl font-black text-white mb-4"
                    >
                        Submit Your Token
                    </motion.h1>
                    <p className="text-gray-400">
                        Submit your Pump.fun token to be featured on the leaderboard
                    </p>
                </div>

                {/* Input Form */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="glass-card rounded-xl p-6 mb-6"
                >
                    <div className="flex gap-4">
                        <div className="flex-1">
                            <input
                                type="text"
                                value={mintAddress}
                                onChange={(e) => setMintAddress(e.target.value)}
                                placeholder="Enter token mint address..."
                                className="w-full bg-black/30 border border-white/10 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-lime-500/50 transition-colors font-mono"
                                onKeyPress={(e) => e.key === 'Enter' && fetchToken()}
                            />
                        </div>
                        <button
                            onClick={fetchToken}
                            disabled={loading}
                            className="px-6 py-3 bg-lime-500 hover:bg-lime-400 text-black font-bold rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                        >
                            {loading ? (
                                <Loader2 size={20} className="animate-spin" />
                            ) : (
                                <Search size={20} />
                            )}
                            {loading ? 'Searching...' : 'Search'}
                        </button>
                    </div>

                    {error && (
                        <div className="mt-4 p-3 bg-red-500/10 border border-red-500/20 rounded-lg flex items-center gap-3 text-red-400">
                            <AlertCircle size={18} />
                            <span>{error}</span>
                        </div>
                    )}
                </motion.div>

                {/* Token Preview */}
                {tokenData && !submitted && (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                        className="glass-card rounded-xl p-6 mb-6"
                    >
                        <h2 className="text-xl font-bold text-white mb-4">Token Preview</h2>
                        
                        <div className="flex gap-6 mb-6">
                            <div className="w-20 h-20 rounded-2xl overflow-hidden border border-white/10 bg-white/5 flex-shrink-0">
                                {tokenData.image_uri ? (
                                    <img
                                        src={tokenData.image_uri}
                                        alt={tokenData.name}
                                        className="w-full h-full object-cover"
                                    />
                                ) : (
                                    <div className="w-full h-full flex items-center justify-center text-xl font-bold text-gray-600">
                                        {tokenData.symbol.slice(0, 2)}
                                    </div>
                                )}
                            </div>

                            <div className="flex-1">
                                <h3 className="text-2xl font-bold text-white mb-1">{tokenData.name}</h3>
                                <p className="font-mono text-lime-400">${tokenData.symbol}</p>
                            </div>

                            <div className="text-right">
                                <div className="text-sm text-gray-500 mb-1">Market Cap</div>
                                <div className="text-2xl font-black text-white">
                                    {formatMoney(tokenData.usd_market_cap)}
                                </div>
                            </div>
                        </div>

                        {/* Editable Description Section */}
                        <div className="mb-6">
                            <div className="flex items-center justify-between mb-2">
                                <label className="text-sm font-semibold text-white">Project Description</label>
                                <span className="text-xs text-gray-500">
                                    {editedDescription.length}/500
                                </span>
                            </div>
                            <textarea
                                value={editedDescription}
                                onChange={(e) => setEditedDescription(e.target.value)}
                                placeholder="Add a compelling description for your token project..."
                                className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-lime-500/50 focus:ring-2 focus:ring-lime-500/20 transition-all resize-none"
                                rows={4}
                                maxLength={500}
                            />
                            <p className="text-xs text-gray-500 mt-2">
                                💡 Tip: Write a clear description to help others understand your project
                            </p>
                        </div>

                        {/* Social Links Section */}
                        <div className="mb-6">
                            <h4 className="text-sm font-semibold text-white mb-4">Social Links</h4>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="text-xs text-gray-500 mb-1 block">Twitter / X *</label>
                                    <input
                                        type="text"
                                        value={socials.twitter}
                                        onChange={(e) => {
                                            setSocials({...socials, twitter: e.target.value});
                                            setSocialErrors({...socialErrors, twitter: validateTwitter(e.target.value)});
                                        }}
                                        placeholder="https://x.com/yourproject"
                                        className={`w-full bg-white/5 border rounded-lg px-4 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-lime-500/50 transition-all ${
                                            socialErrors.twitter ? 'border-red-500/50' : 'border-white/10'
                                        }`}
                                    />
                                    {socialErrors.twitter && (
                                        <p className="text-xs text-red-400 mt-1">{socialErrors.twitter}</p>
                                    )}
                                </div>
                                <div>
                                    <label className="text-xs text-gray-500 mb-1 block">Website</label>
                                    <input
                                        type="text"
                                        value={socials.website}
                                        onChange={(e) => {
                                            setSocials({...socials, website: e.target.value});
                                            setSocialErrors({...socialErrors, website: validateWebsite(e.target.value)});
                                        }}
                                        placeholder="https://yourproject.com"
                                        className={`w-full bg-white/5 border rounded-lg px-4 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-lime-500/50 transition-all ${
                                            socialErrors.website ? 'border-red-500/50' : 'border-white/10'
                                        }`}
                                    />
                                    {socialErrors.website && (
                                        <p className="text-xs text-red-400 mt-1">{socialErrors.website}</p>
                                    )}
                                </div>
                                <div>
                                    <label className="text-xs text-gray-500 mb-1 block">Instagram</label>
                                    <input
                                        type="text"
                                        value={socials.instagram}
                                        onChange={(e) => {
                                            setSocials({...socials, instagram: e.target.value});
                                            setSocialErrors({...socialErrors, instagram: validateInstagram(e.target.value)});
                                        }}
                                        placeholder="https://instagram.com/yourproject"
                                        className={`w-full bg-white/5 border rounded-lg px-4 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-lime-500/50 transition-all ${
                                            socialErrors.instagram ? 'border-red-500/50' : 'border-white/10'
                                        }`}
                                    />
                                    {socialErrors.instagram && (
                                        <p className="text-xs text-red-400 mt-1">{socialErrors.instagram}</p>
                                    )}
                                </div>
                                <div>
                                    <label className="text-xs text-gray-500 mb-1 block">Telegram</label>
                                    <input
                                        type="text"
                                        value={socials.telegram}
                                        onChange={(e) => {
                                            setSocials({...socials, telegram: e.target.value});
                                            setSocialErrors({...socialErrors, telegram: validateTelegram(e.target.value)});
                                        }}
                                        placeholder="https://t.me/yourproject"
                                        className={`w-full bg-white/5 border rounded-lg px-4 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-lime-500/50 transition-all ${
                                            socialErrors.telegram ? 'border-red-500/50' : 'border-white/10'
                                        }`}
                                    />
                                    {socialErrors.telegram && (
                                        <p className="text-xs text-red-400 mt-1">{socialErrors.telegram}</p>
                                    )}
                                </div>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                            <div className="bg-white/5 rounded-lg p-3">
                                <div className="text-xs text-gray-500 mb-1">Total Supply</div>
                                <div className="text-sm font-mono text-white">
                                    {formatNumber(tokenData.total_supply)}
                                </div>
                            </div>
                            <div className="bg-white/5 rounded-lg p-3">
                                <div className="text-xs text-gray-500 mb-1">Virtual SOL Reserves</div>
                                <div className="text-sm font-mono text-white">
                                    {formatNumber(tokenData.virtual_sol_reserves)}
                                </div>
                            </div>
                            <div className="bg-white/5 rounded-lg p-3">
                                <div className="text-xs text-gray-500 mb-1">Virtual Token Reserves</div>
                                <div className="text-sm font-mono text-white">
                                    {formatNumber(tokenData.virtual_token_reserves)}
                                </div>
                            </div>
                            <div className="bg-white/5 rounded-lg p-3">
                                <div className="text-xs text-gray-500 mb-1">Creator</div>
                                <code className="text-xs font-mono text-gray-400">
                                    {tokenData.creator.slice(0, 8)}...{tokenData.creator.slice(-8)}
                                </code>
                            </div>
                        </div>

                        <div className="flex items-center justify-between">
                            <a
                                href={`https://pump.fun/coin/${tokenData.mint}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center gap-2 text-lime-400 hover:text-lime-300 transition-colors"
                            >
                                View on Pump.fun <ExternalLink size={16} />
                            </a>

                            <button
                                onClick={submitToken}
                                disabled={submitting}
                                className="px-6 py-3 bg-lime-500 hover:bg-lime-400 text-black font-bold rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                            >
                                {submitting ? (
                                    <Loader2 size={20} className="animate-spin" />
                                ) : (
                                    <Plus size={20} />
                                )}
                                {submitting ? 'Submitting...' : 'Submit to Leaderboard'}
                            </button>
                        </div>
                    </motion.div>
                )}

                {/* Success Message */}
                {submitted && (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="glass-card rounded-xl p-8 text-center"
                    >
                        <div className="w-16 h-16 bg-lime-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                            <CheckCircle className="text-lime-400" size={32} />
                        </div>
                        <h2 className="text-2xl font-bold text-white mb-2">Token Submitted!</h2>
                        <p className="text-gray-400 mb-4">
                            Your token has been successfully submitted to the leaderboard.
                        </p>
                        <p className="text-sm text-gray-500">
                            Redirecting to homepage in 3 seconds...
                        </p>
                    </motion.div>
                )}

                {/* Info Box */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    className="glass-card rounded-xl p-6 mt-6"
                >
                    <h3 className="text-lg font-bold text-white mb-3">Submission Guidelines</h3>
                    <ul className="space-y-2 text-sm text-gray-400">
                        <li className="flex items-start gap-2">
                            <span className="text-lime-400 mt-1">•</span>
                            Only tokens from Pump.fun can be submitted
                        </li>
                        <li className="flex items-start gap-2">
                            <span className="text-lime-400 mt-1">•</span>
                            Tokens must be initialized and not banned
                        </li>
                        <li className="flex items-start gap-2">
                            <span className="text-lime-400 mt-1">•</span>
                            NSFW or inappropriate content will be rejected
                        </li>
                        <li className="flex items-start gap-2">
                            <span className="text-lime-400 mt-1">•</span>
                            One submission per IP address per hour
                        </li>
                        <li className="flex items-start gap-2">
                            <span className="text-lime-400 mt-1">•</span>
                            Tokens are subject to review before appearing on the leaderboard
                        </li>
                    </ul>
                </motion.div>
            </div>
        </main>
    );
}
