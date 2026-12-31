export const CHANNEL_TYPES = ['whatsapp', 'telegram'];

export const CHANNEL_STATUSES = ['connected', 'disconnected', 'error'];

export const CHANNELS_PREVIEW_MODES = ['ready', 'loading', 'empty', 'error', 'failed-connect'];

const CHANNEL_ORDER = Object.freeze({
  whatsapp: 0,
  telegram: 1,
});

export function normalizeChannelType(type) {
  return CHANNEL_TYPES.includes(type) ? type : null;
}

export function canTestConnection(status) {
  return status === 'connected' || status === 'error';
}

export function canDisconnect(status) {
  return status === 'connected' || status === 'error';
}

export function sortChannels(channels) {
  return [...channels].sort(
    (a, b) => (CHANNEL_ORDER[a.type] ?? 99) - (CHANNEL_ORDER[b.type] ?? 99),
  );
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

export function readChannelsPreview(hash = window.location.hash) {
  const queryIndex = hash.indexOf('?');

  if (queryIndex === -1) {
    return 'ready';
  }

  const mode = new URLSearchParams(hash.slice(queryIndex + 1)).get('channels');
  return CHANNELS_PREVIEW_MODES.includes(mode) ? mode : 'ready';
}

const formatterCache = new Map();

function getFormatter(locale) {
  let formatter = formatterCache.get(locale);

  if (!formatter) {
    formatter = new Intl.DateTimeFormat(locale, {
      calendar: 'gregory',
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
    });
    formatterCache.set(locale, formatter);
  }

  return formatter;
}

export function formatChannelTime(iso, locale) {
  if (!iso) {
    return '';
  }

  return getFormatter(locale).format(new Date(iso));
}
