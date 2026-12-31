import { CONVERSATION_STATES } from '@path-chat/shared';
import { createMockConversations } from './mockData.js';
import { canTransition, sortConversations } from './model.js';

export const INBOX_PREVIEW_MODES = ['ready', 'loading', 'empty', 'error'];

const DEFAULT_AGENT = { ar: 'سارة الأحمد', en: 'Sara Alahmad' };

const ACTION_TARGET = Object.freeze({
  takeOver: CONVERSATION_STATES.HUMAN,
  returnToBot: CONVERSATION_STATES.BOT,
  close: CONVERSATION_STATES.CLOSED,
});

export function readInboxPreview(hash = window.location.hash) {
  const queryIndex = hash.indexOf('?');

  if (queryIndex === -1) {
    return 'ready';
  }

  const mode = new URLSearchParams(hash.slice(queryIndex + 1)).get('inbox');
  return INBOX_PREVIEW_MODES.includes(mode) ? mode : 'ready';
}

function wait(ms) {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

function cloneLocalized(value) {
  if (value && typeof value === 'object') {
    return { ...value };
  }

  return value;
}

function cloneConversation(conversation) {
  return {
    ...conversation,
    customer: {
      ...conversation.customer,
      name: cloneLocalized(conversation.customer.name),
    },
    handoverReason: cloneLocalized(conversation.handoverReason),
    assignedTo: cloneLocalized(conversation.assignedTo),
    messages: conversation.messages.map((message) => ({
      ...message,
      body: cloneLocalized(message.body),
    })),
  };
}

function cloneConversations(conversations) {
  return conversations.map(cloneConversation);
}

// Mock adapter mirroring the eventual API shape. Preview modes let the UI
// exercise loading, empty, and error/retry states without a backend.
export function createInboxAdapter({ mode = 'ready', now = Date.now() } = {}) {
  let store = createMockConversations(now);
  let sentCounter = 0;

  async function fetchInbox({ retry = false } = {}) {
    if (mode === 'loading') {
      return new Promise(() => {});
    }

    if (mode === 'empty') {
      return [];
    }

    if (mode === 'error' && !retry) {
      await wait(100);
      throw new Error('INBOX_PREVIEW_ERROR');
    }

    if (mode === 'error' && retry) {
      await wait(280);
    }

    return cloneConversations(sortConversations(store));
  }

  function findConversation(id) {
    const conversation = store.find((item) => item.id === id);

    if (!conversation) {
      throw new Error(`Conversation not found: ${id}`);
    }

    return conversation;
  }

  function replaceConversation(next) {
    store = store.map((item) => (item.id === next.id ? next : item));
    return next;
  }

  async function transition(id, action) {
    const current = findConversation(id);
    const targetState = ACTION_TARGET[action];

    if (!targetState || !canTransition(current.state, targetState)) {
      throw new Error(`Invalid transition: ${current.state} -> ${action}`);
    }

    let next = { ...current, state: targetState };

    if (action === 'takeOver') {
      next = { ...next, assignedTo: DEFAULT_AGENT };
    }

    if (action === 'returnToBot') {
      next = { ...next, assignedTo: null, handoverReason: null };
    }

    if (action === 'close') {
      next = { ...next, closedAt: new Date().toISOString() };
    }

    return cloneConversation(replaceConversation(next));
  }

  async function sendMessage(id, text) {
    const current = findConversation(id);
    const trimmed = typeof text === 'string' ? text.trim() : '';

    if (!trimmed) {
      throw new Error('EMPTY_MESSAGE');
    }

    if (current.state !== CONVERSATION_STATES.HUMAN) {
      throw new Error('COMPOSER_LOCKED');
    }

    sentCounter += 1;
    const message = {
      id: `${id}-local-${sentCounter}`,
      sender: 'human',
      body: trimmed,
      at: new Date().toISOString(),
    };

    const next = {
      ...current,
      messages: [...current.messages, message],
    };

    return cloneConversation(replaceConversation(next));
  }

  return {
    mode,
    fetchInbox,
    takeOver: (id) => transition(id, 'takeOver'),
    returnToBot: (id) => transition(id, 'returnToBot'),
    close: (id) => transition(id, 'close'),
    sendMessage,
  };
}
