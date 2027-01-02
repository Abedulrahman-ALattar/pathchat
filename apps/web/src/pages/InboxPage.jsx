import { useEffect, useId, useRef, useState } from 'react';
import { useInbox } from '../inbox/useInbox.js';
import { useLocale } from '../context/LocaleContext.jsx';
import ChatPanel from '../components/inbox/ChatPanel.jsx';
import ContactPanel from '../components/inbox/ContactPanel.jsx';
import ConversationList from '../components/inbox/ConversationList.jsx';
import { InboxErrorState, InboxSkeleton } from '../components/inbox/InboxStates.jsx';

// Higher than the xl breakpoint on purpose: from 1280px an opened panel is its
// own column, but below 1440px it would crowd the chat if shown by default.
const WIDE_QUERY = '(min-width: 1440px)';

// Open by default on wide screens only. Crossing the breakpoint resets it so the
// panel never suddenly covers the chat after a window resize.
function useContactPanel() {
  const [open, setOpen] = useState(() => window.matchMedia(WIDE_QUERY).matches);
  const [userOpened, setUserOpened] = useState(false);
  const toggleRef = useRef(null);

  useEffect(() => {
    const query = window.matchMedia(WIDE_QUERY);
    const handleChange = (event) => {
      setOpen(event.matches);
      setUserOpened(false);
    };

    query.addEventListener('change', handleChange);
    return () => query.removeEventListener('change', handleChange);
  }, []);

  function close() {
    setOpen(false);
    toggleRef.current?.focus();
  }

  function toggle() {
    if (open) {
      close();
    } else {
      setUserOpened(true);
      setOpen(true);
    }
  }

  return { open, userOpened, toggleRef, toggle, close };
}

export default function InboxPage({ onNavigate }) {
  const { t } = useLocale();
  const inbox = useInbox();
  const contact = useContactPanel();
  const contactPanelId = useId();

  if (inbox.status === 'loading') {
    return <InboxSkeleton />;
  }

  if (inbox.status === 'error') {
    return <InboxErrorState onRetry={inbox.retry} />;
  }

  const listHidden = inbox.mobilePane === 'chat';
  const chatHidden = inbox.mobilePane !== 'chat';

  return (
    <div className="relative flex min-h-0 flex-1 overflow-hidden">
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
          contactPanelId={contactPanelId}
          contactOpen={contact.open}
          contactToggleRef={contact.toggleRef}
          onToggleContact={contact.toggle}
        />
      </section>

      {contact.open && inbox.selectedConversation ? (
        // Below xl it floats over the chat so the transcript keeps its width.
        <aside
          id={contactPanelId}
          aria-label={t.inbox.contact.title}
          onKeyDown={(event) => {
            if (event.key === 'Escape') {
              contact.close();
            }
          }}
          className={`${
            chatHidden ? 'hidden' : 'flex'
          } absolute inset-y-0 end-0 z-10 w-full flex-col border-s border-line bg-surface shadow-2xl sm:w-80 lg:flex xl:static xl:w-72 xl:shrink-0 xl:shadow-none`}
        >
          {/* Keyed so unsaved drafts never carry over to another contact. */}
          <ContactPanel
            key={inbox.selectedConversation.id}
            conversation={inbox.selectedConversation}
            autoFocus={contact.userOpened}
            onClose={contact.close}
            onAddTag={inbox.addTag}
            onRemoveTag={inbox.removeTag}
            onAddNote={inbox.addNote}
          />
        </aside>
      ) : null}
    </div>
  );
}
