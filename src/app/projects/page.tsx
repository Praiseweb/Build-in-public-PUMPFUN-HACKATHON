import { supabase } from '@/lib/supabase';
import { Project } from '@/lib/types';
import { cacheConfig } from '@/lib/config';
import { ProjectCard } from '@/components/ProjectCard';
import { Header } from '@/components/Header';
import { StatsBar } from '@/components/StatsBar';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { unstable_cache } from 'next/cache';

export const revalidate = cacheConfig.enabled ? cacheConfig.revalidate.projects : 0;

async function getProjects(): Promise<Project[]> {
    if (cacheConfig.enabled) {
        const getCachedProjects = unstable_cache(
            async () => {
                const { data, error } = await supabase
                    .from('projects')
                    .select('*')
                    .eq('is_active', true)
                    .order('market_cap', { ascending: false });

                if (error) {
                    console.error('Error fetching projects:', error);
                    return [];
                }
                return data as Project[];
            },
            ['all-projects'],
            {
                revalidate: cacheConfig.revalidate.projects,
                tags: ['all-projects']
            }
        );
        return getCachedProjects();
    } else {
        // No caching - fetch directly
        const { data, error } = await supabase
            .from('projects')
            .select('*')
            .eq('is_active', true)
            .order('market_cap', { ascending: false });

        if (error) {
            console.error('Error fetching projects:', error);
            return [];
        }
        return data as Project[];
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

export default async function ProjectsPage() {
    const [projects, totalStats] = await Promise.all([
        getProjects(),
        getTotalStats()
    ]);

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
                <div className="container mx-auto px-4 py-8">
                    {/* Header */}
                    <div className="mb-8">
                        <Link
                            href="/"
                            className="inline-flex items-center gap-2 text-gray-400 hover:text-white transition-colors mb-6"
                        >
                            <ArrowLeft size={16} />
                            Back to Home
                        </Link>
                        
                        <div className="flex items-center justify-between">
                            <div>
                                <h1 className="text-4xl font-black text-white mb-2">All Projects</h1>
                                <p className="text-gray-400">{projects.length} projects tracked</p>
                            </div>
                        </div>
                    </div>

                    {/* Projects Grid */}
                    {projects.length === 0 ? (
                        <div className="text-center py-20">
                            <p className="text-gray-500 text-lg">No projects found</p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {projects.map((project, index) => (
                                <ProjectCard
                                    key={project.id}
                                    project={project}
                                    rank={index + 1}
                                />
                            ))}
                        </div>
                    )}
                </div>
            </main>
        </>
    );
}
