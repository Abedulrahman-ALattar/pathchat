// Shape checks only; the provider decides whether a credential really works.
// Each returns a key of t.channels.connect.validation, or null.

// BotFather tokens are the bot's numeric id, a colon, then a 35 character secret.
// The length is left a little loose in case Telegram changes it.
const BOT_TOKEN_PATTERN = /^\d{6,}:[A-Za-z0-9_-]{30,}$/;

// Meta ids are long plain numbers; access tokens never contain spaces.
const META_ID_PATTERN = /^\d{5,20}$/;
const ACCESS_TOKEN_PATTERN = /^\S{20,}$/;

const CHECKS = {
  wabaId: (value) => (META_ID_PATTERN.test(value) ? null : 'metaIdFormat'),
  phoneNumberId: (value) => (META_ID_PATTERN.test(value) ? null : 'metaIdFormat'),
  accessToken: (value) => (ACCESS_TOKEN_PATTERN.test(value) ? null : 'accessTokenFormat'),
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
