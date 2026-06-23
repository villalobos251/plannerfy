import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
dotenv.config();

const supabase = createClient(process.env.VITE_SUPABASE_URL || '', process.env.VITE_SUPABASE_ANON_KEY || '');
async function run() {
  const email = `test_${Date.now()}@example.com`;
  const { data: auth, error: authErr } = await supabase.auth.signUp({ email, password: 'password123' });
  if (authErr) { console.log(authErr); return; }
  console.log("Logged in:", auth.user?.id);
  
  const { error: e1 } = await supabase.from('banks').insert({ user_id: auth.user?.id }).select();
  console.log("Banks insert error:", e1);
  const { error: e2 } = await supabase.from('transactions').insert({ user_id: auth.user?.id }).select();
  console.log("Transactions insert error:", e2);
  const { error: e3 } = await supabase.from('goals').insert({ user_id: auth.user?.id }).select();
  console.log("Goals insert error:", e3);
  const { error: e4 } = await supabase.from('fixed_bills').insert({ user_id: auth.user?.id }).select();
  console.log("Fixed Bills insert error:", e4);
}
run();
