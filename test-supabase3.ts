import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
dotenv.config();

const supabase = createClient(process.env.VITE_SUPABASE_URL || '', process.env.VITE_SUPABASE_ANON_KEY || '');
async function run() {
  const { data, error } = await supabase.from('banks').insert({}).select();
  console.log("Banks insert error:", error);
  const { data: d2, error: e2 } = await supabase.from('transactions').insert({}).select();
  console.log("Transactions insert error:", e2);
  const { data: d3, error: e3 } = await supabase.from('goals').insert({}).select();
  console.log("Goals insert error:", e3);
  const { data: d4, error: e4 } = await supabase.from('fixed_bills').insert({}).select();
  console.log("Fixed Bills insert error:", e4);
}
run();
