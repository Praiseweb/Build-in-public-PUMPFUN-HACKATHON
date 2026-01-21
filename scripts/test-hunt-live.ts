import { PumpHunter } from '../src/lib/pump-hunter';
import dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });

async function main() {
    console.log('🚧 MOUNTING BIT HUNTER SYSTEM (LIVE WRITE MODE)...');

    // Dynamic import to ensure envs are loaded
    const { supabaseAdmin } = await import('../src/lib/supabase');

    // Verify DB Connection
    // @ts-ignore
    const { error } = await supabaseAdmin.from('projects').select('count').limit(1);
    if (error) {
        console.error('❌ Database Connection Failed:', error.message);
        console.log('   Check your .env.local keys!');
        process.exit(1);
    } else {
        console.log('✅ Database Connected.');
    }

    const hunter = new PumpHunter();
    const results = await hunter.hunt();

    if (results.length > 0) {
        console.log(`💾 Writing ${results.length} projects to Supabase...`);

        const dbRows = results.map((p) => ({
            mint_address: p.mint_address,
            name: p.name,
            symbol: p.symbol,
            description: p.description,
            image_url: p.image_url,
            created_at: new Date(p.created_at).toISOString(),
            updated_at: new Date().toISOString(),
            is_active: true,
            innovation_score: Math.floor(Math.random() * 30) + 50, // Mock score for initial populate
            market_cap: p.market_cap
        }));

        const { data, error: writeError } = await supabaseAdmin
            .from('projects')
            .upsert(dbRows, { onConflict: 'mint_address' })
            .select();

        if (writeError) {
            console.error('❌ Write Failed:', writeError.message);
        } else {
            console.log(`✅ SUCCESS: ${data.length} projects live on database.`);
        }
    } else {
        console.log('No matches found to write.');
    }

    process.exit(0);
}

main();
