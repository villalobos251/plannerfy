import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://jxjjscleeewueuxtbxbj.supabase.co';
const supabaseAnonKey = 'sb_publishable_Nwen2PXQMPNmIpTBj6oZBg_9mQ4u6i3';
const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function test() {
  console.log("Attempting to sign in...");
  const { data, error } = await supabase.auth.signInWithPassword({
    email: 'test@example.com',
    password: 'password123'
  });
  console.log("Result:", { data, error: error?.message });
}
test();
