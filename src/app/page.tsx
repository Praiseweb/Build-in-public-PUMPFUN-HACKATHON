import { Dashboard } from '@/components/Dashboard';
import { supabase } from '@/lib/supabase';
import { Project } from '@/lib/types';
import { cacheConfig } from '@/lib/config';

export const revalidate = cacheConfig.enabled ? cacheConfig.revalidate.projects : 0;

// Direct DB Query for Server Component (Faster & More Reliable)
async function getProjects(): Promise<Project[]> {
    const { data } = await supabase
        .from('projects')
        .select('*')
        .eq('is_active', true)
        .order('market_cap', { ascending: false })
        .limit(200);

    return (data as Project[]) || [];
}

export default async function Home() {
    const projects = await getProjects();

    return <Dashboard projects={projects} />;
}
