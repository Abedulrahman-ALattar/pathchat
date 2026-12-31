import { useEffect, useState } from 'react';
import AppShell from './components/AppShell.jsx';
import { LocaleProvider } from './context/LocaleContext.jsx';
import { ThemeProvider } from './context/ThemeContext.jsx';
import AuthPage from './pages/AuthPage.jsx';
import InboxPage from './pages/InboxPage.jsx';
import ShellHome from './pages/ShellHome.jsx';

// Foundation preview router: auth by default, app shell at #/app.
function readRoute() {
  return window.location.hash.startsWith('#/app') ? 'app' : 'auth';
}

function FoundationPreview() {
  const [route, setRoute] = useState(readRoute);
  const [section, setSection] = useState('inbox');

  useEffect(() => {
    const handleHashChange = () => setRoute(readRoute());
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  if (route === 'app') {
    return (
      <AppShell
        activeSection={section}
        onNavigate={setSection}
        fillViewport={section === 'inbox'}
      >
        {section === 'inbox' ? (
          <InboxPage onNavigate={setSection} />
        ) : (
          <ShellHome section={section} />
        )}
      </AppShell>
    );
  }

  return <AuthPage />;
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
