import { supabase } from '../lib/supabase.js';

// Read when the app loads, before the router rewrites the address.
const landing = new URL(window.location.href);
const flow = landing.searchParams.get('auth');
let handled;

async function consume() {
  if (!flow) {
    return;
  }

  const code = landing.searchParams.get('code');
  // Supabase reports a used or expired link in the query, the hash, or both.
  const failed =
    landing.searchParams.has('error') ||
    new URLSearchParams(landing.hash.slice(1)).has('error');
  let ok = false;

  if (!failed && code && supabase) {
    // Fails when the link is opened in a different browser from the one that
    // asked for it: the matching secret is stored only there.
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    ok = !error;
  }

  const target =
    flow === 'recovery'
      ? ok
        ? '#/new-password'
        : '#/new-password?expired=1'
      : ok
        ? '#/app'
        : '#/signin?link=invalid';

  // Also drops the one-time code from the address bar and history.
  window.history.replaceState(null, '', `${landing.pathname}${target}`);
  window.dispatchEvent(new HashChangeEvent('hashchange'));
}

// A code works once, so every caller shares the same attempt.
export function handleAuthRedirect() {
  handled ??= consume();
  return handled;
}
