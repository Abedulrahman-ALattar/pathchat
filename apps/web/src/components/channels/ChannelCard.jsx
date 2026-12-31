import { useId } from 'react';
import {
  canDisconnect,
  canTestConnection,
  formatChannelTime,
  resolveText,
} from '../../channels/model.js';
import { useLocale } from '../../context/LocaleContext.jsx';
import {
  ActivityIcon,
  AlertIcon,
  ChannelsIcon,
  CheckIcon,
  PowerIcon,
  RetryIcon,
  TelegramIcon,
  WhatsAppIcon,
} from '../icons.jsx';
import ChannelStatusBadge from './ChannelStatusBadge.jsx';

const PRIMARY_ACTION =
  'inline-flex h-9 items-center justify-center gap-1.5 rounded-base bg-gold px-3 text-[13px] font-semibold text-gold-ink transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-45';
const SECONDARY_ACTION =
  'inline-flex h-9 items-center justify-center gap-1.5 rounded-base border border-line bg-elevated px-3 text-[13px] font-medium text-ink transition-colors hover:border-gold hover:text-gold disabled:cursor-not-allowed disabled:opacity-45';
const DANGER_ACTION =
  'inline-flex h-9 items-center justify-center gap-1.5 rounded-base border border-error/30 bg-error/10 px-3 text-[13px] font-medium text-error transition-colors hover:border-error/50 hover:bg-error/15 disabled:cursor-not-allowed disabled:opacity-45';

const CHANNEL_ICONS = {
  whatsapp: WhatsAppIcon,
  telegram: TelegramIcon,
};

function splitAccount(account) {
  const separator = ' · ';
  const index = account.indexOf(separator);

  if (index === -1) {
    return { label: account, value: '' };
  }

  return {
    label: account.slice(0, index),
    value: account.slice(index + separator.length),
  };
}

function DetailRow({ label, children }) {
  return (
    <div className="flex items-baseline justify-between gap-3">
      <dt className="shrink-0 text-muted">{label}</dt>
      <dd className="min-w-0 text-end font-medium text-ink">{children}</dd>
    </div>
  );
}

