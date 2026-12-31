import { useLocale } from '../context/LocaleContext.jsx';
import { BrandMark } from './icons.jsx';

export default function BrandLockup({ compact = false }) {
  const { t } = useLocale();

  return (
    <div className="flex min-w-0 items-center gap-2.5">
      <span className="flex size-9 shrink-0 items-center justify-center rounded-base border border-line bg-elevated text-gold">
        <BrandMark className="size-5" />
      </span>
      <span
        className={`truncate font-semibold tracking-tight text-ink ${
          compact ? 'text-sm' : 'text-[15px]'
        }`}
      >
        {t.brand.name}
      </span>
    </div>
  );
}
