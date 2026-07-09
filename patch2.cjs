import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
dotenv.config();

const supabaseUrl = process.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = process.env.VITE_SUPABASE_ANON_KEY || '';

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function checkRLS() {
  const tables = ['transactions', 'banks', 'fixed_bills', 'goals', 'investments', 'investment_wallet_transactions', 'profiles'];
  
  for (const table of tables) {
    console.log(`\nTesting RLS on table: ${table}`);
    
    // Test 1: Anonymous SELECT
    const { data: selectData, error: selectError } = await supabase.from(table).select('*').limit(1);
    if (selectError) {
       console.log(`[SELECT] Blocked: ${selectError.message}`);
    } else {
       console.log(`[SELECT] Allowed: returned ${selectData?.length} rows (VULNERABILITY IF RLS SHOULD BLOCK ANONYMOUS)`);
    }

    // Test 2: Anonymous INSERT (we just test with an empty or semi-empty payload)
    const { data: insertData, error: insertError } = await supabase.from(table).insert({}).select().limit(1);
    if (insertError) {
       console.log(`[INSERT] Blocked: ${insertError.message}`);
    } else {
       console.log(`[INSERT] Allowed! (VULNERABILITY)`);
    }
  }
}

checkRLS();
