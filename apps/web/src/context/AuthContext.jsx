import { createContext, useContext, useEffect, useState } from 'react';
import { handleAuthRedirect } from '../auth/redirect.js';
import { supabase } from '../lib/supabase.js';

const AuthContext = createContext(null);
const SIGNED_OUT = { status: 'signedOut', user: null };

function toState(session) {
  return session ? { status: 'signedIn', user: session.user } : SIGNED_OUT;
}

export function AuthProvider({ children }) {
  const [state, setState] = useState(
    supabase ? { status: 'loading', user: null } : SIGNED_OUT,
  );

  useEffect(() => {
    if (!supabase) {
      return undefined;
    }

    let active = true;
    // Events are ignored until an email link has been dealt with, so the router
    // does not move before it knows where the link leads.
    let ready = false;

    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      if (ready) {
        setState(toState(session));
      }
    });

    handleAuthRedirect()
      .then(() => supabase.auth.getSession())
      .then(({ data: current }) => current.session)
      .catch(() => null)
      .then((session) => {
        if (active) {
          ready = true;
          setState(toState(session));
        }
      });

    return () => {
      active = false;
      data.subscription.unsubscribe();
    };
  }, []);

  return <AuthContext.Provider value={state}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }

  return context;
}
