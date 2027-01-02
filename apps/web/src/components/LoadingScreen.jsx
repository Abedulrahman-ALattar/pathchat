import { useLocale } from '../context/LocaleContext.jsx';

export default function LoadingScreen() {
  const { t } = useLocale();

  return (
    <div role="status" className="flex min-h-dvh items-center justify-center bg-canvas">
      <span
        aria-hidden="true"
        className="size-6 animate-spin rounded-full border-2 border-gold border-t-transparent motion-reduce:animate-none"
      />
      <span className="sr-only">{t.auth.working}</span>
    </div>
  );
}
