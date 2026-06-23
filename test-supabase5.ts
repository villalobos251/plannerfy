import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
dotenv.config();

const supabase = createClient(process.env.VITE_SUPABASE_URL || '', process.env.VITE_SUPABASE_ANON_KEY || '');
async function run() {
  const email = `test_${Date.now()}@example.com`;
  const { data: auth, error: authErr } = await supabase.auth.signUp({ email, password: 'password123' });
  if (authErr) { console.log(authErr); return; }
  
  const { error: e1 } = await supabase.from('banks').insert({ user_id: auth.user?.id, id: "b1", name: "b", balance: 0, type: "t" }).select();
  console.log("Banks insert error:", e1);
}
run();
