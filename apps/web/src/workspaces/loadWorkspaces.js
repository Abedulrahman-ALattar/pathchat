import { createWorkspace, listWorkspaces } from '../api/workspaces.js';

// The company typed at sign-up, stored on the user until the first sign-in.
function defaultWorkspace(user) {
  const { company_name: company, full_name: name, locale } = user.user_metadata ?? {};

  return {
    name: String(company || name || user.email.split('@')[0]).slice(0, 120),
    default_locale: locale === 'en' ? 'en' : 'ar',
  };
}

async function listOrCreate(user) {
  const existing = await listWorkspaces();
  return existing.length ? existing : [await createWorkspace(defaultWorkspace(user))];
}

// The lock makes two tabs opening at once take turns, so a new user does not end
// up with two workspaces. Browsers offer it on https and localhost only.
export function loadWorkspaces(user) {
  return navigator.locks
    ? navigator.locks.request(`path-chat-workspaces-${user.id}`, () => listOrCreate(user))
    : listOrCreate(user);
}
