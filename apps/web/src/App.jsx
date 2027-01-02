import { useEffect, useState } from 'react';
import AppShell from './components/AppShell.jsx';
import LoadingScreen from './components/LoadingScreen.jsx';
import { AuthProvider, useAuth } from './context/AuthContext.jsx';
import { LocaleProvider } from './context/LocaleContext.jsx';
import { ThemeProvider } from './context/ThemeContext.jsx';
import AuthPage from './pages/AuthPage.jsx';
import ChannelsPage from './pages/ChannelsPage.jsx';
import FlowPage from './pages/FlowPage.jsx';
import InboxPage from './pages/InboxPage.jsx';
import LegalPage from './pages/LegalPage.jsx';
import NewPasswordPage from './pages/NewPasswordPage.jsx';
import ResetPasswordPage from './pages/ResetPasswordPage.jsx';
import ShellHome from './pages/ShellHome.jsx';
import WorkspaceGate from './workspaces/WorkspaceGate.jsx';

const SECTION_KEYS = new Set([
  'inbox',
  'flows',
  'channels',
  'customers',
  'agents',
  'settings',
]);

// Order matters: '#/app' is checked first, and only a hash that matches no route
// at all falls back to sign-up.
const ROUTES = [
  ['#/app', 'app'],
  ['#/signin', 'signin'],
  ['#/reset-password', 'reset'],
  ['#/new-password', 'newPassword'],
  ['#/terms', 'terms'],
  ['#/privacy', 'privacy'],
];

function readRoute() {
  const match = ROUTES.find(([prefix]) => window.location.hash.startsWith(prefix));
  return match ? match[1] : 'signup';
}

function readHashParams() {
  const hash = window.location.hash;
  const queryIndex = hash.indexOf('?');
  return new URLSearchParams(queryIndex === -1 ? '' : hash.slice(queryIndex + 1));
}

function readSectionFromHash() {
  const params = readHashParams();

  if (params.has('channels')) {
    return 'channels';
  }

  const rawSection = params.get('section');
  const section = rawSection === 'flow' ? 'flows' : rawSection;
  return SECTION_KEYS.has(section) ? section : 'inbox';
}

// Hash router: auth pages by default, app shell at #/app.
function Router() {
  const { status } = useAuth();
  const [route, setRoute] = useState(readRoute);
  const [section, setSection] = useState(readSectionFromHash);

  useEffect(() => {
    const handleHashChange = () => {
      const nextRoute = readRoute();

      if (nextRoute === 'app') {
        const params = readHashParams();

        if (params.has('channels') || params.has('section')) {
          setSection(readSectionFromHash());
        } else {
          setSection('inbox');
        }
      }

      setRoute(nextRoute);
    };

    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  // Give an empty or unknown hash its real URL. Replacing instead of pushing
  // keeps the Back button from bouncing straight back here.
  useEffect(() => {
    // The address is read again: an email link may have changed it since `route` was set.
    if (route === 'signup' && readRoute() === 'signup' && !window.location.hash.startsWith('#/signup')) {
      window.history.replaceState(null, '', '#/signup');
    }
  }, [route]);

  // The app pages need a session, and someone already signed in has no use for
  // the sign-up and sign-in forms. This only guides the user: the data itself is
  // protected by the API and the database.
  const guestOnly = route === 'signup' || route === 'signin';
  let redirect = null;

  if (status === 'signedOut' && route === 'app') {
    redirect = '#/signin';
  } else if (status === 'signedIn' && guestOnly) {
    redirect = '#/app';
  }

  useEffect(() => {
    if (redirect) {
      window.location.replace(redirect);
    }
  }, [redirect]);

  function handleNavigate(nextSection) {
    if (nextSection === section) {
      return;
    }

    setSection(nextSection);
    const params = new URLSearchParams();

    if (nextSection === 'inbox') {
      const currentParams = readHashParams();
      currentParams.delete('section');
      currentParams.delete('channels');
      const query = currentParams.toString();
      const nextHash = `#/app${query ? `?${query}` : ''}`;
      if (window.location.hash !== nextHash) {
        window.history.replaceState(null, '', nextHash);
      }
      return;
    }

    params.set('section', nextSection);
    const nextHash = `#/app?${params.toString()}`;
    if (window.location.hash !== nextHash) {
      window.history.replaceState(null, '', nextHash);
    }
  }

  // Wait for the session before showing a page that depends on it.
  const needsSession = guestOnly || route === 'app' || route === 'newPassword';

  if (redirect || (status === 'loading' && needsSession)) {
    return <LoadingScreen />;
  }

  if (route === 'app') {
    return (
      <WorkspaceGate>
        {(workspaces) => (
          <AppShell
            workspaces={workspaces}
            activeSection={section}
            onNavigate={handleNavigate}
            fillViewport={section === 'inbox' || section === 'flows'}
          >
            {section === 'inbox' ? (
              <InboxPage onNavigate={handleNavigate} />
            ) : section === 'flows' ? (
              <FlowPage />
            ) : section === 'channels' ? (
              <ChannelsPage />
            ) : (
              <ShellHome section={section} />
            )}
          </AppShell>
        )}
      </WorkspaceGate>
    );
  }

  if (route === 'reset') {
    return <ResetPasswordPage />;
  }

  if (route === 'newPassword') {
    return <NewPasswordPage />;
  }

  if (route === 'terms' || route === 'privacy') {
    return <LegalPage page={route} />;
  }

  // One instance for both modes, so a typed email survives switching between them.
  return <AuthPage mode={route} />;
}

export default function App() {
  return (
    <ThemeProvider>
      <LocaleProvider>
        <AuthProvider>
          <Router />
        </AuthProvider>
      </LocaleProvider>
    </ThemeProvider>
  );
}
