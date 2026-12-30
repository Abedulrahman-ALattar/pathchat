export const CONVERSATION_STATES = Object.freeze({
  BOT: 'bot',
  WAITING_HUMAN: 'waiting_human',
  HUMAN: 'human',
  CLOSED: 'closed',
});

export const CONVERSATION_STATE_VALUES = Object.freeze(
  Object.values(CONVERSATION_STATES),
);
