import { createMockChannels, getChannelTemplate } from './mockData.js';
import {
  canDisconnect,
  canTestConnection,
  CHANNELS_PREVIEW_MODES,
  normalizeChannelType,
  readChannelsPreview,
  sortChannels,
} from './model.js';
import { applyMockSync, createMockTemplates } from './templates.js';

export { CHANNELS_PREVIEW_MODES, readChannelsPreview };

const DELAYS = Object.freeze({
  fetchError: 100,
  fetchRetry: 280,
  connect: 650,
  test: 650,
  disconnect: 380,
  templates: 300,
  sync: 900,
});

const FAILED_CONNECT_REASON = Object.freeze({
  whatsapp: 'credentialsRejected',
  telegram: 'tokenRejected',
});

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

function cloneChannel(channel) {
  return {
    ...channel,
    description: cloneLocalized(channel.description),
    account: cloneLocalized(channel.account),
  };
}

function cloneChannels(channels) {
  return channels.map(cloneChannel);
}

function hasRequiredCredentials(type, credentials) {
  const values = credentials && typeof credentials === 'object' ? credentials : {};

  if (type === 'telegram') {
    return String(values.botToken ?? '').trim().length > 0;
  }

  return ['wabaId', 'phoneNumberId', 'accessToken', 'verifyToken'].every(
    (name) => String(values[name] ?? '').trim().length > 0,
  );
}

// Mock adapter mirroring the eventual API shape. Credentials are validated and
// discarded after each call; only non-secret channel metadata is kept in memory.
export function createChannelsAdapter({ mode = 'ready', now = Date.now() } = {}) {
  let store = mode === 'empty' ? [] : createMockChannels(now);

  let templates = createMockTemplates(now);

  async function fetchTemplates() {
    await wait(DELAYS.templates);
    return templates.map((template) => ({ ...template }));
  }

  async function syncTemplates() {
    await wait(DELAYS.sync);
    templates = applyMockSync(templates);
    return templates.map((template) => ({ ...template }));
  }

  async function fetchChannels({ retry = false } = {}) {
    if (mode === 'loading') {
      return new Promise(() => {});
    }

    if (mode === 'error' && !retry) {
      await wait(DELAYS.fetchError);
      throw new Error('CHANNELS_PREVIEW_ERROR');
    }

    if (mode === 'error' && retry) {
      await wait(DELAYS.fetchRetry);
    }

    return cloneChannels(sortChannels(store));
  }

  function findChannel(id) {
    const channel = store.find((item) => item.id === id);

    if (!channel) {
      throw new Error(`Channel not found: ${id}`);
    }

    return channel;
  }

  function replaceChannel(next) {
    const exists = store.some((item) => item.id === next.id);
    store = exists
      ? store.map((item) => (item.id === next.id ? next : item))
      : [...store, next];
    return next;
  }

  function markChannelError(type, reason) {
    const template = getChannelTemplate(type);
    const existing = store.find((item) => item.type === type);
    const failed = {
      id: existing?.id ?? type,
      type,
      status: 'error',
      description: template?.description ?? { ar: '', en: '' },
      account: null,
      connectedAt: null,
      lastCheckedAt: null,
      errorReason: reason,
    };

    replaceChannel(failed);
    return cloneChannel(failed);
  }

  async function connect(type, credentials) {
    const channelType = normalizeChannelType(type);

    if (!channelType) {
      throw new Error('INVALID_CHANNEL_TYPE');
    }

    if (!hasRequiredCredentials(channelType, credentials)) {
      const error = new Error('CHANNEL_CREDENTIALS_REQUIRED');
      error.code = 'validation';
      throw error;
    }

    await wait(DELAYS.connect);

    if (mode === 'failed-connect') {
      const reason = FAILED_CONNECT_REASON[channelType] ?? 'connectionFailed';
      const channel = markChannelError(channelType, reason);
      const error = new Error('CHANNEL_CONNECT_FAILED');
      error.reason = reason;
      error.channel = channel;
      throw error;
    }

    const template = getChannelTemplate(channelType);
    const existing = store.find((item) => item.type === channelType);
    const next = {
      id: existing?.id ?? channelType,
      type: channelType,
      status: 'connected',
      description: template?.description ?? { ar: '', en: '' },
      account: template?.account ?? null,
      connectedAt: new Date().toISOString(),
      lastCheckedAt: null,
      errorReason: null,
    };

    return cloneChannel(replaceChannel(next));
  }

  async function testConnection(id) {
    const current = findChannel(id);

    if (!canTestConnection(current.status)) {
      throw new Error('TEST_NOT_ALLOWED');
    }

    await wait(DELAYS.test);

    const next = {
      ...current,
      lastCheckedAt: new Date().toISOString(),
    };
    replaceChannel(next);
    const channel = cloneChannel(next);

    if (current.status === 'error') {
      return {
        ok: false,
        reason: current.errorReason ?? 'connectionFailed',
        channel,
      };
    }

    return { ok: true, reason: null, channel };
  }

  async function disconnect(id) {
    const current = findChannel(id);

    if (!canDisconnect(current.status)) {
      throw new Error('DISCONNECT_NOT_ALLOWED');
    }

    await wait(DELAYS.disconnect);

    const template = getChannelTemplate(current.type);
    const next = {
      ...current,
      status: 'disconnected',
      description: template?.description ?? current.description,
      account: null,
      connectedAt: null,
      lastCheckedAt: null,
      errorReason: null,
    };

    return cloneChannel(replaceChannel(next));
  }

  return {
    mode,
    fetchChannels,
    connect,
    testConnection,
    disconnect,
    fetchTemplates,
    syncTemplates,
  };
}
