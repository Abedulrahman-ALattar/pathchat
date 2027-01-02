import { useState } from 'react';
import { signOut } from '../auth/authAdapter.js';
import { useLocale } from '../context/LocaleContext.jsx';
import BrandLockup from './BrandLockup.jsx';
import LangToggle from './LangToggle.jsx';
import ThemeToggle from './ThemeToggle.jsx';
import { ChevronDownIcon, SignOutIcon, WorkspaceIcon } from './icons.jsx';
import { NAV_ITEMS } from './navItems.js';

function WorkspaceSelect({ workspaces, className = '' }) {
  const { t } = useLocale();
  // The pages still show sample data, so the choice changes nothing yet.
  const [workspace, setWorkspace] = useState(workspaces[0]?.id);

  return (
    <div
      className={`relative flex h-9 items-center rounded-base border border-line bg-elevated transition-colors hover:border-gold ${className}`.trim()}
    >
      <WorkspaceIcon className="pointer-events-none absolute start-2.5 size-4 text-muted" />
      <select
        aria-label={t.topbar.workspaceLabel}
        value={workspace}
        onChange={(event) => setWorkspace(event.target.value)}
        className="h-full w-full appearance-none rounded-base bg-transparent ps-8 pe-8 text-[13px] font-medium text-ink"
      >
        {workspaces.map(({ id, name }) => (
          <option key={id} value={id} className="bg-elevated text-ink">
            {name}
          </option>
        ))}
      </select>
      <ChevronDownIcon className="pointer-events-none absolute end-2.5 size-3.5 text-muted" />
    </div>
  );
}

function SignOutButton() {
  const { t } = useLocale();

  return (
    // The auth listener sends the user to sign in once the session is gone.
    <button
      type="button"
      onClick={() => signOut().catch(() => {})}
      aria-label={t.topbar.signOut}
      title={t.topbar.signOut}
      className="inline-flex size-9 shrink-0 items-center justify-center rounded-base border border-line bg-elevated text-muted transition-colors hover:border-gold hover:text-ink"
    >
      <SignOutIcon className="size-4 rtl:-scale-x-100" />
    </button>
  );
}

function Sidebar({ activeSection, onNavigate }) {
  const { t } = useLocale();

  // Pinned to the inline start; the content column mirrors with md:ms-60 (RTL/LTR).
  return (
    <aside className="fixed inset-y-0 start-0 z-30 hidden w-60 flex-col border-e border-line bg-surface md:flex">
      <div className="flex h-14 shrink-0 items-center border-b border-line px-4">
        <BrandLockup />
      </div>

      <nav aria-label={t.nav.label} className="flex-1 overflow-y-auto px-3 py-4">
        <ul className="flex flex-col gap-1">
          {NAV_ITEMS.map(({ key, Icon }) => {
            const active = key === activeSection;

            return (
              <li key={key}>
                <button
                  type="button"
                  onClick={() => onNavigate?.(key)}
                  aria-current={active ? 'page' : undefined}
                  className={`relative flex w-full items-center gap-3 rounded-base px-3 py-2.5 text-start text-sm font-medium transition-colors ${
                    active
                      ? 'bg-elevated text-gold'
                      : 'text-muted hover:bg-elevated hover:text-ink'
                  }`}
                >
                  {active ? (
                    <span
                      aria-hidden="true"
                      className="absolute inset-y-2 start-0 w-0.5 rounded-full bg-gold"
                    />
                  ) : null}
                  <Icon className="size-5" />
                  <span className="truncate">{t.nav[key]}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="border-t border-line px-4 py-4">
        <p className="text-xs leading-relaxed text-muted">{t.brand.tagline}</p>
      </div>
    </aside>
  );
}

function MobileNav({ activeSection, onNavigate }) {
  const { t } = useLocale();

  return (
    <nav
      aria-label={t.nav.label}
      className="no-scrollbar flex shrink-0 gap-1 overflow-x-auto border-b border-line bg-surface px-3 py-2 md:hidden"
    >
      {NAV_ITEMS.map(({ key, Icon }) => {
        const active = key === activeSection;

        return (
          <button
            key={key}
            type="button"
            onClick={() => onNavigate?.(key)}
            aria-current={active ? 'page' : undefined}
            className={`flex shrink-0 items-center gap-2 rounded-base px-3 py-1.5 text-[13px] font-medium transition-colors ${
              active ? 'bg-elevated text-gold' : 'text-muted hover:bg-elevated hover:text-ink'
            }`}
          >
            <Icon className="size-4" />
            <span>{t.nav[key]}</span>
          </button>
        );
      })}
    </nav>
  );
}

export default function AppShell({
  activeSection = 'inbox',
  onNavigate,
  fillViewport = false,
  workspaces = [],
  children,
}) {
  // Inbox locks the shell to the viewport so only its list and transcript scroll;
  // other sections keep normal document scroll.
  return (
    <div className={`${fillViewport ? 'h-dvh overflow-hidden' : 'min-h-dvh'} bg-canvas text-ink`}>
      <Sidebar activeSection={activeSection} onNavigate={onNavigate} />

      <div
        className={`flex flex-col md:ms-60 ${
          fillViewport ? 'h-dvh min-h-0' : 'min-h-dvh'
        }`}
      >
        <header className="sticky top-0 z-20 flex h-14 shrink-0 items-center gap-3 border-b border-line bg-surface px-4 sm:px-6">
          <div className="md:hidden">
            <BrandLockup compact />
          </div>
          <WorkspaceSelect workspaces={workspaces} className="hidden w-48 sm:flex" />
          <div className="ms-auto flex items-center gap-2">
            <LangToggle />
            <ThemeToggle />
            <SignOutButton />
          </div>
        </header>

        <MobileNav activeSection={activeSection} onNavigate={onNavigate} />

        <main
          className={`flex flex-1 flex-col ${fillViewport ? 'min-h-0 overflow-hidden' : ''}`}
        >
          {children}
        </main>
      </div>
    </div>
  );
}
