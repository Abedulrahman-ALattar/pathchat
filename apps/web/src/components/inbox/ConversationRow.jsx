import {
  formatListStamp,
  getInitials,
  getLastMessage,
  resolveText,
} from '../../inbox/model.js';
import { useLocale } from '../../context/LocaleContext.jsx';
import ChannelIcon from './ChannelIcon.jsx';
import StateBadge from './StateBadge.jsx';

export default function ConversationRow({ conversation, selected, onSelect }) {
  const { t, locale } = useLocale();
  const name = resolveText(conversation.customer.name, locale);
  const channelLabel = t.inbox.channels[conversation.channel] ?? conversation.channel;
  const lastMessage = getLastMessage(conversation);
  const lastBody = resolveText(lastMessage?.body, locale);
  const preview =
    lastMessage?.sender === 'human'
      ? `${t.inbox.lastMessageYou} ${lastBody}`
      : lastBody;

  return (
    <li>
      <button
        type="button"
        onClick={() => onSelect(conversation.id)}
        aria-current={selected ? 'true' : undefined}
        className={`relative block w-full border-b border-line px-3.5 py-2.5 text-start transition-colors ${
          selected ? 'bg-elevated' : 'bg-surface hover:bg-elevated/60'
        }`}
      >
        {selected ? (
          <span
            aria-hidden="true"
            className="absolute inset-y-0 start-0 w-0.5 bg-gold"
          />
        ) : null}

        <div className="flex items-start gap-3">
          <span
            aria-hidden="true"
            className="flex size-9 shrink-0 items-center justify-center rounded-full border border-line bg-elevated text-xs font-medium text-ink"
          >
            {getInitials(name)}
          </span>

          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <span className="truncate text-sm font-medium leading-5 text-ink">{name}</span>
              <time
                dateTime={lastMessage?.at}
                className="shrink-0 text-[11px] leading-4 tabular-nums text-muted"
              >
                {formatListStamp(lastMessage?.at, locale)}
              </time>
            </div>

            <div className="mt-0.5 flex items-center gap-1.5 text-[11px] leading-4 text-muted">
              <ChannelIcon channel={conversation.channel} className="size-3.5" />
              <span>{channelLabel}</span>
              <StateBadge state={conversation.state} className="ms-auto" />
            </div>

            <p className="mt-1 line-clamp-1 text-[13px] leading-5 text-muted">
              {preview}
            </p>
          </div>
        </div>
      </button>
    </li>
  );
}
