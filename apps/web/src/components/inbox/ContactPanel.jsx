import { useEffect, useRef, useState } from 'react';
import { formatListStamp, getInitials, resolveText } from '../../inbox/model.js';
import { useLocale } from '../../context/LocaleContext.jsx';
import { AlertIcon, XIcon } from '../icons.jsx';
import ChannelIcon from './ChannelIcon.jsx';

const FIELD =
  'w-full min-w-0 rounded-base border border-line-input bg-canvas px-2.5 text-[13px] text-ink placeholder:text-muted transition-colors focus:border-gold';
const ADD_BUTTON =
  'inline-flex h-9 shrink-0 items-center justify-center rounded-base border border-line bg-elevated px-3 text-[13px] font-medium text-ink transition-colors hover:border-gold hover:text-gold disabled:cursor-not-allowed disabled:opacity-45';

function Section({ title, children }) {
  return (
    <section className="border-b border-line px-3.5 py-3 last:border-b-0">
      <h3 className="mb-2 text-xs font-semibold text-muted">{title}</h3>
      {children}
    </section>
  );
}

function Detail({ label, children }) {
  return (
    <div className="flex items-baseline justify-between gap-3">
      <dt className="shrink-0 text-muted">{label}</dt>
      <dd className="min-w-0 break-words text-end font-medium text-ink">{children}</dd>
    </div>
  );
}

