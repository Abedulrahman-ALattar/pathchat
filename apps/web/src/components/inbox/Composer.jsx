import { useState } from 'react';
import { CONVERSATION_STATES } from '@path-chat/shared';
import { useLocale } from '../../context/LocaleContext.jsx';
import { SendIcon } from '../icons.jsx';

export default function Composer({ state, onSend }) {
  const { t } = useLocale();
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const [failed, setFailed] = useState(false);
  const isUnlocked = state === CONVERSATION_STATES.HUMAN;
  const isClosed = state === CONVERSATION_STATES.CLOSED;

  async function handleSend() {
    const trimmed = text.trim();

    if (!trimmed || sending) {
      return;
    }

    setSending(true);
    setFailed(false);
    const result = await onSend(trimmed);
    setSending(false);

    if (result) {
      setText('');
    } else {
      setFailed(true);
    }
  }

  function handleSubmit(event) {
    event.preventDefault();
    handleSend();
  }

  function handleKeyDown(event) {
    if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      handleSend();
    }
  }

  return (
    <div className="shrink-0 border-t border-line bg-elevated px-3 py-3 sm:px-4">
      {isUnlocked ? (
        <form onSubmit={handleSubmit}>
          {failed ? (
            <p role="alert" className="mb-2 text-[13px] leading-5 text-error">
              {t.inbox.composer.sendFailed}
            </p>
          ) : null}
          <div className="flex items-end gap-2">
            <textarea
              rows={1}
              value={text}
              onChange={(event) => setText(event.target.value)}
              onKeyDown={handleKeyDown}
              aria-label={t.inbox.composer.label}
              placeholder={t.inbox.composer.placeholder}
              className="max-h-28 min-h-11 flex-1 resize-none rounded-base border border-line-input bg-surface px-3 py-2.5 text-sm leading-5 text-ink placeholder:text-muted transition-colors focus:border-gold"
            />
            <button
              type="submit"
              disabled={!text.trim() || sending}
              aria-label={t.inbox.composer.send}
              className="inline-flex size-11 shrink-0 items-center justify-center rounded-base bg-gold text-gold-ink transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <SendIcon className="size-[18px]" />
            </button>
          </div>
          <p className="mt-1.5 text-[11px] leading-4 text-muted">{t.inbox.composer.hint}</p>
        </form>
      ) : (
        <div
          role="status"
          aria-live="polite"
          className="flex min-h-11 items-center justify-center rounded-base border border-dashed border-line bg-canvas/50 px-3 py-2 text-center text-[13px] leading-5 text-muted"
        >
          {isClosed
            ? t.inbox.composer.lockedClosed
            : t.inbox.composer.lockedBeforeTakeOver}
        </div>
      )}
    </div>
  );
}
