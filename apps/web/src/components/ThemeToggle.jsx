import { useLocale } from '../context/LocaleContext.jsx';
import { useTheme } from '../context/ThemeContext.jsx';
import { MoonIcon, SunIcon } from './icons.jsx';

export default function ThemeToggle({ className = '' }) {
  const { theme, toggleTheme } = useTheme();
  const { t } = useLocale();
  const nextTheme = theme === 'dark' ? 'light' : 'dark';
  const Icon = nextTheme === 'light' ? SunIcon : MoonIcon;
  const label = nextTheme === 'light' ? t.topbar.light : t.topbar.dark;

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={theme === 'dark' ? t.topbar.switchToLight : t.topbar.switchToDark}
      className={`inline-flex h-9 items-center gap-2 rounded-base border border-line bg-elevated px-3 text-[13px] font-medium text-ink transition-colors hover:border-gold hover:text-gold ${className}`.trim()}
    >
      <Icon className="size-4 text-muted" />
      <span>{label}</span>
    </button>
  );
}
