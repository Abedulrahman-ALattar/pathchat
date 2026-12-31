const MINUTE = 60 * 1000;
const DAY = 24 * 60 * MINUTE;

// Channel metadata only. Credentials never live in mock data or persisted state.
const CHANNEL_TEMPLATES = Object.freeze({
  whatsapp: {
    description: {
      ar: 'استقبل محادثات العملاء وردّ عليها عبر واتساب للأعمال.',
      en: 'Receive and reply to customer conversations on WhatsApp Business.',
    },
    account: {
      ar: 'خط الدعم · +966 55 214 8093',
      en: 'Support line · +966 55 214 8093',
    },
  },
  telegram: {
    description: {
      ar: 'اربط بوت تيليجرام لاستقبال المحادثات والرد عليها.',
      en: 'Connect a Telegram bot to receive and reply to conversations.',
    },
    account: {
      ar: 'بوت الدعم · @nakhlah_support_bot',
      en: 'Support bot · @nakhlah_support_bot',
    },
  },
});

function cloneLocalized(value) {
  if (value && typeof value === 'object') {
    return { ...value };
  }

  return value;
}

function cloneTemplate(type) {
  const template = CHANNEL_TEMPLATES[type];

  if (!template) {
    return null;
  }

  return {
    description: cloneLocalized(template.description),
    account: cloneLocalized(template.account),
  };
}

export function getChannelTemplate(type) {
  return cloneTemplate(type);
}

export function createMockChannels(now = Date.now()) {
  const whatsapp = CHANNEL_TEMPLATES.whatsapp;
  const telegram = CHANNEL_TEMPLATES.telegram;

  return [
    {
      id: 'whatsapp',
      type: 'whatsapp',
      status: 'connected',
      description: cloneLocalized(whatsapp.description),
      account: cloneLocalized(whatsapp.account),
      connectedAt: new Date(now - 6 * DAY).toISOString(),
      lastCheckedAt: new Date(now - 12 * MINUTE).toISOString(),
      errorReason: null,
    },
    {
      id: 'telegram',
      type: 'telegram',
      status: 'disconnected',
      description: cloneLocalized(telegram.description),
      account: null,
      connectedAt: null,
      lastCheckedAt: null,
      errorReason: null,
    },
  ];
}
