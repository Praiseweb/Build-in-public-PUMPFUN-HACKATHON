import { Project } from '@/lib/types';
import { cacheConfig } from '@/lib/config';
import { ProjectCard } from '@/components/ProjectCard';
import { Header } from '@/components/Header';
import { StatsBar } from '@/components/StatsBar';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

export const revalidate = cacheConfig.enabled ? cacheConfig.revalidate.projects : 0;

// Fetch projects from API
async function getProjects(): Promise<Project[]> {
    try {
        const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
        const response = await fetch(`${baseUrl}/api/projects?limit=200`, {
            next: { revalidate: cacheConfig.enabled ? cacheConfig.revalidate.projects : 0 }
        });

        if (!response.ok) {
            console.error('Error fetching projects from API:', response.statusText);
            return [];
        }

        const result = await response.json();
        return result.success ? result.projects : [];
    } catch (error) {
        console.error('Error fetching projects:', error);
        return [];
    }
}

// Get total stats from API
async function getTotalStats() {
    try {
        const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
        const response = await fetch(`${baseUrl}/api/stats`, {
            next: { revalidate: cacheConfig.enabled ? cacheConfig.revalidate.projects : 0 }
        });

        if (!response.ok) {
            console.error('Error fetching stats from API:', response.statusText);
            return { totalMarketCap: 0, topGainer: null, totalProjects: 0 };
        }

        const result = await response.json();
        return result.success ? result.data : { totalMarketCap: 0, topGainer: null, totalProjects: 0 };
    } catch (error) {
        console.error('Error fetching stats:', error);
        return { totalMarketCap: 0, topGainer: null, totalProjects: 0 };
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
