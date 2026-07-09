import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://jxjjscleeewueuxtbxbj.supabase.co';
const supabaseAnonKey = 'sb_publishable_Nwen2PXQMPNmIpTBj6oZBg_9mQ4u6i3';
const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function test() {
  console.log("Fetching non-existent...");
  const { data, error } = await supabase.from('blablabla123').select('*').limit(1);
  console.log("Result:", { data, error: error?.message, code: error?.code });
}
test();
