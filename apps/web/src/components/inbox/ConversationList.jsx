import { INBOX_FILTERS } from '../../inbox/model.js';
import { useLocale } from '../../context/LocaleContext.jsx';
import { SearchIcon, XIcon } from '../icons.jsx';
import ConversationRow from './ConversationRow.jsx';
import { InboxEmptyState } from './InboxStates.jsx';

export default function ConversationList({
  conversations,
  counts,
  filter,
  onFilterChange,
  search,
  onSearchChange,
  onClearSearch,
  selectedId,
  onSelectConversation,
  hasConversations,
  onClearFilters,
  onConnectChannel,
}) {
  const { t } = useLocale();

  return (
    <>
      <div className="shrink-0 border-b border-line px-3 pb-3 pt-3">
        <div
          role="group"
          aria-label={t.inbox.filtersLabel}
          className="flex items-center justify-between rounded-base border border-line bg-elevated p-1"
        >
          {INBOX_FILTERS.map((key) => {
            const active = filter === key;
            const count = counts[key] ?? 0;
            const waitingAlert = key === 'waiting' && count > 0;

            return (
              <button
                key={key}
                type="button"
                onClick={() => onFilterChange(key)}
                aria-pressed={active}
                className={`inline-flex h-8 items-center justify-center gap-1 whitespace-nowrap rounded-md px-2 text-xs font-medium transition-colors ${
                  active
                    ? 'bg-gold/15 text-gold'
                    : 'text-muted hover:bg-canvas/60 hover:text-ink'
                }`}
              >
                <span>{t.inbox.tabs[key]}</span>{' '}
                <span
                  className={`text-[11px] font-medium tabular-nums ${
                    active ? 'text-gold' : waitingAlert ? 'text-waiting' : 'text-muted'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        <div className="relative mt-2">
          <SearchIcon className="pointer-events-none absolute start-2.5 top-1/2 size-4 -translate-y-1/2 text-muted" />
          <input
            type="search"
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            aria-label={t.inbox.search.label}
            placeholder={t.inbox.search.placeholder}
            autoComplete="off"
            spellCheck={false}
            className="h-9 w-full rounded-base border border-line-input bg-canvas pe-8 ps-8 text-[13px] text-ink placeholder:text-muted transition-colors focus:border-gold"
          />
          {search ? (
            <button
              type="button"
              onClick={onClearSearch}
              aria-label={t.inbox.actions.clearSearch}
              className="absolute end-1 top-1/2 inline-flex size-7 -translate-y-1/2 items-center justify-center rounded-md text-muted transition-colors hover:text-ink"
            >
              <XIcon className="size-3.5" />
            </button>
          ) : null}
        </div>
      </div>

      {!hasConversations ? (
        <InboxEmptyState variant="inbox" onAction={onConnectChannel} />
      ) : conversations.length === 0 ? (
        <InboxEmptyState variant="noMatches" onAction={onClearFilters} />
      ) : (
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
          <ul className="list-none">
            {conversations.map((conversation) => (
              <ConversationRow
                key={conversation.id}
                conversation={conversation}
                selected={conversation.id === selectedId}
                onSelect={onSelectConversation}
              />
            ))}
          </ul>
        </div>
      )}
    </>
  );
}
