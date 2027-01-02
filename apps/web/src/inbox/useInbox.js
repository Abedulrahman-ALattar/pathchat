import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLocale } from '../context/LocaleContext.jsx';
import { createInboxAdapter, readInboxPreview } from './inboxAdapter.js';
import {
  getCounts,
  matchesFilter,
  matchesSearch,
  sortConversations,
} from './model.js';

export function useInbox() {
  const { locale } = useLocale();
  const [adapter] = useState(() => createInboxAdapter({ mode: readInboxPreview() }));
  const [status, setStatus] = useState('loading');
  const [conversations, setConversations] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [mobilePane, setMobilePane] = useState('list');
  const mountedRef = useRef(true);

  const load = useCallback(
    async ({ retry = false } = {}) => {
      setStatus('loading');

      try {
        const data = await adapter.fetchInbox({ retry });

        if (!mountedRef.current) {
          return;
        }

        const sorted = sortConversations(data);
        setConversations(sorted);
        setSelectedId((current) =>
          current && sorted.some((conversation) => conversation.id === current)
            ? current
            : sorted[0]?.id ?? null,
        );
        setStatus('ready');
      } catch {
        if (mountedRef.current) {
          setStatus('error');
        }
      }
    },
    [adapter],
  );

  useEffect(() => {
    mountedRef.current = true;
    load();

    return () => {
      mountedRef.current = false;
    };
  }, [load]);

  const retry = useCallback(() => {
    load({ retry: true });
  }, [load]);

  const openConversation = useCallback((id) => {
    setSelectedId(id);
    setMobilePane('chat');
  }, []);

  const showList = useCallback(() => {
    setMobilePane('list');
  }, []);

  const clearFilters = useCallback(() => {
    setFilter('all');
    setSearch('');
  }, []);

  const replaceConversation = useCallback((updated) => {
    setConversations((current) =>
      sortConversations(
        current.map((conversation) =>
          conversation.id === updated.id ? updated : conversation,
        ),
      ),
    );
  }, []);

  const transition = useCallback(
    async (id, action) => {
      try {
        let updated;

        if (action === 'takeOver') {
          updated = await adapter.takeOver(id);
        } else if (action === 'returnToBot') {
          updated = await adapter.returnToBot(id);
        } else {
          updated = await adapter.close(id);
        }

        if (mountedRef.current) {
          replaceConversation(updated);
          setSelectedId(updated.id);
        }

        return updated;
      } catch {
        return null;
      }
    },
    [adapter, replaceConversation],
  );

  const sendMessage = useCallback(
    async (id, text) => {
      try {
        const updated = await adapter.sendMessage(id, text);

        if (mountedRef.current) {
          replaceConversation(updated);
        }

        return updated;
      } catch {
        return null;
      }
    },
    [adapter, replaceConversation],
  );

  // Contact edits resolve to null on failure so the panel can show an error.
  const updateContact = useCallback(
    async (method, id, value) => {
      try {
        const updated = await adapter[method](id, value);

        if (mountedRef.current) {
          replaceConversation(updated);
        }

        return updated;
      } catch {
        return null;
      }
    },
    [adapter, replaceConversation],
  );

  const filteredConversations = useMemo(
    () =>
      conversations.filter(
        (conversation) =>
          matchesFilter(conversation, filter) &&
          matchesSearch(conversation, search, locale),
      ),
    [conversations, filter, search, locale],
  );

  const counts = useMemo(() => getCounts(conversations), [conversations]);

  const selectedConversation = useMemo(
    () => conversations.find((conversation) => conversation.id === selectedId) ?? null,
    [conversations, selectedId],
  );

  return {
    status,
    conversations,
    filteredConversations,
    counts,
    filter,
    setFilter,
    search,
    setSearch,
    clearFilters,
    retry,
    selectedConversation,
    openConversation,
    mobilePane,
    showList,
    transition,
    sendMessage,
    addTag: (id, label) => updateContact('addTag', id, label),
    removeTag: (id, tagId) => updateContact('removeTag', id, tagId),
    addNote: (id, body) => updateContact('addNote', id, body),
  };
}
