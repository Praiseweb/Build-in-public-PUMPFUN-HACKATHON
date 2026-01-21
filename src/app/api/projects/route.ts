import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export const dynamic = 'force-dynamic';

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

        if (error) throw error;

        return NextResponse.json({
            projects: data,
            count: data.length
        });

    } catch (error) {
        console.error('Get projects error:', error);
        return NextResponse.json(
            { error: 'Failed to fetch projects' },
            { status: 500 }
        );
    }
}
