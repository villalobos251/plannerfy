import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://jxjjscleeewueuxtbxbj.supabase.co';
const supabaseAnonKey = 'sb_publishable_Nwen2PXQMPNmIpTBj6oZBg_9mQ4u6i3';
const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function test() {
  const { data: authData } = await supabase.auth.signInWithPassword({
    email: 'test456@example.com',
    password: 'password123'
  });
  
  console.log("Inserting transaction...");
  const { data, error } = await supabase.from('transactions').insert({
    user_id: authData.user.id,
    type: 'income',
    amount: 100,
    category_id: 'Test',
    date: new Date().toISOString(),
    description: 'Test'
  });
  console.log("Result:", { data, error: error?.message, code: error?.code });
}
test();
