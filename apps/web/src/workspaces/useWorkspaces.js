import { useCallback, useEffect, useState } from 'react';
import { signOut } from '../auth/authAdapter.js';
import { loadWorkspaces } from './loadWorkspaces.js';

export function useWorkspaces(user) {
  const [state, setState] = useState({ status: 'loading', workspaces: [] });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    setState({ status: 'loading', workspaces: [] });

    loadWorkspaces(user)
      .then((workspaces) => active && setState({ status: 'ready', workspaces }))
      .catch((error) => {
        // The API no longer accepts this session, so end it here too.
        if (error.status === 401) {
          signOut().catch(() => {});
        }

        if (active) {
          setState({ status: 'error', workspaces: [] });
        }
      });

    return () => {
      active = false;
    };
    // Keyed on the id: a token refresh replaces `user` without changing who it is.
  }, [user.id, attempt]);

  const retry = useCallback(() => setAttempt((current) => current + 1), []);

  return { ...state, retry };
}
