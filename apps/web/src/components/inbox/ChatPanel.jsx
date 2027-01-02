import { useEffect, useRef, useState } from 'react';
import { CONVERSATION_STATES } from '@path-chat/shared';
import {
  getAvailableActions,
  getInitials,
  resolveText,
} from '../../inbox/model.js';
import { useLocale } from '../../context/LocaleContext.jsx';
import { AgentsIcon, AlertIcon, BackIcon, BotIcon, UserIcon, XIcon } from '../icons.jsx';
import ChannelIcon from './ChannelIcon.jsx';
import Composer from './Composer.jsx';
import { InboxEmptyState } from './InboxStates.jsx';
import MessageBubble from './MessageBubble.jsx';
import StateBadge from './StateBadge.jsx';

const PRIMARY_ACTION =
  'disabled:cursor-not-allowed disabled:opacity-45 inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-base bg-gold px-3 text-[13px] font-semibold text-gold-ink transition-opacity hover:opacity-90 @xl:h-9 @xl:flex-none';
const SECONDARY_ACTION =
  'disabled:cursor-not-allowed disabled:opacity-45 inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-base border border-line bg-elevated px-3 text-[13px] font-medium text-ink transition-colors hover:border-gold hover:text-gold @xl:h-9 @xl:flex-none';

export default function ChatPanel({
  conversation,
  onTransition,
  onSend,
  onBack,
  contactPanelId,
  contactOpen,
  contactToggleRef,
  onToggleContact,
}) {
  const { t, locale } = useLocale();
  const scrollRef = useRef(null);
  // Both are keyed by conversation id so they never show on another chat.
  const [pendingId, setPendingId] = useState(null);
  const [failedId, setFailedId] = useState(null);

  // Keep the newest message in view when switching chats or sending a reply.
  useEffect(() => {
    const node = scrollRef.current;
    if (node) {
      node.scrollTop = node.scrollHeight;
    }
  }, [conversation?.id, conversation?.messages.length]);

  if (!conversation) {
    return <InboxEmptyState variant="select" />;
  }

  const customerName = resolveText(conversation.customer.name, locale);
  const channelLabel = t.inbox.channels[conversation.channel] ?? conversation.channel;
  const handoverReason = resolveText(conversation.handoverReason, locale);
  const isWaiting = conversation.state === CONVERSATION_STATES.WAITING_HUMAN;
  const actions = getAvailableActions(conversation.state);
  const pending = pendingId === conversation.id;

  async function runAction(action) {
    const { id } = conversation;
    setPendingId(id);
    setFailedId(null);
    const updated = await onTransition(id, action);
    setPendingId((current) => (current === id ? null : current));

    if (!updated) {
      setFailedId(id);
    }
  }

  return (
    <div className="flex min-h-0 min-w-0 flex-1 flex-col bg-canvas">
      {/* A container so the actions respond to this column, not the viewport. */}
      <header className="@container shrink-0 border-b border-line bg-surface px-3 py-2.5 sm:px-4">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <div className="flex min-w-0 flex-1 items-center gap-2.5">
            <button
              type="button"
              onClick={onBack}
              aria-label={t.inbox.actions.back}
              className="inline-flex size-9 shrink-0 items-center justify-center rounded-base border border-line bg-elevated text-ink transition-colors hover:border-gold hover:text-gold lg:hidden"
            >
              <BackIcon className="size-[18px]" />
            </button>

            <span
              aria-hidden="true"
              className="hidden size-9 shrink-0 items-center justify-center rounded-full border border-line bg-elevated text-xs font-medium text-ink sm:flex"
            >
              {getInitials(customerName)}
            </span>

            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <h2 className="truncate text-[15px] font-medium leading-6 text-ink">
                  {customerName}
                </h2>
                <StateBadge state={conversation.state} />
              </div>
              <div className="mt-0.5 flex items-center gap-1.5 text-xs leading-4 text-muted">
                <ChannelIcon channel={conversation.channel} className="size-3.5" />
                <span>{channelLabel}</span>
                <span aria-hidden="true">·</span>
                <span dir="ltr" className="truncate">
                  {conversation.customer.handle}
                </span>
              </div>
            </div>

            <button
              ref={contactToggleRef}
              type="button"
              onClick={onToggleContact}
              aria-expanded={contactOpen}
              aria-controls={contactOpen ? contactPanelId : undefined}
              aria-label={contactOpen ? t.inbox.contact.close : t.inbox.contact.open}
              title={contactOpen ? t.inbox.contact.close : t.inbox.contact.open}
              className={`inline-flex size-9 shrink-0 items-center justify-center rounded-base border bg-elevated transition-colors hover:border-gold hover:text-gold ${
                contactOpen ? 'border-gold text-gold' : 'border-line text-ink'
              }`}
            >
              <UserIcon className="size-[18px]" />
            </button>
          </div>

          {actions.length > 0 ? (
            <div className="flex w-full items-center gap-2 @xl:w-auto">
              {actions.includes('takeOver') ? (
                <button
                  type="button"
                  onClick={() => runAction('takeOver')}
                  disabled={pending}
                  className={PRIMARY_ACTION}
                >
                  <AgentsIcon className="size-4" />
                  <span>{t.inbox.actions.takeOver}</span>
                </button>
              ) : null}

              {actions.includes('returnToBot') ? (
                <button
                  type="button"
                  onClick={() => runAction('returnToBot')}
                  disabled={pending}
                  className={SECONDARY_ACTION}
                >
                  <BotIcon className="size-4" />
                  <span>{t.inbox.actions.returnToBot}</span>
                </button>
              ) : null}

              {actions.includes('close') ? (
                <button
                  type="button"
                  onClick={() => runAction('close')}
                  disabled={pending}
                  className={SECONDARY_ACTION}
                >
                  <XIcon className="size-4" />
                  <span>{t.inbox.actions.close}</span>
                </button>
              ) : null}
            </div>
          ) : null}
        </div>
      </header>

      {failedId === conversation.id ? (
        <p
          role="alert"
          className="flex shrink-0 items-start gap-2 border-b border-error/30 bg-error/10 px-3 py-2 text-[13px] leading-5 text-error sm:px-4"
        >
          <AlertIcon className="mt-0.5 size-4 shrink-0" />
          <span>{t.inbox.actionFailed}</span>
        </p>
      ) : null}

      {isWaiting && handoverReason ? (
        <div className="flex shrink-0 items-start gap-2 border-b border-waiting/25 bg-waiting/10 px-3 py-2 text-[13px] leading-5 text-waiting sm:px-4">
          <AlertIcon className="mt-0.5 size-4 shrink-0" />
          <p className="min-w-0 flex-1">
            <span className="font-medium">{t.inbox.handoverLabel}</span>{' '}
            <span>{handoverReason}</span>
          </p>
        </div>
      ) : null}

      <ol
        ref={scrollRef}
        aria-label={t.inbox.messagesLabel}
        className="flex min-h-0 flex-1 list-none flex-col gap-3 overflow-y-auto overscroll-contain px-3 py-4 sm:px-4"
      >
        {conversation.messages.map((message) => (
          <MessageBubble key={message.id} message={message} />
        ))}
      </ol>

      <Composer
        key={conversation.id}
        state={conversation.state}
        onSend={(text) => onSend(conversation.id, text)}
      />
    </div>
  );
}
