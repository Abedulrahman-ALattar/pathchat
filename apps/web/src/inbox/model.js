import { CONVERSATION_STATES } from '@path-chat/shared';

export const INBOX_FILTERS = ['all', 'waiting', 'bot', 'agent', 'closed'];

export const FILTER_STATE = Object.freeze({
  all: null,
  waiting: CONVERSATION_STATES.WAITING_HUMAN,
  bot: CONVERSATION_STATES.BOT,
  agent: CONVERSATION_STATES.HUMAN,
  closed: CONVERSATION_STATES.CLOSED,
});

export const STATE_FILTER = Object.freeze({
  [CONVERSATION_STATES.WAITING_HUMAN]: 'waiting',
  [CONVERSATION_STATES.BOT]: 'bot',
  [CONVERSATION_STATES.HUMAN]: 'agent',
  [CONVERSATION_STATES.CLOSED]: 'closed',
});

// The UI exposes take-over/return-to-bot, while the canonical state machine
// keeps the documented waiting_human -> human -> closed values.
export const ALLOWED_TRANSITIONS = Object.freeze({
  [CONVERSATION_STATES.BOT]: [CONVERSATION_STATES.HUMAN, CONVERSATION_STATES.CLOSED],
  [CONVERSATION_STATES.WAITING_HUMAN]: [CONVERSATION_STATES.HUMAN, CONVERSATION_STATES.CLOSED],
  [CONVERSATION_STATES.HUMAN]: [CONVERSATION_STATES.BOT, CONVERSATION_STATES.CLOSED],
  [CONVERSATION_STATES.CLOSED]: [],
});

export const ACTIONS_BY_STATE = Object.freeze({
  [CONVERSATION_STATES.BOT]: ['takeOver', 'close'],
  [CONVERSATION_STATES.WAITING_HUMAN]: ['takeOver', 'close'],
  [CONVERSATION_STATES.HUMAN]: ['returnToBot', 'close'],
  [CONVERSATION_STATES.CLOSED]: [],
});

export function getAvailableActions(state) {
  return ACTIONS_BY_STATE[state] ?? [];
}

export function canTransition(fromState, toState) {
  return (ALLOWED_TRANSITIONS[fromState] ?? []).includes(toState);
}

export function resolveText(value, locale) {
  if (value == null) {
    return '';
  }

  if (typeof value === 'string') {
    return value;
  }

  return value[locale] ?? value.ar ?? value.en ?? '';
}

export function getLastMessage(conversation) {
  return conversation.messages[conversation.messages.length - 1] ?? null;
}

export function getLastActivityAt(conversation) {
  return getLastMessage(conversation)?.at ?? '';
}

export function sortConversations(conversations) {
  return [...conversations].sort((a, b) => {
    const aTime = new Date(getLastActivityAt(a)).getTime();
    const bTime = new Date(getLastActivityAt(b)).getTime();
    return bTime - aTime;
  });
}

export function matchesFilter(conversation, filter) {
  const state = FILTER_STATE[filter];
  return state == null || conversation.state === state;
}

export function matchesSearch(conversation, query, locale) {
  const needle = query.trim().toLocaleLowerCase(locale);

  if (!needle) {
    return true;
  }

  const parts = [
    conversation.customer?.name?.ar,
    conversation.customer?.name?.en,
    conversation.customer?.handle,
    conversation.channel,
    conversation.channel === 'whatsapp' ? 'واتساب whatsapp' : 'تيليجرام telegram',
    conversation.handoverReason?.ar,
    conversation.handoverReason?.en,
    conversation.assignedTo?.ar,
    conversation.assignedTo?.en,
  ];

  for (const message of conversation.messages) {
    if (typeof message.body === 'string') {
      parts.push(message.body);
    } else {
      parts.push(message.body?.ar, message.body?.en);
    }
  }

  const haystack = parts
    .filter(Boolean)
    .join(' ')
    .toLocaleLowerCase(locale);

  return haystack.includes(needle);
}

export function getCounts(conversations) {
  const counts = Object.fromEntries(INBOX_FILTERS.map((filter) => [filter, 0]));
  counts.all = conversations.length;

  for (const conversation of conversations) {
    const filter = STATE_FILTER[conversation.state];
    if (filter) {
      counts[filter] += 1;
    }
  }

  return counts;
}

function getInitialLetter(part) {
  const letters = Array.from(part);

  // Arabic family names often start with the definite article "ال", which
  // should not become the initial (الحربي -> ح).
  if (letters.length > 2 && letters[0] === 'ا' && letters[1] === 'ل') {
    return letters[2];
  }

  return letters[0] ?? '';
}

export function getInitials(name) {
  const parts = name.trim().split(/\s+/).filter(Boolean);

  if (parts.length === 0) {
    return '?';
  }

  const first = getInitialLetter(parts[0]);
  if (parts.length === 1) {
    return first;
  }

  const last = getInitialLetter(parts[parts.length - 1]);
  const isArabic = /[\u0600-\u06FF]/.test(first + last);
  return isArabic ? `${first} ${last}` : `${first}${last}`;
}

const formatterCache = new Map();

function getFormatter(locale, options) {
  const key = `${locale}:${JSON.stringify(options)}`;
  let formatter = formatterCache.get(key);

  if (!formatter) {
    formatter = new Intl.DateTimeFormat(locale, {
      calendar: 'gregory',
      ...options,
    });
    formatterCache.set(key, formatter);
  }

  return formatter;
}

export function formatClock(iso, locale) {
  if (!iso) {
    return '';
  }

  return getFormatter(locale, {
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).format(new Date(iso));
}

export function formatListStamp(iso, locale, now = new Date()) {
  if (!iso) {
    return '';
  }

  const date = new Date(iso);
  const isToday =
    date.getFullYear() === now.getFullYear() &&
    date.getMonth() === now.getMonth() &&
    date.getDate() === now.getDate();

  if (isToday) {
    return formatClock(iso, locale);
  }

  return getFormatter(locale, { day: 'numeric', month: 'short' }).format(date);
}
