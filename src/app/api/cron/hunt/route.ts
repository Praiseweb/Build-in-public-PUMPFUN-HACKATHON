import { NextResponse } from 'next/server';
import { PumpHunter } from '@/lib/pump-hunter';
import { supabaseAdmin } from '@/lib/supabase';
import { ScrapedProject } from '@/lib/types';

// Vercel Cron timeout is 10s on free, 60s on Pro.
// We keep our logic fast.
export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
    try {
        // Secure Cron Job
        const authHeader = request.headers.get('authorization');
        // Only enforce in production or if secret is set
        if (process.env.CRON_SECRET && authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
            return new Response('Unauthorized', { status: 401 });
        }

        console.log('⏰ Cron Job Started: Hunt');
        const hunter = new PumpHunter();
        const findings = await hunter.hunt();

        if (findings.length === 0) {
            return NextResponse.json({ message: 'No new projects found.', found: 0 });
        }

        // Prepare data for insertion
        // We map our ScrapedProject type to the Database Schema
        const dbRows = findings.map((p) => ({
            mint_address: p.mint_address,
            name: p.name,
            symbol: p.symbol,
            description: p.description,
            image_url: p.image_url,
            // Map matched content to where we can
            created_at: new Date(p.created_at).toISOString(),
            updated_at: new Date().toISOString(),
            is_active: true,
            // Innovation score defaults to 0, but if we found it early, maybe give it 10?
            innovation_score: 10,
            market_cap: p.market_cap
        }));

        // Upsert to Database
        // onConflict: 'mint_address' means if it exists, we update it (refreshing mcap/desc)
        const { data, error } = await supabaseAdmin
            .from('projects')
            .upsert(dbRows, { onConflict: 'mint_address' })
            .select();

        if (error) {
            console.error('Database Upsert Error:', error);
            return NextResponse.json({ error: error.message }, { status: 500 });
        }

        console.log(`💾 Saved/Updated ${data.length} projects.`);

        return NextResponse.json({
            success: true,
            found: findings.length,
            saved: data.length,
            projects: data.map(d => d.symbol)
        });

    } catch (error) {
        console.error('Cron Execution Failed:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
