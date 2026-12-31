import { useLocale } from '../../context/LocaleContext.jsx';
import {
  AlertIcon,
  InboxIcon,
  MessageIcon,
  RetryIcon,
  SearchIcon,
} from '../icons.jsx';

const PULSE = 'animate-pulse rounded-base bg-elevated motion-reduce:animate-none';

export function InboxSkeleton() {
  const { t } = useLocale();

  return (
    <div
      aria-busy="true"
      className="flex min-h-0 flex-1 overflow-hidden bg-canvas"
    >
      <span role="status" className="sr-only">
        {t.inbox.loading}
      </span>

      <div
        aria-hidden="true"
        className="flex min-h-0 w-full flex-col border-e border-line bg-surface lg:w-[356px] lg:shrink-0 xl:w-[372px]"
      >
        <div className="shrink-0 border-b border-line px-3 py-3">
          <div className={`h-10 ${PULSE}`} />
          <div className={`mt-2 h-9 ${PULSE}`} />
        </div>
        <div className="min-h-0 flex-1 overflow-hidden">
          {[0, 1, 2, 3, 4].map((row) => (
            <div
              key={row}
              className="flex items-start gap-3 border-b border-line px-3.5 py-2.5"
            >
              <div className={`size-9 shrink-0 rounded-full ${PULSE}`} />
              <div className="min-w-0 flex-1 space-y-2 py-0.5">
                <div className="flex items-center justify-between gap-3">
                  <div className={`h-3.5 w-28 ${PULSE}`} />
                  <div className={`h-3 w-10 ${PULSE}`} />
                </div>
                <div className={`h-3 w-24 ${PULSE}`} />
                <div className={`h-3 w-full ${PULSE}`} />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div aria-hidden="true" className="hidden min-h-0 min-w-0 flex-1 flex-col lg:flex">
        <div className="flex shrink-0 items-center gap-3 border-b border-line bg-surface px-4 py-2.5">
          <div className={`size-9 shrink-0 rounded-full ${PULSE}`} />
          <div className="min-w-0 flex-1 space-y-2">
            <div className={`h-4 w-36 ${PULSE}`} />
            <div className={`h-3 w-24 ${PULSE}`} />
          </div>
          <div className={`h-9 w-28 ${PULSE}`} />
          <div className={`h-9 w-20 ${PULSE}`} />
        </div>

        <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-hidden px-4 py-4">
          <div className={`h-12 w-3/5 self-start ${PULSE}`} />
          <div className={`h-10 w-1/2 self-start ${PULSE}`} />
          <div className={`h-14 w-2/5 self-end ${PULSE}`} />
          <div className={`h-10 w-3/5 self-start ${PULSE}`} />
          <div className={`mt-auto h-11 w-full ${PULSE}`} />
        </div>
      </div>
    </div>
  );
}

export function InboxErrorState({ onRetry }) {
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
        <h2 className="mt-4 text-base font-semibold text-ink">{t.inbox.error.title}</h2>
        <p className="mt-1.5 text-sm leading-relaxed text-muted">{t.inbox.error.body}</p>
        <button
          type="button"
          onClick={onRetry}
          className="mt-5 inline-flex h-10 items-center justify-center gap-2 rounded-base bg-gold px-4 text-sm font-semibold text-gold-ink transition-opacity hover:opacity-90"
        >
          <RetryIcon className="size-4" />
          <span>{t.inbox.actions.retry}</span>
        </button>
      </section>
    </div>
  );
}

export function InboxEmptyState({ variant = 'select', onAction }) {
  const { t } = useLocale();
  const isNoMatches = variant === 'noMatches';
  const isInbox = variant === 'inbox';
  const Icon = isNoMatches ? SearchIcon : isInbox ? InboxIcon : MessageIcon;

  const title = isNoMatches
    ? t.inbox.empty.noMatchesTitle
    : isInbox
      ? t.inbox.empty.title
      : t.inbox.empty.selectTitle;
  const body = isNoMatches
    ? t.inbox.empty.noMatchesBody
    : isInbox
      ? t.inbox.empty.body
      : t.inbox.empty.selectBody;
  const actionLabel = isInbox
    ? t.inbox.actions.connectChannel
    : isNoMatches
      ? t.inbox.actions.showAll
      : null;

  return (
    <div className="flex min-h-0 flex-1 flex-col items-center justify-center px-6 py-8 text-center">
      <span
        aria-hidden="true"
        className="flex size-12 items-center justify-center rounded-base border border-line bg-elevated text-gold"
      >
        <Icon className="size-5" />
      </span>
      <h2 className="mt-4 text-base font-semibold text-ink">{title}</h2>
      <p className="mt-1.5 max-w-xs text-sm leading-relaxed text-muted">{body}</p>
      {actionLabel ? (
        <button
          type="button"
          onClick={onAction}
          className={`mt-5 inline-flex h-10 items-center justify-center rounded-base px-4 text-sm font-medium transition-colors ${
            isInbox
              ? 'bg-gold font-semibold text-gold-ink hover:opacity-90'
              : 'border border-line bg-elevated text-ink hover:border-gold hover:text-gold'
          }`}
        >
          {actionLabel}
        </button>
      ) : null}
    </div>
  );
}
