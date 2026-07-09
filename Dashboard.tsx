import { createClient } from '@supabase/supabase-js';

// Get the URL and key from environment variables, fallback to placeholders
let rawUrl = import.meta.env.VITE_SUPABASE_URL || 'https://jxjjscleeewueuxtbxbj.supabase.co';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'sb_publishable_Nwen2PXQMPNmIpTBj6oZBg_9mQ4u6i3';

// Clean the URL: remove any trailing slashes or /rest/v1 or /auth/v1
// Supabase createClient expects the base project URL only
let supabaseUrl = rawUrl.trim();
if (supabaseUrl.endsWith('/')) {
  supabaseUrl = supabaseUrl.slice(0, -1);
}
if (supabaseUrl.endsWith('/rest/v1')) {
  supabaseUrl = supabaseUrl.replace('/rest/v1', '');
}
if (supabaseUrl.endsWith('/auth/v1')) {
  supabaseUrl = supabaseUrl.replace('/auth/v1', '');
}

console.log("Supabase config loaded:");
console.log("URL:", supabaseUrl);

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
