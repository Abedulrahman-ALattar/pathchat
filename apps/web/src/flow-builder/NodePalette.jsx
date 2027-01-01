import { useLocale } from '../context/LocaleContext.jsx';
import { AgentsIcon, MessageIcon } from '../components/icons.jsx';
import { ConditionIcon, TriggerIcon } from './flowIcons.jsx';

const PALETTE_ITEMS = [
  { type: 'trigger', Icon: TriggerIcon, accent: 'text-gold' },
  { type: 'message', Icon: MessageIcon, accent: 'text-bot' },
  { type: 'condition', Icon: ConditionIcon, accent: 'text-agent' },
  { type: 'handover', Icon: AgentsIcon, accent: 'text-waiting' },
];

export default function NodePalette({ onAddNode }) {
  const { t } = useLocale();

  return (
    <div
      role="toolbar"
      aria-label={t.flow.palette.label}
      className="flex max-w-[calc(100vw-4rem)] flex-wrap items-center gap-1 rounded-base border border-line bg-surface/95 p-1 shadow-md backdrop-blur-sm"
    >
      {PALETTE_ITEMS.map(({ type, Icon, accent }) => (
        <button
          key={type}
          type="button"
          onClick={() => onAddNode(type)}
          className="inline-flex h-8 items-center gap-1.5 rounded-md px-2.5 text-[12px] font-medium text-ink transition-colors hover:bg-elevated"
        >
          <Icon className={`size-4 ${accent}`} />
          <span>{t.flow.nodeTypes[type]}</span>
        </button>
      ))}
    </div>
  );
}
