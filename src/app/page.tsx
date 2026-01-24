import { supabase } from '@/lib/supabase';
import { Dashboard } from '@/components/Dashboard';
import { Project } from '@/lib/types';
import { cacheConfig } from '@/lib/config';
import { unstable_cache } from 'next/cache';

export const revalidate = cacheConfig.enabled ? cacheConfig.revalidate.projects : 0;

async function getProjects() {
  if (cacheConfig.enabled) {
    const getCachedProjects = unstable_cache(
      async () => {
        const { data } = await supabase
          .from('projects')
          .select('*')
          .eq('is_active', true)
          .order('market_cap', { ascending: false })
          .limit(200);

        return (data as Project[]) || [];
      },
      ['leaderboard-projects'],
      {
        revalidate: cacheConfig.revalidate.projects,
        tags: ['leaderboard-projects']
      }
    );
    return getCachedProjects();
  } else {
    // No caching - fetch directly
    const { data } = await supabase
      .from('projects')
      .select('*')
      .eq('is_active', true)
      .order('market_cap', { ascending: false })
      .limit(200);

    return (data as Project[]) || [];
  }
}

export default async function Home() {
  const projects = await getProjects();

  return <Dashboard projects={projects} />;
}
