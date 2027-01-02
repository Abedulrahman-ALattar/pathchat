// Run with `npm run check:db`. It is a command rather than an HTTP route so that
// nobody outside this machine can trigger it. It prints no rows and no values.
import { supabase } from '../config/supabase.js';

const TABLES = [
  'workspaces',
  'workspace_members',
  'channels',
  'flows',
  'conversations',
  'messages',
  'surveys',
];

// Raw error messages are not printed because they can contain the project address.
function explain({ status, error }) {
  if (status === 0) {
    return 'Could not reach Supabase. Check SUPABASE_URL and your internet connection.';
  }

  // Checked before the status: a public key is also refused with a 401.
  if (error.code === '42501') {
    return 'Permission denied. Use the secret key, not the public one.';
  }

  if (status === 401) {
    return 'Supabase rejected the key. Check SUPABASE_SECRET_KEY.';
  }

  if (error.code === 'PGRST205' || error.code === '42P01') {
    return 'Table not found. Run the files in supabase/migrations.';
  }

  return `Unexpected error (status ${status}, code ${error.code || 'none'}).`;
}

async function check() {
  if (!supabase) {
    console.error('Set SUPABASE_URL and SUPABASE_SECRET_KEY in the .env file at the repo root.');
    return false;
  }

  for (const table of TABLES) {
    // A limit of zero proves the table can be queried without returning any data.
    const result = await supabase
      .from(table)
      .select('*')
      .limit(0)
      .abortSignal(AbortSignal.timeout(10_000));

    if (result.error) {
      console.error(`FAILED at "${table}": ${explain(result)}`);
      return false;
    }

    console.log(`ok  ${table}`);
  }

  console.log('Supabase connection works.');
  return true;
}

// Setting the exit code, instead of exiting at once, lets open sockets close cleanly.
process.exitCode = (await check()) ? 0 : 1;
