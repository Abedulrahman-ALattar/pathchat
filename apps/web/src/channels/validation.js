// Shape checks only; the provider decides whether a credential really works.
// Each returns a key of t.channels.connect.validation, or null.

// BotFather tokens are the bot's numeric id, a colon, then a 35 character secret.
// The length is left a little loose in case Telegram changes it.
const BOT_TOKEN_PATTERN = /^\d{6,}:[A-Za-z0-9_-]{30,}$/;

const CHECKS = {
  botToken: (value) => (BOT_TOKEN_PATTERN.test(value) ? null : 'botTokenFormat'),
};

export function checkCredential(name, value) {
  // Pasted values often carry stray spaces or a newline.
  const trimmed = value.trim();

  if (!trimmed) {
    return 'required';
  }

  return CHECKS[name]?.(trimmed) ?? null;
}
