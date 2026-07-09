import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://jxjjscleeewueuxtbxbj.supabase.co';
const supabaseAnonKey = 'sb_publishable_Nwen2PXQMPNmIpTBj6oZBg_9mQ4u6i3';
const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function test() {
  console.log("Attempting to sign up...");
  const { data, error } = await supabase.auth.signUp({
    email: 'test456@example.com',
    password: 'password123',
    options: {
        data: { full_name: 'Test', username: 'Test' }
    }
  });
  console.log("Result:", { user: data?.user?.id, session: data?.session?.access_token, error: error?.message });
}
test();
