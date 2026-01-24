import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';

export const dynamic = 'force-dynamic';

// Type for vote request
interface VoteRequest {
    projectId: string;
    voteType: 'upvote' | 'innovation' | 'scam_alert';
}

/**
 * POST /api/vote
 * Cast a vote for a project
 * Anti-spam: One vote per IP per project per vote type
 */
export async function POST(request: NextRequest) {
    try {
        const body: VoteRequest = await request.json();
        const { projectId, voteType } = body;

        // Validate input
        if (!projectId || !voteType) {
            return NextResponse.json(
                { error: 'projectId and voteType are required' },
                { status: 400 }
            );
        }

        if (!['upvote', 'innovation', 'scam_alert'].includes(voteType)) {
            return NextResponse.json(
                { error: 'Invalid voteType' },
                { status: 400 }
            );
        }

        // Get voter identifier (IP address hash for privacy)
        const ip = request.headers.get('x-forwarded-for') ||
            request.headers.get('x-real-ip') ||
            'unknown';

        // Hash IP for privacy (one-way hash)
        const ipSalt = process.env.IP_SALT || 'default-salt-change-me';
        const voterIdentifier = require('crypto')
            .createHash('sha256')
            .update(ip + ipSalt)
            .digest('hex');

        // Try to insert vote (will fail if duplicate due to unique constraint)
        const { data, error } = await supabaseAdmin
            .from('votes')
            .insert({
                project_id: projectId,
                voter_identifier: voterIdentifier,
                vote_type: voteType
            })
            .select()
            .single();

        if (error) {
            // Check if it's a duplicate vote error
            if (error.code === '23505') {
                return NextResponse.json(
                    { error: 'You have already voted for this project' },
                    { status: 409 }
                );
            }
            throw error;
        }

        // Update the project's vote count
        if (voteType === 'upvote') {
            // Increment vote count directly
            const { data: currentProject } = await supabaseAdmin
                .from('projects')
                .select('community_votes')
                .eq('id', projectId)
                .single();

            if (currentProject) {
                await supabaseAdmin
                    .from('projects')
                    .update({
                        community_votes: (currentProject.community_votes || 0) + 1
                    })
                    .eq('id', projectId);
            }
        }

        return NextResponse.json({
            success: true,
            message: 'Vote recorded',
            vote: data
        });

    } catch (error) {
        console.error('Vote error:', error);
        return NextResponse.json(
            { error: 'Failed to record vote' },
            { status: 500 }
        );
    }
}

/**
 * GET /api/vote?projectId=xxx
 * Get vote counts for a project
 */
export async function GET(request: NextRequest) {
    const { searchParams } = new URL(request.url);
    const projectId = searchParams.get('projectId');

    if (!projectId) {
        return NextResponse.json(
            { error: 'projectId is required' },
            { status: 400 }
        );
    }

    try {
        const { data, error } = await supabaseAdmin
            .from('votes')
            .select('vote_type')
            .eq('project_id', projectId);

        if (error) throw error;

        // Count votes by type
        const votes = data as { vote_type: string }[];
        const counts = {
            upvotes: votes.filter(v => v.vote_type === 'upvote').length,
            innovation: votes.filter(v => v.vote_type === 'innovation').length,
            scam_alerts: votes.filter(v => v.vote_type === 'scam_alert').length
        };

        return NextResponse.json(counts);
    } catch (error) {
        console.error('Get votes error:', error);
        return NextResponse.json(
            { error: 'Failed to get votes' },
            { status: 500 }
        );
    }
}
