import { createClient } from '@supabase/supabase-js';
import { env } from './env.js';

// This client uses the secret key, so it skips row level security: every query
// made with it must check the user's workspace itself. It is null until both
// values are set.
export const supabase =
  env.supabaseUrl && env.supabaseSecretKey
    ? createClient(env.supabaseUrl, env.supabaseSecretKey, {
        // A server has no logged-in user of its own to remember or refresh.
        auth: { persistSession: false, autoRefreshToken: false },
      })
    : null;
