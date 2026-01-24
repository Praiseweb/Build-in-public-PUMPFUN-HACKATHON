
import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import path from 'path';

// Load env 
dotenv.config({ path: path.resolve(process.cwd(), '.env.local') });

const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
);

async function checkData() {
    console.log('🔍 Inspecting Data Quality...');

    const { data: projects, error } = await supabase
        .from('projects')
        .select('name, symbol, description, market_cap, image_url')
        .order('market_cap', { ascending: false })
        .limit(25);

    if (error) {
        console.error('Error:', error);
        return;
    }

    console.log(`Found ${projects.length} projects. Top 25:`);
    projects.forEach(p => {
        console.log(`\n------------------------------------------------`);
        console.log(`Name:   ${p.name} ($${p.symbol})`);
        console.log(`MCap:   $${p.market_cap.toLocaleString()}`);
        console.log(`Desc:   ${p.description?.slice(0, 100)}...`);
        console.log(`Image:  ${p.image_url ? '✅ Found' : '❌ Missing'}`);
    });
}

checkData();
