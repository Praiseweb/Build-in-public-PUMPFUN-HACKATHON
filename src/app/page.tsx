import { Dashboard } from '@/components/Dashboard';
import { Project } from '@/lib/types';
import { cacheConfig } from '@/lib/config';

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

export default async function Home() {
    const projects = await getProjects();

    return <Dashboard projects={projects} />;
}
