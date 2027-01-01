import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { useLocale } from '../context/LocaleContext.jsx';
import { choosePreviewOption, createPreviewRun } from './previewEngine.js';
import {
  BotIcon,
  RetryIcon,
  TelegramIcon,
  WhatsAppIcon,
  XIcon,
} from '../components/icons.jsx';
import ModalShell from '../components/channels/ModalShell.jsx';

const CHANNELS = [
  { key: 'whatsapp', Icon: WhatsAppIcon },
  { key: 'telegram', Icon: TelegramIcon },
];

export default function TestChatModal({ graph, onClose }) {
  const { t } = useLocale();
  const idPrefix = useId();
  const titleId = `${idPrefix}-title`;
  const descriptionId = `${idPrefix}-description`;
  const transcriptRef = useRef(null);
  const [channel, setChannel] = useState('whatsapp');
  const fallbacks = useMemo(
    () => ({
      triggerText: t.flow.preview.fallbacks.trigger,
      messageText: t.flow.preview.fallbacks.message,
      buttonText: t.flow.inspector.fields.buttonLabel,
    }),
    [t],
  );
  const [isOpen, setIsOpen] = useState(true);
  const [run, setRun] = useState(() => createPreviewRun(graph, fallbacks));
  const hasTrigger = graph.nodes.some((node) => node.type === 'trigger');

  useEffect(() => {
    const transcript = transcriptRef.current;

    if (transcript) {
      transcript.scrollTop = transcript.scrollHeight;
    }
  }, [run.messages.length, run.choices.length]);

  const hasCondition = graph.nodes.some((node) => node.type === 'condition');

  function restart() {
    setRun(createPreviewRun(graph, fallbacks, { isOpen }));
  }

  function changeHours(next) {
    setIsOpen(next);
    setRun(createPreviewRun(graph, fallbacks, { isOpen: next }));
  }

  function choose(choice) {
    setRun((current) => choosePreviewOption(graph, current, choice.id));
  }

  function eventText(message) {
    if (message.event === 'handover') {
      return t.flow.preview.handover;
    }

    if (message.event === 'loop') {
      return t.flow.preview.loop;
    }

    if (message.event === 'open') {
      return t.flow.preview.checkedOpen;
    }

    if (message.event === 'closed') {
      return t.flow.preview.checkedClosed;
    }

    return t.flow.preview.ended;
  }

  return (
    <ModalShell
      labelledBy={titleId}
      describedBy={descriptionId}
      onClose={onClose}
      fallbackFocusSelector="[data-test-chat-trigger]"
    >
      <div
        data-channel={channel}
        className="chat-preview flex h-[min(78dvh,520px)] min-h-0 flex-col"
      >
        <div className="flex shrink-0 items-center gap-2.5 px-4 pb-2.5 pt-3.5">
          <span className="chat-preview__badge flex size-8 shrink-0 items-center justify-center rounded-base border">
            <BotIcon className="size-4" />
          </span>
          <div className="min-w-0 flex-1">
            <h2 id={titleId} className="text-sm font-semibold leading-5 text-ink">
              {t.flow.preview.title}
            </h2>
            <p id={descriptionId} className="truncate text-[11.5px] leading-4 text-muted">
              {t.flow.preview.subtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.flow.preview.close}
            className="inline-flex size-8 shrink-0 items-center justify-center rounded-base text-muted transition-colors hover:bg-surface hover:text-ink"
          >
            <XIcon className="size-4" />
          </button>
        </div>

        <div
          role="group"
          aria-label={t.flow.preview.channelLabel}
          className="flex shrink-0 gap-1.5 border-y border-line px-4 py-2"
        >
          {CHANNELS.map(({ key, Icon }) => {
            const active = channel === key;

            return (
              <button
                key={key}
                type="button"
                aria-pressed={active}
                onClick={() => setChannel(key)}
                className={`inline-flex h-8 flex-1 items-center justify-center gap-1.5 rounded-base border text-[12px] font-medium transition-colors ${
                  active
                    ? key === 'whatsapp'
                      ? 'border-online/40 bg-online/10 text-online'
                      : 'border-bot/40 bg-bot/10 text-bot'
                    : 'border-line bg-surface text-muted hover:text-ink'
                }`}
              >
                <Icon className="size-4 shrink-0" />
                {t.flow.preview[key]}
              </button>
            );
          })}
        </div>

        {hasCondition ? (
          <label className="flex shrink-0 items-center justify-between gap-2 border-b border-line px-4 py-2 text-[12px] text-muted">
            {t.flow.preview.hoursLabel}
            <select
              value={isOpen ? 'open' : 'closed'}
              onChange={(event) => changeHours(event.target.value === 'open')}
              className="h-8 rounded-base border border-line-input bg-surface px-2 text-[12px] text-ink"
            >
              <option value="open">{t.flow.branches.yes}</option>
              <option value="closed">{t.flow.branches.no}</option>
            </select>
          </label>
        ) : null}

        {run.status === 'no-trigger' ? (
          <div className="flex min-h-0 flex-1 flex-col items-center justify-center px-6 py-6 text-center">
            <span className="flex size-10 items-center justify-center rounded-base border border-line bg-surface text-muted">
              <BotIcon className="size-5" />
            </span>
            <p className="mt-3 text-sm font-semibold text-ink">
              {t.flow.preview.noTriggerTitle}
            </p>
            <p className="mt-1 max-w-xs text-[12px] leading-5 text-muted">
              {t.flow.preview.noTriggerBody}
            </p>
          </div>
        ) : (
          <div
            ref={transcriptRef}
            role="log"
            aria-live="polite"
            aria-label={t.flow.preview.chatLabel}
            className="chat-preview__surface flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto px-3.5 py-3"
          >
            {run.messages.map((message) => {
              if (message.role === 'event') {
                return (
                  <div key={message.id} className="flex flex-col items-center gap-1 py-0.5">
                    <p className="rounded-full border border-line bg-surface px-2.5 py-0.5 text-[11px] leading-4 text-muted">
                      {eventText(message)}
                    </p>
                    {message.event === 'handover' && message.note ? (
                      <p className="max-w-[85%] text-center text-[11px] leading-4 text-muted">
                        {message.note}
                      </p>
                    ) : null}
                  </div>
                );
              }

              const isCustomer = message.role === 'customer';

              return (
                <div
                  key={message.id}
                  className={`flex ${isCustomer ? 'justify-end' : 'justify-start'}`}
                >
                  <p
                    dir="auto"
                    className={`max-w-[82%] whitespace-pre-wrap break-words px-3 py-2 text-[13px] leading-5 ${
                      isCustomer
                        ? 'chat-bubble--customer rounded-2xl rounded-ee-md bg-gold text-gold-ink'
                        : 'chat-bubble--bot rounded-2xl rounded-ss-md border border-line bg-surface text-ink'
                    }`}
                  >
                    <span className="sr-only">
                      {isCustomer ? t.flow.preview.customerLabel : t.flow.preview.botLabel}:{' '}
                    </span>
                    {message.text}
                  </p>
                </div>
              );
            })}
          </div>
        )}

        {run.status === 'awaiting' && run.choices.length > 0 ? (
          <div
            role="group"
            aria-label={t.flow.preview.choicesLabel}
            className="flex shrink-0 flex-col gap-1.5 border-t border-line px-4 py-2.5"
          >
            {run.choices.map((choice) => (
              <button
                key={choice.id}
                type="button"
                onClick={() => choose(choice)}
                className="chat-preview__choice inline-flex h-9 w-full min-w-0 items-center justify-center rounded-base border bg-surface px-3 text-[12.5px] font-medium text-ink transition-colors"
              >
                <span className="truncate">{choice.label}</span>
              </button>
            ))}
          </div>
        ) : null}

        <div className="flex shrink-0 items-center justify-between gap-2 border-t border-line px-4 py-2">
          <p className="min-w-0 text-[10.5px] leading-4 text-muted">
            {t.flow.preview.footerHint}
          </p>
          {hasTrigger ? (
            <button
              type="button"
              onClick={restart}
              className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-base border border-line px-2.5 text-[11.5px] font-medium text-ink transition-colors hover:border-gold hover:text-gold"
            >
              <RetryIcon className="size-3.5" />
              {t.flow.preview.restart}
            </button>
          ) : null}
        </div>
      </div>
    </ModalShell>
  );
}
