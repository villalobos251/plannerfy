import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
dotenv.config();

const supabase = createClient(process.env.VITE_SUPABASE_URL || '', process.env.VITE_SUPABASE_ANON_KEY || '');
async function run() {
  const email = `test_${Date.now()}@example.com`;
  const { data: auth } = await supabase.auth.signUp({ email, password: 'password123' });
  const uuid = crypto.randomUUID();
  const { error: e1 } = await supabase.from('transactions').insert({ user_id: auth.user?.id, id: uuid, type: 'income', description: 'test', amount: 100, date: new Date().toISOString(), bank_id: uuid, category_id: uuid, status: 'paid' }).select();
  console.log("Transactions insert snake_case error:", e1);
  const { error: e2 } = await supabase.from('transactions').insert({ user_id: auth.user?.id, id: crypto.randomUUID(), type: 'income', description: 'test', amount: 100, date: new Date().toISOString(), bankId: uuid, categoryId: uuid, status: 'paid' }).select();
  console.log("Transactions insert camelCase error:", e2);
  
  const { error: e3 } = await supabase.from('banks').insert({ user_id: auth.user?.id, id: crypto.randomUUID(), name: 't', balance: 0, type: 't' }).select();
  console.log("Banks error:", e3);
  
  const { error: e4 } = await supabase.from('goals').insert({ user_id: auth.user?.id, id: crypto.randomUUID(), name: 't', target_amount: 1, current_amount: 0, deadline: new Date().toISOString() }).select();
  console.log("Goals snake_case error:", e4);
  const { error: e5 } = await supabase.from('goals').insert({ user_id: auth.user?.id, id: crypto.randomUUID(), name: 't', targetAmount: 1, currentAmount: 0, deadline: new Date().toISOString() }).select();
  console.log("Goals camelCase error:", e5);
}
run();
