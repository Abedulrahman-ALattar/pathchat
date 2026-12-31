import { STATE_FILTER } from '../../inbox/model.js';
import { useLocale } from '../../context/LocaleContext.jsx';

const STATE_STYLES = {
  waiting: 'border-waiting/35 bg-waiting/10 text-waiting',
  bot: 'border-bot/30 bg-bot/10 text-bot',
  agent: 'border-agent/30 bg-agent/10 text-agent',
  closed: 'border-line bg-elevated text-closed',
};

export default function StateBadge({ state, className = '' }) {
  const { t } = useLocale();
  const key = STATE_FILTER[state] ?? 'closed';

  return (
    <span
      data-state={state}
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2 py-0.5 text-[11px] font-medium leading-4 ${STATE_STYLES[key]} ${className}`.trim()}
    >
      <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
      <span>{t.inbox.state[key]}</span>
    </span>
  );
}
