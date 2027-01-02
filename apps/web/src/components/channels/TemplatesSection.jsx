import { useEffect, useRef, useState } from 'react';
import { formatChannelTime } from '../../channels/model.js';
import { useLocale } from '../../context/LocaleContext.jsx';
import { RetryIcon } from '../icons.jsx';

const STATUS_STYLES = {
  approved: 'border-online/30 bg-online/10 text-online',
  pending: 'border-gold/40 bg-gold/10 text-gold',
  rejected: 'border-error/35 bg-error/10 text-error',
};

const COLUMNS = 'lg:grid lg:grid-cols-[minmax(0,2fr)_1fr_1fr_1fr_1fr] lg:items-center lg:gap-3';

// One labelled value: the label shows on small screens, the header row replaces it on large ones.
function Cell({ label, children }) {
  return (
    <div className="flex items-center justify-between gap-3 lg:block">
      <dt className="text-xs text-muted lg:sr-only">{label}</dt>
      <dd className="min-w-0 text-[13px] leading-5 text-ink">{children}</dd>
    </div>
  );
}

export default function TemplatesSection({ fetchTemplates, syncTemplates }) {
  const { t, locale } = useLocale();
  const copy = t.channels.templates;
  const [templates, setTemplates] = useState(null);
  const [syncing, setSyncing] = useState(false);
  const [message, setMessage] = useState(null);
  const syncingRef = useRef(false);

  useEffect(() => {
    let active = true;

    fetchTemplates()
      .then((data) => active && setTemplates(data))
      .catch(() => {
        if (active) {
          setTemplates([]);
          setMessage('loadFailed');
        }
      });

    return () => {
      active = false;
    };
  }, [fetchTemplates]);

  async function handleSync() {
    if (syncingRef.current) {
      return;
    }

    syncingRef.current = true;
    setSyncing(true);
    setMessage(null);

    try {
      setTemplates(await syncTemplates());
      setMessage('synced');
    } catch {
      setMessage('syncFailed');
    } finally {
      syncingRef.current = false;
      setSyncing(false);
    }
  }

  const failed = message === 'loadFailed' || message === 'syncFailed';

  return (
    <section aria-labelledby="templates-title" className="mt-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="min-w-0">
          <h2 id="templates-title" className="text-base font-semibold text-ink">
            {copy.title}
          </h2>
          <p className="mt-0.5 text-[13px] leading-5 text-muted">{copy.subtitle}</p>
        </div>
        <button
          type="button"
          onClick={handleSync}
          disabled={syncing || templates === null}
          className="inline-flex h-9 shrink-0 items-center gap-2 rounded-base border border-line bg-surface px-3 text-[13px] font-medium text-ink transition-colors hover:border-gold hover:text-gold disabled:cursor-not-allowed disabled:opacity-60"
        >
          <RetryIcon
            className={`size-4 ${syncing ? 'animate-spin motion-reduce:animate-none' : ''}`}
          />
          <span>{syncing ? copy.syncing : copy.sync}</span>
        </button>
      </div>

      <p
        role="status"
        className={message ? `mt-2 text-xs leading-5 ${failed ? 'text-error' : 'text-online'}` : 'sr-only'}
      >
        {message ? copy[message] : ''}
      </p>

      <div className="mt-3 overflow-hidden rounded-base border border-line bg-surface">
        {templates === null ? (
          <p aria-busy="true" className="px-4 py-6 text-center text-[13px] text-muted">
            {copy.loading}
          </p>
        ) : templates.length === 0 ? (
          <p className="px-4 py-6 text-center text-[13px] text-muted">{copy.empty}</p>
        ) : (
          <>
            <div
              aria-hidden="true"
              className={`hidden border-b border-line bg-elevated px-4 py-2 text-xs font-medium text-muted ${COLUMNS}`}
            >
              <span>{copy.columns.name}</span>
              <span>{copy.columns.status}</span>
              <span>{copy.columns.language}</span>
              <span>{copy.columns.variables}</span>
              <span>{copy.columns.lastSynced}</span>
            </div>
            <ul className="divide-y divide-line">
              {templates.map((template) => (
                <li key={template.id}>
                  <dl className={`space-y-1.5 px-4 py-3 lg:space-y-0 ${COLUMNS}`}>
                    <Cell label={copy.columns.name}>
                      <bdi dir="ltr" className="break-all font-medium">
                        {template.id}
                      </bdi>
                    </Cell>
                    <Cell label={copy.columns.status}>
                      <span
                        className={`inline-flex rounded-full border px-2 py-0.5 text-[11px] font-medium leading-4 ${STATUS_STYLES[template.status]}`}
                      >
                        {copy.status[template.status]}
                      </span>
                    </Cell>
                    <Cell label={copy.columns.language}>{copy.languages[template.language]}</Cell>
                    <Cell label={copy.columns.variables}>
                      {template.variables === 0 ? (
                        <span className="text-muted">{copy.noVariables}</span>
                      ) : (
                        <bdi dir="ltr">
                          {Array.from(
                            { length: template.variables },
                            (_, index) => `{{${index + 1}}}`,
                          ).join(' ')}
                        </bdi>
                      )}
                    </Cell>
                    <Cell label={copy.columns.lastSynced}>
                      <time dateTime={template.lastSyncedAt}>
                        {formatChannelTime(template.lastSyncedAt, locale)}
                      </time>
                    </Cell>
                  </dl>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </section>
  );
}
