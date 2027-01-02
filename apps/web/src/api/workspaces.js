import { supabase } from '../lib/supabase.js';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

async function request(body) {
  // Read for every call, because the session token is refreshed over time.
  const { data } = await supabase.auth.getSession();
  const response = await fetch(`${API_URL}/api/v1/workspaces`, {
    method: body ? 'POST' : 'GET',
    headers: {
      Authorization: `Bearer ${data.session?.access_token}`,
      ...(body ? { 'Content-Type': 'application/json' } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(15_000),
  });

  if (!response.ok) {
    const error = new Error('WORKSPACE_REQUEST_FAILED');
    error.status = response.status;
    throw error;
  }

  return response.json();
}

export const listWorkspaces = () => request();
export const createWorkspace = (workspace) => request(workspace);
