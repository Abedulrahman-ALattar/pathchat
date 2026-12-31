import { useId, useState } from 'react';
import { useLocale } from '../../context/LocaleContext.jsx';
import { ChannelsIcon, TelegramIcon, WhatsAppIcon, XIcon } from '../icons.jsx';
import ModalShell from './ModalShell.jsx';

const DANGER_ACTION =
  'inline-flex h-10 items-center justify-center rounded-base border border-error/30 bg-error/10 px-4 text-sm font-medium text-error transition-colors hover:border-error/50 hover:bg-error/15 disabled:cursor-not-allowed disabled:opacity-45';
const SECONDARY_ACTION =
  'inline-flex h-10 items-center justify-center rounded-base border border-line bg-surface px-4 text-sm font-medium text-ink transition-colors hover:border-gold hover:text-gold disabled:cursor-not-allowed disabled:opacity-45';

const CHANNEL_ICONS = {
  whatsapp: WhatsAppIcon,
  telegram: TelegramIcon,
};

export default function DisconnectChannelModal({ channel, onClose, onConfirm }) {
  const { t } = useLocale();
  const titleId = useId();
  const descriptionId = useId();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  const Icon = CHANNEL_ICONS[channel.type] ?? ChannelsIcon;

  async function handleConfirm() {
    if (busy) {
      return;
    }

    setBusy(true);
    setError(false);
    const result = await onConfirm(channel.id);

    if (result?.ok) {
      return;
    }

    setBusy(false);
    setError(true);
  }

  function handleClose() {
    if (!busy) {
      onClose();
    }
  }

  return (
    <ModalShell
      labelledBy={titleId}
      describedBy={descriptionId}
      onClose={handleClose}
      closeDisabled={busy}
      fallbackFocusSelector={`[data-channel="${channel.type}"] button`}
      panelClassName="sm:max-w-sm"
    >
      <div className="px-4 pb-4 pt-3 sm:px-5 sm:pt-4">
        <div className="flex items-start justify-between gap-3">
          <span
            aria-hidden="true"
            className="flex size-10 shrink-0 items-center justify-center rounded-base border border-line bg-surface text-ink"
          >
            <Icon className="size-5" />
          </span>
          <button
            type="button"
            onClick={handleClose}
            disabled={busy}
            aria-label={t.channels.actions.close}
            className="inline-flex size-8 shrink-0 items-center justify-center rounded-base text-muted transition-colors hover:bg-surface hover:text-ink disabled:cursor-not-allowed disabled:opacity-45"
          >
            <XIcon className="size-4" />
          </button>
        </div>

        <h2 id={titleId} className="mt-3 text-base font-semibold text-ink">
          {t.channels.disconnect.title[channel.type]}
        </h2>
        <p id={descriptionId} className="mt-1.5 text-sm leading-relaxed text-muted">
          {t.channels.disconnect.body}
        </p>

        {error ? (
          <p role="alert" className="mt-3 text-[13px] leading-5 text-error">
            {t.channels.feedback.actionFailed}
          </p>
        ) : null}
      </div>

      <div className="flex shrink-0 items-center justify-end gap-2 border-t border-line px-4 py-3 sm:px-5">
        <button
          type="button"
          onClick={handleClose}
          disabled={busy}
          data-autofocus=""
          className={SECONDARY_ACTION}
        >
          {t.channels.actions.cancel}
        </button>
        <button type="button" onClick={handleConfirm} disabled={busy} className={DANGER_ACTION}>
          {busy ? t.channels.actions.disconnecting : t.channels.actions.disconnect}
        </button>
      </div>
    </ModalShell>
  );
}
