import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
dotenv.config();

const supabase = createClient(process.env.VITE_SUPABASE_URL || '', process.env.VITE_SUPABASE_ANON_KEY || '');
async function run() {
  const email = `test_${Date.now()}@example.com`;
  const { data: auth } = await supabase.auth.signUp({ email, password: 'password123' });
  const { data, error } = await supabase.from('user_data').upsert({ user_id: auth.user?.id, data: { ok: true } }, { onConflict: 'user_id' });
  console.log("user_data upsert error:", error);
}
run();
