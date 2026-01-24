
import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import path from 'path';

// Load env 
dotenv.config({ path: path.resolve(process.cwd(), '.env.local') });

const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
);

async function clearProjects() {
    console.log('🧹 Clearing Projects Table...');

    // Delete all rows
    const { error } = await supabase
        .from('projects')
        .delete()
        .neq('id', '00000000-0000-0000-0000-000000000000'); // Delete everything (hack for "all")

    if (error) {
        console.error('Error clearing DB:', error);
    } else {
        console.log('✅ Database Cleared.');
    }
}

clearProjects();
