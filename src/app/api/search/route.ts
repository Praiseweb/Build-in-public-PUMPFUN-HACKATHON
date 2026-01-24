import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { unstable_cache } from 'next/cache';
import { cacheConfig } from '@/lib/config';

export const dynamic = 'auto';

// Cached function to search projects
async function searchProjects(query: string, limit: number = 20) {
    if (cacheConfig.enabled) {
        const getCachedSearch = unstable_cache(
            async (searchQuery: string, searchLimit: number) => {
                const { data, error } = await supabase
                    .from('projects')
                    .select('*')
                    .eq('is_active', true)
                    .or(`name.ilike.%${searchQuery}%,symbol.ilike.%${searchQuery}%,description.ilike.%${searchQuery}%,twitter_url.ilike.%${searchQuery}%`)
                    .order('market_cap', { ascending: false })
                    .limit(searchLimit);

                if (error) {
                    console.error('Error searching projects:', error);
                    return [];
                }
                return data;
            },
            [`api-search-${query}-${limit}`],
            {
                revalidate: cacheConfig.revalidate.projects,
                tags: ['api-search']
            }
        );
        return getCachedSearch(query, limit);
    } else {
        const { data, error } = await supabase
            .from('projects')
            .select('*')
            .eq('is_active', true)
            .or(`name.ilike.%${query}%,symbol.ilike.%${query}%,description.ilike.%${query}%,twitter_url.ilike.%${query}%`)
            .order('market_cap', { ascending: false })
            .limit(limit);

        if (error) {
            console.error('Error searching projects:', error);
            return [];
        }
        return data;
    }
}

/**
 * GET /api/search
 * Search projects by name, symbol, description, or Twitter handle
 */
export async function GET(request: NextRequest) {
    const { searchParams } = new URL(request.url);

    const query = searchParams.get('q') || '';
    const limit = parseInt(searchParams.get('limit') || '20');

    // Validate query
    if (!query.trim()) {
        return NextResponse.json({
            success: false,
            error: 'Search query is required',
            usage: 'GET /api/search?q=bitcoin&limit=10'
        }, { status: 400 });
    }

    if (query.length < 2) {
        return NextResponse.json({
            success: false,
            error: 'Search query must be at least 2 characters'
        }, { status: 400 });
    }

    try {
        const projects = await searchProjects(query.trim(), limit);

        return NextResponse.json({
            success: true,
            data: projects,
            count: projects.length,
            query: query.trim(),
            cached: cacheConfig.enabled
        });

    } catch (error) {
        console.error('Search error:', error);
        return NextResponse.json(
            { success: false, error: 'Search failed' },
            { status: 500 }
        );
    }
}
