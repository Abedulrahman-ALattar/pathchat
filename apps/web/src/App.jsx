import { useEffect, useState } from 'react';
import AppShell from './components/AppShell.jsx';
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

// Foundation preview router: auth by default, app shell at #/app.
function FoundationPreview() {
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
    if (route === 'signup' && !window.location.hash.startsWith('#/signup')) {
      window.history.replaceState(null, '', '#/signup');
    }
  }, [route]);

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

  if (route === 'app') {
    return (
      <AppShell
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
        <FoundationPreview />
      </LocaleProvider>
    </ThemeProvider>
  );
}
