import { useEffect, useState } from 'react';
import AppShell from './components/AppShell.jsx';
import { LocaleProvider } from './context/LocaleContext.jsx';
import { ThemeProvider } from './context/ThemeContext.jsx';
import AuthPage from './pages/AuthPage.jsx';
import ChannelsPage from './pages/ChannelsPage.jsx';
import FlowPage from './pages/FlowPage.jsx';
import InboxPage from './pages/InboxPage.jsx';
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

function readRoute() {
  if (window.location.hash.startsWith('#/reset-password')) {
    return 'reset';
  }

  return window.location.hash.startsWith('#/app') ? 'app' : 'auth';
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

  return route === 'reset' ? <ResetPasswordPage /> : <AuthPage />;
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
