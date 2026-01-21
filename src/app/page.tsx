import { supabase } from '@/lib/supabase';
import { Dashboard } from '@/components/Dashboard';
import { Project } from '@/lib/types';

export const revalidate = 60; // Refresh every 60 seconds

async function getProjects() {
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