export default function ContactPanel({
  conversation,
  autoFocus,
  onClose,
  onAddTag,
  onRemoveTag,
  onAddNote,
}) {
  const { t, locale } = useLocale();
  const closeRef = useRef(null);
  const [tag, setTag] = useState('');
  const [note, setNote] = useState('');
  const [pending, setPending] = useState(false);
  const [failed, setFailed] = useState(false);
  const { customer, channel } = conversation;
  const name = resolveText(customer.name, locale);
  const copy = t.inbox.contact;

  // Only a user-opened panel takes focus, not the one shown by default.
  useEffect(() => {
    if (autoFocus) {
      closeRef.current?.focus();
    }
  }, [autoFocus]);

  async function run(action) {
    if (pending) {
      return false;
    }

    setPending(true);
    setFailed(false);
    const result = await action();
    setPending(false);
    setFailed(!result);
    return Boolean(result);
  }

  async function submitTag(event) {
    event.preventDefault();

    // The draft is kept on failure so it can be retried.
    if (tag.trim() && (await run(() => onAddTag(conversation.id, tag)))) {
      setTag('');
    }
  }

  async function submitNote(event) {
    event.preventDefault();

    if (note.trim() && (await run(() => onAddNote(conversation.id, note)))) {
      setNote('');
    }
  }

  return (
    <>
      <header className="flex shrink-0 items-center justify-between gap-2 border-b border-line px-3.5 py-2.5">
        <h2 className="text-sm font-semibold text-ink">{copy.title}</h2>
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label={copy.close}
          className="inline-flex size-8 items-center justify-center rounded-base text-muted transition-colors hover:bg-elevated hover:text-ink"
        >
          <XIcon className="size-4" />
        </button>
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
        <div className="border-b border-line px-3.5 py-3">
          <div className="flex items-center gap-2.5">
            <span
              aria-hidden="true"
              className="flex size-9 shrink-0 items-center justify-center rounded-full border border-line bg-elevated text-xs font-medium text-ink"
            >
              {getInitials(name)}
            </span>
            <p className="min-w-0 break-words text-sm font-medium text-ink">{name}</p>
          </div>

          <dl className="mt-3 space-y-1.5 text-[13px] leading-5">
            <Detail label={copy.channel}>
              <span className="inline-flex items-center gap-1.5">
                <ChannelIcon channel={channel} className="size-3.5" />
                {t.inbox.channels[channel] ?? channel}
              </span>
            </Detail>
            {channel === 'telegram' ? (
              <>
                <Detail label={copy.telegramId}>
                  <bdi dir="ltr">{customer.telegramId}</bdi>
                </Detail>
                <Detail label={copy.username}>
                  <bdi dir="ltr">{customer.handle}</bdi>
                </Detail>
              </>
            ) : (
              <Detail label={copy.phone}>
                <bdi dir="ltr">{customer.handle}</bdi>
              </Detail>
            )}
          </dl>
        </div>

        {failed ? (
          <p
            role="alert"
            className="flex items-start gap-2 border-b border-error/30 bg-error/10 px-3.5 py-2 text-[13px] leading-5 text-error"
          >
            <AlertIcon className="mt-0.5 size-4 shrink-0" />
            <span>{copy.saveFailed}</span>
          </p>
        ) : null}

        <Section title={copy.tags}>
          {customer.tags.length > 0 ? (
            <ul className="mb-2 flex flex-wrap gap-1.5">
              {customer.tags.map((item) => {
                const label = resolveText(item.label, locale);

                return (
                  <li
                    key={item.id}
                    className="inline-flex max-w-full items-center gap-1 rounded-full border border-line bg-elevated py-0.5 pe-1 ps-2.5 text-xs text-ink"
                  >
                    <bdi className="truncate">{label}</bdi>
                    <button
                      type="button"
                      disabled={pending}
                      onClick={() => run(() => onRemoveTag(conversation.id, item.id))}
                      aria-label={copy.removeTag.replace('{tag}', label)}
                      className="inline-flex size-5 shrink-0 items-center justify-center rounded-full text-muted hover:text-error"
                    >
                      <XIcon className="size-3" />
                    </button>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="mb-2 text-[13px] text-muted">{copy.noTags}</p>
          )}
          <form onSubmit={submitTag} className="flex gap-2">
            <input
              type="text"
              dir="auto"
              value={tag}
              maxLength={30}
              onChange={(event) => setTag(event.target.value)}
              aria-label={copy.tagLabel}
              placeholder={copy.tagPlaceholder}
              className={`h-9 ${FIELD}`}
            />
            <button type="submit" disabled={!tag.trim() || pending} className={ADD_BUTTON}>
              {copy.add}
            </button>
          </form>
        </Section>

        <Section title={copy.notes}>
          <form onSubmit={submitNote}>
            <textarea
              rows={2}
              dir="auto"
              value={note}
              maxLength={500}
              onChange={(event) => setNote(event.target.value)}
              aria-label={copy.noteLabel}
              placeholder={copy.notePlaceholder}
              className={`resize-none py-2 leading-5 ${FIELD}`}
            />
            <div className="mt-1 flex items-center justify-between gap-2">
              <p className="text-[11px] leading-4 text-muted">{copy.noteHint}</p>
              <button type="submit" disabled={!note.trim() || pending} className={ADD_BUTTON}>
                {copy.addNote}
              </button>
            </div>
          </form>

          {customer.notes.length > 0 ? (
            <ul className="mt-2 space-y-2">
              {customer.notes.map((item) => (
                <li
                  key={item.id}
                  className="rounded-base border border-line bg-canvas/60 px-2.5 py-2"
                >
                  <p
                    dir="auto"
                    className="whitespace-pre-wrap break-words text-[13px] leading-5 text-ink"
                  >
                    {resolveText(item.body, locale)}
                  </p>
                  <p className="mt-1 text-[11px] leading-4 text-muted">
                    {resolveText(item.author, locale)} ·{' '}
                    <time dateTime={item.at}>{formatListStamp(item.at, locale)}</time>
                  </p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-2 text-[13px] text-muted">{copy.noNotes}</p>
          )}
        </Section>

        <Section title={copy.history}>
          {customer.history.length > 0 ? (
            <ul className="space-y-2">
              {customer.history.map((item) => (
                <li key={item.id} className="flex items-start gap-2">
                  <ChannelIcon channel={item.channel} className="mt-0.5 size-3.5 text-muted" />
                  <div className="min-w-0 flex-1">
                    <p className="break-words text-[13px] leading-5 text-ink">
                      {resolveText(item.summary, locale)}
                    </p>
                    <p className="text-[11px] leading-4 text-muted">
                      {t.inbox.state.closed} ·{' '}
                      <time dateTime={item.at}>{formatListStamp(item.at, locale)}</time>
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-[13px] text-muted">{copy.noHistory}</p>
          )}
        </Section>
      </div>
    </>
  );
}
