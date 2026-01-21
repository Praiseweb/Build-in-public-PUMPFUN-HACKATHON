import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export const dynamic = 'force-dynamic';

/**
 * GET /api/projects/[mint]
 * Get a single project by mint address
 */
export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ mint: string }> }
) {
    const { mint } = await params;

    if (!mint) {
        return NextResponse.json(
            { error: 'Mint address is required' },
            { status: 400 }
        );
    }

    try {
        const { data, error } = await supabase
            .from('projects')
            .select('*')
            .eq('mint_address', mint)
            .single();

        if (error) {
            if (error.code === 'PGRST116') {
                return NextResponse.json(
                    { error: 'Project not found' },
                    { status: 404 }
                );
            }
            throw error;
        }

        return NextResponse.json(data);

    } catch (error) {
        console.error('Get project error:', error);
        return NextResponse.json(
            { error: 'Failed to fetch project' },
            { status: 500 }
        );
    }
}
