import { useLocale } from '../../context/LocaleContext.jsx';
import {
  AlertIcon,
  ChannelsIcon,
  RetryIcon,
  TelegramIcon,
  WhatsAppIcon,
} from '../icons.jsx';

const PULSE = 'animate-pulse rounded-base bg-elevated motion-reduce:animate-none';
const PRIMARY_ACTION =
  'inline-flex h-10 items-center justify-center gap-2 rounded-base bg-gold px-4 text-sm font-semibold text-gold-ink transition-opacity hover:opacity-90';

export function ChannelsSkeleton() {
  const { t } = useLocale();

  return (
    <div aria-busy="true" className="mt-5">
      <span role="status" className="sr-only">
        {t.channels.loading}
      </span>

      <div aria-hidden="true" className="grid gap-4 lg:grid-cols-2">
        {[0, 1].map((card) => (
          <div
            key={card}
            className="flex flex-col rounded-base border border-line bg-surface p-4 sm:p-5"
          >
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className={`size-10 rounded-base ${PULSE}`} />
                <div className={`h-4 w-24 ${PULSE}`} />
              </div>
              <div className={`h-5 w-20 rounded-full ${PULSE}`} />
            </div>
            <div className={`mt-4 h-3.5 w-full ${PULSE}`} />
            <div className={`mt-2 h-3.5 w-3/4 ${PULSE}`} />
            <div className={`mt-4 h-[74px] w-full ${PULSE}`} />
            <div className="mt-4 flex items-center gap-2 border-t border-line pt-4">
              <div className={`h-9 w-28 ${PULSE}`} />
              <div className={`h-9 w-28 ${PULSE}`} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function ChannelsErrorState({ onRetry }) {
  const { t } = useLocale();

  return (
    <div className="flex flex-1 items-center justify-center py-8">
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
        <h2 className="mt-4 text-base font-semibold text-ink">{t.channels.error.title}</h2>
        <p className="mt-1.5 text-sm leading-relaxed text-muted">{t.channels.error.body}</p>
        <button type="button" onClick={onRetry} className={`mt-5 ${PRIMARY_ACTION}`}>
          <RetryIcon className="size-4" />
          <span>{t.channels.actions.retry}</span>
        </button>
      </section>
    </div>
  );
}

export function ChannelsEmptyState({ onConnect }) {
  const { t } = useLocale();

  return (
    <div className="flex flex-1 flex-col items-center justify-center px-4 py-10 text-center">
      <span
        aria-hidden="true"
        className="flex size-12 items-center justify-center rounded-base border border-line bg-elevated text-gold"
      >
        <ChannelsIcon className="size-5" />
      </span>
      <h2 className="mt-4 text-base font-semibold text-ink">{t.channels.empty.title}</h2>
      <p className="mt-1.5 max-w-sm text-sm leading-relaxed text-muted">
        {t.channels.empty.body}
      </p>
      <div className="mt-5 flex flex-col items-stretch justify-center gap-2 sm:flex-row sm:items-center">
        <button
          type="button"
          onClick={() => onConnect('whatsapp')}
          className={PRIMARY_ACTION}
        >
          <WhatsAppIcon className="size-4" />
          <span>{t.channels.actions.connectWhatsapp}</span>
        </button>
        <button
          type="button"
          onClick={() => onConnect('telegram')}
          className={PRIMARY_ACTION}
        >
          <TelegramIcon className="size-4" />
          <span>{t.channels.actions.connectTelegram}</span>
        </button>
      </div>
    </div>
  );
}
