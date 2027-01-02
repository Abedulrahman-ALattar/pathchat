import { useLocale } from '../context/LocaleContext.jsx';
import { AlertIcon, RetryIcon } from '../components/icons.jsx';

const PULSE = 'animate-pulse rounded-base bg-elevated motion-reduce:animate-none';

export function FlowSkeleton() {
  const { t } = useLocale();

  return (
    <div aria-busy="true" className="flex min-h-0 flex-1 flex-col bg-canvas">
      <span role="status" className="sr-only">
        {t.flow.loading}
      </span>

      <div
        aria-hidden="true"
        className="flex shrink-0 items-center gap-3 border-b border-line bg-surface px-3 py-2.5 sm:px-4"
      >
        <div className={`size-8 shrink-0 ${PULSE}`} />
        <div className={`h-9 w-40 ${PULSE}`} />
        <div className={`ms-auto h-9 w-24 ${PULSE}`} />
        <div className={`h-9 w-20 ${PULSE}`} />
      </div>

      {/* Placeholder nodes stay LTR like the canvas they stand in for. */}
      <div aria-hidden="true" dir="ltr" className="flex min-h-0 flex-1 items-center justify-center gap-8 overflow-hidden px-6">
        <div className={`h-24 w-56 shrink-0 ${PULSE}`} />
        <div className={`h-36 w-56 shrink-0 ${PULSE}`} />
        <div className={`hidden h-24 w-56 shrink-0 lg:block ${PULSE}`} />
      </div>
    </div>
  );
}

export function FlowErrorState({ onRetry }) {
  const { t } = useLocale();

  return (
    <div className="flex min-h-0 flex-1 items-center justify-center bg-canvas px-5 py-8">
      <section
        role="alert"
        className="w-full max-w-sm rounded-base border border-line bg-surface px-6 py-8 text-center"
      >
        <span
          aria-hidden="true"
          className="mx-auto flex size-12 items-center justify-center rounded-full border border-line bg-elevated text-muted"
        >
          <AlertIcon className="size-5" />
        </span>
        <h2 className="mt-4 text-base font-semibold text-ink">{t.flow.error.title}</h2>
        <p className="mt-1.5 text-sm leading-relaxed text-muted">{t.flow.error.body}</p>
        <button
          type="button"
          onClick={onRetry}
          className="mt-5 inline-flex h-10 items-center justify-center gap-2 rounded-base bg-gold px-4 text-sm font-semibold text-gold-ink transition-opacity hover:opacity-90"
        >
          <RetryIcon className="size-4" />
          <span>{t.flow.error.retry}</span>
        </button>
      </section>
    </div>
  );
}
