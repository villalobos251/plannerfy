import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
dotenv.config();

const supabase = createClient(process.env.VITE_SUPABASE_URL || '', process.env.VITE_SUPABASE_ANON_KEY || '');
async function run() {
  const email = `test_${Date.now()}@example.com`;
  const { data: auth } = await supabase.auth.signUp({ email, password: 'password123' });
  const uuid = crypto.randomUUID();
  
  const { error: e4 } = await supabase.from('fixed_bills').insert({ user_id: auth.user?.id, id: uuid, name: 't', amount: 1, due_date: new Date().toISOString(), status: 'pending' }).select();
  console.log("Fixed Bills snake_case error:", e4);
  const { error: e5 } = await supabase.from('fixed_bills').insert({ user_id: auth.user?.id, id: crypto.randomUUID(), name: 't', amount: 1, dueDate: new Date().toISOString(), status: 'pending' }).select();
  console.log("Fixed Bills camelCase error:", e5);
  
  const { error: e6 } = await supabase.from('investments').insert({ user_id: auth.user?.id, id: crypto.randomUUID(), name: 't', invested_amount: 1, expected_return: 1, actual_return: 1, notes: 't', date: new Date().toISOString() }).select();
  console.log("Investments snake_case error:", e6);
  const { error: e7 } = await supabase.from('investments').insert({ user_id: auth.user?.id, id: crypto.randomUUID(), name: 't', investedAmount: 1, expectedReturn: 1, actualReturn: 1, notes: 't', date: new Date().toISOString() }).select();
  console.log("Investments camelCase error:", e7);
}
run();
