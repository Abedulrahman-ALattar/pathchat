import { useLocale } from '../context/LocaleContext.jsx';
import { GlobeIcon } from './icons.jsx';

export default function LangToggle({ className = '' }) {
  const { locale, toggleLocale, t } = useLocale();
  const nextLang = locale === 'ar' ? 'en' : 'ar';

  return (
    <button
      type="button"
      onClick={toggleLocale}
      aria-label={t.topbar.switchLanguage}
      className={`inline-flex h-9 items-center gap-2 rounded-base border border-line bg-elevated px-3 text-[13px] font-medium text-ink transition-colors hover:border-gold hover:text-gold ${className}`.trim()}
    >
      <GlobeIcon className="size-4 text-muted" />
      <span lang={nextLang}>{t.topbar.languageName}</span>
    </button>
  );
}
