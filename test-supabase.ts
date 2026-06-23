import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
dotenv.config();

const supabase = createClient(process.env.VITE_SUPABASE_URL || '', process.env.VITE_SUPABASE_ANON_KEY || '');
async function run() {
  const { data, error } = await supabase.from('transactions').select('*').limit(1);
  console.log("Transactions error:", error);
  const { data: d2, error: e2 } = await supabase.from('banks').select('*').limit(1);
  console.log("Banks error:", e2);
  const { data: d3, error: e3 } = await supabase.from('goals').select('*').limit(1);
  console.log("Goals error:", e3);
  const { data: d4, error: e4 } = await supabase.from('fixed_bills').select('*').limit(1);
  console.log("Fixed Bills error:", e4);
}
run();
