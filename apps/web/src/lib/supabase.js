import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

// Null until both values are in .env, so the pages can say so instead of crashing.
export const supabase =
  url && key
    ? createClient(url, key, {
        auth: {
          // PKCE returns email links with "?code=", which leaves the hash free
          // for our routes.
          flowType: 'pkce',
          // auth/redirect.js reads the link itself, to know which one it was.
          detectSessionInUrl: false,
        },
      })
    : null;
