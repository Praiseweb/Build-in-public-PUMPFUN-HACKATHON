import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { unstable_cache } from 'next/cache';
import { cacheConfig } from '@/lib/config';

export const dynamic = 'auto';

// Cached function to get all projects
async function getAllProjects(sort: string = 'market_cap', order: string = 'desc', limit: number = 50, search?: string) {
    if (cacheConfig.enabled) {
        const getCachedProjects = unstable_cache(
            async () => {
                let query = supabase
                    .from('projects')
                    .select('*')
                    .eq('is_active', true);

                // Search filter
                if (search) {
                    query = query.or(`name.ilike.%${search}%,symbol.ilike.%${search}%,description.ilike.%${search}%`);
                }

                // Sorting
                const ascending = order === 'asc';
                switch (sort) {
                    case 'votes':
                        query = query.order('community_votes', { ascending });
                        break;
                    case 'newest':
                        query = query.order('created_at', { ascending });
                        break;
                    case 'score':
                        query = query.order('innovation_score', { ascending });
                        break;
                    case 'market_cap':
                    default:
                        query = query.order('market_cap', { ascending });
                }

                query = query.limit(limit);

                const { data, error } = await query;

                if (error) {
                    console.error('Error fetching projects:', error);
                    return [];
                }
                return data;
            },
            [`api-projects-${sort}-${order}-${limit}-${search || 'all'}`],
            {
                revalidate: cacheConfig.revalidate.projects,
                tags: ['api-projects']
            }
        );
        return getCachedProjects();
    } else {
        let query = supabase
            .from('projects')
            .select('*')
            .eq('is_active', true);

        // Search filter
        if (search) {
            query = query.or(`name.ilike.%${search}%,symbol.ilike.%${search}%,description.ilike.%${search}%`);
        }

        // Sorting
        const ascending = order === 'asc';
        switch (sort) {
            case 'votes':
                query = query.order('community_votes', { ascending });
                break;
            case 'newest':
                query = query.order('created_at', { ascending });
                break;
            case 'score':
                query = query.order('innovation_score', { ascending });
                break;
            case 'market_cap':
            default:
                query = query.order('market_cap', { ascending });
        }

        query = query.limit(limit);

        const { data, error } = await query;

        if (error) {
            console.error('Error fetching projects:', error);
            return [];
        }
        return data;
    }
}

/**
 * GET /api/projects
 * Get all projects with optional filtering and sorting
 */
export async function GET(request: NextRequest) {
    const { searchParams } = new URL(request.url);

    const sort = searchParams.get('sort') || 'market_cap';
    const order = searchParams.get('order') || 'desc';
    const limit = parseInt(searchParams.get('limit') || '50');
    const search = searchParams.get('search');

    try {
        const projects = await getAllProjects(sort, order, limit, search || undefined);

        return NextResponse.json({
            success: true,
            projects: projects,
            count: projects.length,
            cached: cacheConfig.enabled,
            params: { sort, order, limit, search }
        });

    } catch (error) {
        console.error('Get projects error:', error);
        return NextResponse.json(
            { success: false, error: 'Failed to fetch projects' },
            { status: 500 }
        );
    }
}
