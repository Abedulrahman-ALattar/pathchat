import { randomBytes } from 'node:crypto';
import { supabase } from '../config/supabase.js';

const COLUMNS = 'id, name, slug, default_locale';

// Names are often Arabic, which a URL slug cannot keep, so a random ending makes
// every slug unique on its own.
function makeSlug(name) {
  const base = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);

  return `${base || 'workspace'}-${randomBytes(4).toString('hex')}`;
}

// The secret key skips row level security, so filtering by user happens here.
export async function listWorkspaces(userId) {
  const { data, error } = await supabase
    .from('workspace_members')
    .select(`role, workspaces (${COLUMNS})`)
    .eq('user_id', userId)
    .order('created_at');

  if (error) {
    throw error;
  }

  return data.map(({ role, workspaces }) => ({ ...workspaces, role }));
}

export async function createWorkspace(userId, { name, defaultLocale }) {
  const { data: workspace, error } = await supabase
    .from('workspaces')
    .insert({ name, slug: makeSlug(name), default_locale: defaultLocale })
    .select(COLUMNS)
    .single();

  if (error) {
    throw error;
  }

  const { error: memberError } = await supabase
    .from('workspace_members')
    .insert({ workspace_id: workspace.id, user_id: userId, role: 'owner' });

  if (memberError) {
    // Two requests, so no shared transaction: remove the workspace nobody owns.
    await supabase.from('workspaces').delete().eq('id', workspace.id);
    throw memberError;
  }

  return { ...workspace, role: 'owner' };
}
