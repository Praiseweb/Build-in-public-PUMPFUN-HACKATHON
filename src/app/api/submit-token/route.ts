import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';

export async function POST(request: NextRequest) {
    try {
        const { tokenData, submitterIp, socials } = await request.json();
        
        console.log('Received submission:', {
            mint: tokenData?.mint,
            name: tokenData?.name,
            submitterIp
        });

        // Validate required fields
        if (!tokenData || !tokenData.mint) {
            return NextResponse.json(
                { message: 'Invalid token data' },
                { status: 400 }
            );
        }

        // Check rate limiting (1 submission per IP per hour)
        const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000).toISOString();
        
        const { data: recentSubmission, error: rateLimitError } = await supabaseAdmin
            .from('projects')
            .select('id')
            .eq('submitter_ip', submitterIp)
            .gte('submitted_at', oneHourAgo)
            .limit(1);

        if (rateLimitError) {
            console.error('Rate limit check error:', rateLimitError);
            return NextResponse.json(
                { message: 'Internal server error' },
                { status: 500 }
            );
        }

        if (recentSubmission && recentSubmission.length > 0) {
            return NextResponse.json(
                { message: 'Rate limit exceeded: Only 1 submission per IP per hour' },
                { status: 429 }
            );
        }

        // Check if token already exists
        const { data: existingToken, error: checkError } = await supabaseAdmin
            .from('projects')
            .select('id, is_submitted')
            .eq('mint_address', tokenData.mint)
            .single();

        if (checkError && checkError.code !== 'PGRST116') {
            console.error('Check existing token error:', checkError);
            return NextResponse.json(
                { message: 'Internal server error' },
                { status: 500 }
            );
        }

        // If token exists and was already submitted, return error
        if (existingToken && existingToken.is_submitted) {
            return NextResponse.json(
                { message: 'This token has already been submitted' },
                { status: 409 }
            );
        }

        // Prepare the project data
        const projectData = {
            mint_address: tokenData.mint,
            name: tokenData.name,
            symbol: tokenData.symbol,
            description: tokenData.description || null,
            image_url: tokenData.image_uri || null,
            twitter_url: socials?.twitter || null, // Use socials from request
            telegram_url: socials?.telegram || null,
            website_url: socials?.website || null,
            instagram_url: socials?.instagram || null, // New field
            market_cap: Math.floor(tokenData.usd_market_cap || 0), // Convert to integer
            volume_24h: 0, // Not provided by Pump.fun API
            price_change_24h: 0, // Not provided by Pump.fun API
            price_usd: 0, // Not provided by Pump.fun API
            community_votes: 0,
            innovation_score: 0, // Default score
            is_active: true,
            is_hackathon: false, // Submitted tokens are not necessarily hackathon projects
            match_reason: 'Community submission',
            
            // Pump.fun specific data
            bonding_curve: tokenData.bonding_curve || null,
            associated_bonding_curve: tokenData.associated_bonding_curve || null,
            creator: tokenData.creator || null,
            pump_created_timestamp: tokenData.created_timestamp || null,
            complete: tokenData.complete || false,
            virtual_sol_reserves: Math.floor(tokenData.virtual_sol_reserves || 0), // Convert to integer
            virtual_token_reserves: Math.floor(tokenData.virtual_token_reserves || 0), // Convert to integer
            total_supply: Math.floor(tokenData.total_supply || 0), // Convert to integer
            last_trade_timestamp: tokenData.last_trade_timestamp || null,
            ath_market_cap: Math.floor(tokenData.ath_market_cap || 0), // Convert to integer
            
            // Submission tracking
            is_submitted: true,
            submitted_at: new Date().toISOString(),
            submitter_ip: submitterIp,
            
            // Update timestamp
            updated_at: new Date().toISOString(),
        };

        // Upsert the token (update if exists, insert if new)
        const { data, error: upsertError } = await supabaseAdmin
            .from('projects')
            .upsert(projectData, { 
                onConflict: 'mint_address',
                ignoreDuplicates: false 
            })
            .select()
            .single();

        if (upsertError) {
            console.error('Upsert error details:', {
                error: upsertError,
                message: upsertError.message,
                details: upsertError.details,
                hint: upsertError.hint,
                code: upsertError.code
            });
            return NextResponse.json(
                { message: `Failed to save token: ${upsertError.message}` },
                { status: 500 }
            );
        }

        // Store the raw Pump.fun response in raw_scans for audit
        const { error: rawScanError } = await supabaseAdmin
            .from('raw_scans')
            .insert({
                mint_address: tokenData.mint,
                name: tokenData.name,
                symbol: tokenData.symbol,
                description: tokenData.description || null,
                image_url: tokenData.image_uri || null,
                twitter_url: socials?.twitter || null,
                telegram_url: socials?.telegram || null,
                website_url: socials?.website || null,
                instagram_url: socials?.instagram || null,
                market_cap: Math.floor(tokenData.usd_market_cap || 0), // Convert to integer
                created_at: tokenData.created_timestamp || null,
                is_hackathon: false,
                match_reason: 'Community submission',
                raw_data: tokenData,
            });

        if (rawScanError) {
            console.error('Raw scan error:', rawScanError);
            // Don't fail the request if raw scan fails
        }

        return NextResponse.json({
            success: true,
            message: 'Token submitted successfully',
            projectId: data.id,
        });

    } catch (error) {
        console.error('Submit token error:', error);
        return NextResponse.json(
            { message: 'Internal server error' },
            { status: 500 }
        );
    }
}
