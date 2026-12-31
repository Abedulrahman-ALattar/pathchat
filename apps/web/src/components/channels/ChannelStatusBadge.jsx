import { useLocale } from '../../context/LocaleContext.jsx';

// Connected uses the online token; disconnected keeps a neutral badge with the
// error status dot, while error gets the full error treatment.
const STATUS_STYLES = {
  connected: {
    badge: 'border-online/30 bg-online/10 text-online',
    dot: 'bg-current',
  },
  disconnected: {
    badge: 'border-line bg-elevated text-muted',
    dot: 'bg-error',
  },
  error: {
    badge: 'border-error/35 bg-error/10 text-error',
    dot: 'bg-current',
  },
};

export default function ChannelStatusBadge({ status, className = '' }) {
  const { t } = useLocale();
  const styles = STATUS_STYLES[status] ?? STATUS_STYLES.disconnected;

  return (
    <span
      data-status={status}
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2 py-0.5 text-[11px] font-medium leading-4 ${styles.badge} ${className}`.trim()}
    >
      <span aria-hidden="true" className={`size-1.5 rounded-full ${styles.dot}`} />
      <span>{t.channels.status[status] ?? t.channels.status.disconnected}</span>
    </span>
  );
}
