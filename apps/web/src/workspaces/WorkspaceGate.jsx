import { signOut } from '../auth/authAdapter.js';
import LoadingScreen from '../components/LoadingScreen.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useLocale } from '../context/LocaleContext.jsx';
import { useWorkspaces } from './useWorkspaces.js';

// Holds the app back until the user's workspace exists.
export default function WorkspaceGate({ children }) {
  const { user } = useAuth();
  const { t } = useLocale();
  const { status, workspaces, retry } = useWorkspaces(user);

  if (status === 'loading') {
    return <LoadingScreen />;
  }

  if (status === 'error') {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-canvas px-4 text-ink">
        <section
          role="alert"
          className="w-full max-w-sm rounded-base border border-line bg-surface px-6 py-8 text-center"
        >
          <h1 className="text-base font-semibold">{t.workspace.errorTitle}</h1>
          <p className="mt-1.5 text-sm leading-relaxed text-muted">{t.workspace.errorBody}</p>
          <button
            type="button"
            onClick={retry}
            className="mt-5 inline-flex h-10 items-center justify-center rounded-base bg-gold px-4 text-sm font-semibold text-gold-ink transition-opacity hover:opacity-90"
          >
            {t.workspace.retry}
          </button>
          <button
            type="button"
            onClick={() => signOut().catch(() => {})}
            className="mt-3 block w-full text-[13px] font-semibold text-gold underline-offset-4 hover:underline"
          >
            {t.topbar.signOut}
          </button>
        </section>
      </div>
    );
  }

  return children(workspaces);
}
