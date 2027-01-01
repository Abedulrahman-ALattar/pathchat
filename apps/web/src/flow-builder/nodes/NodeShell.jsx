const ACCENTS = Object.freeze({
  trigger: {
    bar: 'bg-gold',
    icon: 'border-gold/25 bg-gold/10 text-gold',
  },
  message: {
    bar: 'bg-bot',
    icon: 'border-bot/25 bg-bot/10 text-bot',
  },
  condition: {
    bar: 'bg-agent',
    icon: 'border-agent/25 bg-agent/10 text-agent',
  },
  handover: {
    bar: 'bg-waiting',
    icon: 'border-waiting/25 bg-waiting/10 text-waiting',
  },
});

export default function NodeShell({
  nodeType,
  selected = false,
  icon: Icon,
  title,
  children,
  footer = null,
}) {
  const accent = ACCENTS[nodeType] ?? ACCENTS.message;

  return (
    <div
      className={`flow-node-shell relative w-[236px] rounded-base border bg-surface text-start shadow-sm transition-colors ${
        selected ? 'border-gold ring-1 ring-gold/30' : 'border-line'
      }`}
    >
      <span
        aria-hidden="true"
        className={`absolute inset-x-0 top-0 h-[3px] rounded-t-base ${accent.bar}`}
      />
      <div className="flex items-center gap-2.5 px-3.5 pb-2 pt-3.5">
        <span
          aria-hidden="true"
          className={`flex size-7 shrink-0 items-center justify-center rounded-base border ${accent.icon}`}
        >
          <Icon className="size-4" />
        </span>
        <p className="truncate text-[13px] font-semibold leading-5 text-ink">{title}</p>
      </div>
      <div className="px-3.5 pb-3 text-[12.5px] leading-5 text-muted">{children}</div>
      {footer ? (
        <div className="border-t border-line px-3.5 py-2 text-[11px] leading-4 text-muted">
          {footer}
        </div>
      ) : null}
    </div>
  );
}
