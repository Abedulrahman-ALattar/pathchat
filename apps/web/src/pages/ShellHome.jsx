import { NAV_ITEMS } from '../components/navItems.js';
import { useLocale } from '../context/LocaleContext.jsx';

export default function ShellHome({ section }) {
  const { t } = useLocale();
  const item = NAV_ITEMS.find((entry) => entry.key === section) ?? NAV_ITEMS[0];
  const { Icon } = item;

  return (
    <div className="flex flex-1 items-center justify-center p-6 sm:p-10">
      <section className="w-full max-w-lg rounded-base border border-line bg-surface px-6 py-10 text-center sm:px-10">
        <span className="mx-auto flex size-12 items-center justify-center rounded-base border border-line bg-elevated text-gold">
          <Icon className="size-6" />
        </span>
        <h1 className="mt-5 text-xl font-semibold tracking-tight text-ink sm:text-2xl">
          {t.nav[item.key]}
        </h1>
        <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-muted">
          {t.sections[item.key]}
        </p>
        <p className="mt-6 text-xs font-medium text-muted">{t.shell.foundationNote}</p>
      </section>
    </div>
  );
}
