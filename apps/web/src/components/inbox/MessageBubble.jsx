import {
  formatClock,
  resolveText,
} from '../../inbox/model.js';
import { useLocale } from '../../context/LocaleContext.jsx';
import { AgentsIcon, BotIcon, UserIcon } from '../icons.jsx';

const SENDERS = {
  customer: {
    Icon: UserIcon,
    tone: 'text-muted',
    bubble: 'border border-line bg-elevated text-ink',
  },
  bot: {
    Icon: BotIcon,
    tone: 'text-bot',
    bubble: 'border border-bot/30 bg-bot/10 text-ink',
  },
  human: {
    Icon: AgentsIcon,
    tone: 'text-agent',
    bubble: 'border border-agent/30 border-e-2 border-e-gold bg-agent/10 text-ink',
  },
};

export default function MessageBubble({ message }) {
  const { t, locale } = useLocale();
  const sender = SENDERS[message.sender] ?? SENDERS.customer;
  const { Icon, tone, bubble } = sender;
  const onEnd = message.sender !== 'customer';
  const label = t.inbox.senders[message.sender] ?? t.inbox.senders.customer;
  const body = resolveText(message.body, locale);

  return (
    <li
      className={`flex max-w-[88%] flex-col gap-1 sm:max-w-[78%] ${
        onEnd ? 'items-end self-end' : 'items-start self-start'
      }`}
    >
      <div className="flex items-center gap-1.5 px-0.5">
        <Icon className={`size-3.5 ${tone}`} />
        <span className={`text-xs font-medium ${tone}`}>{label}</span>
        <time dateTime={message.at} className="text-[11px] tabular-nums text-muted">
          {formatClock(message.at, locale)}
        </time>
      </div>
      <p
        className={`whitespace-pre-wrap break-words rounded-base px-3.5 py-2.5 text-sm leading-relaxed ${bubble}`}
      >
        {body}
      </p>
    </li>
  );
}