export default function ChannelCard({
  channel,
  testing,
  testFeedback,
  onConnect,
  onTest,
  onDisconnect,
}) {
  const { t, locale } = useLocale();
  const titleId = useId();
  const Icon = CHANNEL_ICONS[channel.type] ?? ChannelsIcon;
  const title = t.channels.types[channel.type] ?? channel.type;
  const description = resolveText(channel.description, locale);
  const account = resolveText(channel.account, locale);
  const accountParts = splitAccount(account);
  const errorReason = channel.errorReason
    ? t.channels.errorReasons[channel.errorReason] ?? t.channels.errorReasons.connectionFailed
    : '';
  const feedbackReason = testFeedback?.reason
    ? t.channels.errorReasons[testFeedback.reason] ?? t.channels.errorReasons.connectionFailed
    : t.channels.errorReasons.connectionFailed;
  const showTest = canTestConnection(channel.status);
  const showDisconnect = canDisconnect(channel.status);
  const connectedLabel = channel.connectedAt
    ? formatChannelTime(channel.connectedAt, locale)
    : '';
  const checkedLabel = channel.lastCheckedAt
    ? formatChannelTime(channel.lastCheckedAt, locale)
    : '';

  return (
    <article
      aria-labelledby={titleId}
      data-channel={channel.type}
      data-status={channel.status}
      className="flex min-w-0 flex-col rounded-base border border-line bg-surface p-4 sm:p-5"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <span
            aria-hidden="true"
            className="flex size-10 shrink-0 items-center justify-center rounded-base border border-line bg-elevated text-ink"
          >
            <Icon className="size-5" />
          </span>
          <h2 id={titleId} className="truncate text-[15px] font-medium leading-6 text-ink">
            {title}
          </h2>
        </div>
        <ChannelStatusBadge status={channel.status} />
      </div>

      <p className="mt-3 text-[13px] leading-5 text-muted">{description}</p>

      <div className="mt-4 flex-1 space-y-3">
        {channel.status === 'connected' ? (
          <dl className="rounded-base border border-line bg-canvas/60 px-3 py-2.5 text-[13px] leading-5">
            {account ? (
              <DetailRow label={t.channels.labels.account}>
                <span dir="auto" className="block truncate">
                  {accountParts.value ? (
                    <>
                      {accountParts.label}
                      {' · '}
                      <bdi dir="ltr">{accountParts.value}</bdi>
                    </>
                  ) : (
                    account
                  )}
                </span>
              </DetailRow>
            ) : null}
            {connectedLabel ? (
              <div className="mt-1">
                <DetailRow label={t.channels.labels.connectedAt}>
                  <time dateTime={channel.connectedAt} className="tabular-nums">
                    {connectedLabel}
                  </time>
                </DetailRow>
              </div>
            ) : null}
            {checkedLabel ? (
              <div className="mt-1">
                <DetailRow label={t.channels.labels.lastChecked}>
                  <time dateTime={channel.lastCheckedAt} className="tabular-nums">
                    {checkedLabel}
                  </time>
                </DetailRow>
              </div>
            ) : null}
          </dl>
        ) : null}

        {channel.status === 'error' ? (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-base border border-error/30 bg-error/10 px-3 py-2.5 text-[13px] leading-5 text-error"
          >
            <AlertIcon className="mt-0.5 size-4 shrink-0" />
            <p className="min-w-0 flex-1">{errorReason}</p>
          </div>
        ) : null}

        {channel.status === 'disconnected' ? (
          <p className="rounded-base border border-dashed border-line bg-canvas/50 px-3 py-2.5 text-[13px] leading-5 text-muted">
            {t.channels.labels.disconnectedBody}
          </p>
        ) : null}

        {testFeedback ? (
          <p
            role="status"
            className={`flex items-start gap-2 text-[13px] leading-5 ${
              testFeedback.tone === 'success' ? 'text-online' : 'text-error'
            }`}
          >
            {testFeedback.tone === 'success' ? (
              <CheckIcon className="mt-0.5 size-4 shrink-0" />
            ) : (
              <AlertIcon className="mt-0.5 size-4 shrink-0" />
            )}
            <span className="min-w-0 flex-1">
              {testFeedback.tone === 'success'
                ? t.channels.feedback.testSuccess
                : `${t.channels.feedback.testFailed} ${feedbackReason}`}
            </span>
          </p>
        ) : null}
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-line pt-4">
        {channel.status === 'disconnected' ? (
          <button
            type="button"
            onClick={() => onConnect(channel.type)}
            className={PRIMARY_ACTION}
          >
            <ChannelsIcon className="size-4" />
            <span>{t.channels.actions.connect}</span>
          </button>
        ) : null}

        {channel.status === 'error' ? (
          <button
            type="button"
            onClick={() => onConnect(channel.type)}
            className={PRIMARY_ACTION}
          >
            <RetryIcon className="size-4" />
            <span>{t.channels.actions.retry}</span>
          </button>
        ) : null}

        {showTest ? (
          <button
            type="button"
            onClick={() => onTest(channel.id)}
            disabled={testing}
            aria-busy={testing || undefined}
            className={SECONDARY_ACTION}
          >
            <ActivityIcon
              className={`size-4 ${testing ? 'animate-spin motion-reduce:animate-none' : ''}`.trim()}
            />
            <span>{testing ? t.channels.actions.testing : t.channels.actions.test}</span>
          </button>
        ) : null}

        {showDisconnect ? (
          <button
            type="button"
            onClick={() => onDisconnect(channel)}
            disabled={testing}
            className={`${DANGER_ACTION} sm:ms-auto`}
          >
            <PowerIcon className="size-4" />
            <span>{t.channels.actions.disconnect}</span>
          </button>
        ) : null}
      </div>
    </article>
  );
}
