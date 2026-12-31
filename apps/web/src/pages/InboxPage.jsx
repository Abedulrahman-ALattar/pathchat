import { useInbox } from '../inbox/useInbox.js';
import { useLocale } from '../context/LocaleContext.jsx';
import ChatPanel from '../components/inbox/ChatPanel.jsx';
import ConversationList from '../components/inbox/ConversationList.jsx';
import { InboxErrorState, InboxSkeleton } from '../components/inbox/InboxStates.jsx';

export default function InboxPage({ onNavigate }) {
  const { t } = useLocale();
  const inbox = useInbox();

  if (inbox.status === 'loading') {
    return <InboxSkeleton />;
  }

  if (inbox.status === 'error') {
    return <InboxErrorState onRetry={inbox.retry} />;
  }

  const listHidden = inbox.mobilePane === 'chat';
  const chatHidden = inbox.mobilePane !== 'chat';

  return (
    <div className="flex min-h-0 flex-1 overflow-hidden">
      <section
        aria-label={t.inbox.listLabel}
        className={`${
          listHidden ? 'hidden' : 'flex'
        } min-h-0 w-full flex-col border-e border-line bg-surface lg:flex lg:w-[356px] lg:shrink-0 xl:w-[372px]`}
      >
        <ConversationList
          conversations={inbox.filteredConversations}
          counts={inbox.counts}
          filter={inbox.filter}
          onFilterChange={inbox.setFilter}
          search={inbox.search}
          onSearchChange={inbox.setSearch}
          onClearSearch={() => inbox.setSearch('')}
          selectedId={inbox.selectedConversation?.id ?? null}
          onSelectConversation={inbox.openConversation}
          hasConversations={inbox.conversations.length > 0}
          onClearFilters={inbox.clearFilters}
          onConnectChannel={() => onNavigate?.('channels')}
        />
      </section>

      <section
        aria-label={t.inbox.chatLabel}
        className={`${
          chatHidden ? 'hidden' : 'flex'
        } min-h-0 min-w-0 flex-1 flex-col bg-canvas lg:flex`}
      >
        <ChatPanel
          conversation={inbox.selectedConversation}
          onTransition={inbox.transition}
          onSend={inbox.sendMessage}
          onBack={inbox.showList}
        />
      </section>
    </div>
  );
}
