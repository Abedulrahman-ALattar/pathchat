// Mock draft used until the flows API exists. Copy follows the active locale
// when the flow is first loaded; edited content is kept as authored.

const MOCK_COPY = Object.freeze({
  ar: {
    name: 'مسار الترحيب والتحويل',
    keyword: 'ابدأ',
    welcome: 'أهلًا بك في متجر نخلة! كيف يمكننا مساعدتك اليوم؟',
    welcomeButtons: ['التعرّف على المنتجات', 'التحدث إلى موظف', 'تتبّع طلبي'],
    orderNumber: 'أرسل لنا رقم طلبك لنتابع حالته.',
    handoverNote: 'طلب العميل التحدث إلى موظف خلال ساعات العمل.',
    catalog:
      'يمكنك تصفّح منتجاتنا عبر nakhlah.example/catalog، ونحن هنا إن احتجت أي مساعدة.',
    closed: 'فريقنا خارج ساعات العمل الآن. راسلنا مجددًا خلال ساعات العمل.',
  },
  en: {
    name: 'Welcome & Handover Flow',
    keyword: 'start',
    welcome: 'Welcome to Nakhlah Store! How can we help you today?',
    welcomeButtons: ['Browse products', 'Talk to our team', 'Track my order'],
    orderNumber: 'Please send us your order number so we can check its status.',
    handoverNote: 'Customer asked for a person during business hours.',
    catalog:
      'You can browse our products at nakhlah.example/catalog. We are here if you need anything else.',
    closed: 'Our team is away right now. Please message us again during business hours.',
  },
});

export function createMockFlow(locale = 'en', now = Date.now()) {
  const copy = MOCK_COPY[locale] ?? MOCK_COPY.en;

  return {
    id: 'flow-welcome-handover',
    name: copy.name,
    published: false,
    updatedAt: new Date(now).toISOString(),
    publishedAt: null,
    graph: {
      nodes: [
        {
          id: 'trigger-1',
          type: 'trigger',
          position: { x: 0, y: 160 },
          data: { keyword: copy.keyword },
        },
        {
          id: 'message-1',
          type: 'message',
          position: { x: 284, y: 160 },
          data: { text: copy.welcome, buttons: [...copy.welcomeButtons] },
        },
        {
          id: 'message-2',
          type: 'message',
          position: { x: 568, y: 20 },
          data: { text: copy.catalog, buttons: [] },
        },
        {
          id: 'condition-1',
          type: 'condition',
          position: { x: 568, y: 260 },
          data: { check: 'businessHours' },
        },
        {
          id: 'handover-1',
          type: 'handover',
          position: { x: 860, y: 180 },
          data: { note: copy.handoverNote },
        },
        {
          id: 'message-3',
          type: 'message',
          position: { x: 860, y: 360 },
          data: { text: copy.closed, buttons: [] },
        },
        {
          id: 'message-4',
          type: 'message',
          position: { x: 568, y: 420 },
          data: { text: copy.orderNumber, buttons: [] },
        },
      ],
      edges: [
        {
          id: 'e-trigger-1-out-message-1',
          source: 'trigger-1',
          sourceHandle: 'out',
          target: 'message-1',
          targetHandle: 'in',
        },
        {
          id: 'e-message-1-button-0-message-2',
          source: 'message-1',
          sourceHandle: 'button-0',
          target: 'message-2',
          targetHandle: 'in',
        },
        {
          id: 'e-message-1-button-1-condition-1',
          source: 'message-1',
          sourceHandle: 'button-1',
          target: 'condition-1',
          targetHandle: 'in',
        },
        {
          id: 'e-message-1-button-2-message-4',
          source: 'message-1',
          sourceHandle: 'button-2',
          target: 'message-4',
          targetHandle: 'in',
        },
        {
          id: 'e-condition-1-yes-handover-1',
          source: 'condition-1',
          sourceHandle: 'yes',
          target: 'handover-1',
          targetHandle: 'in',
        },
        {
          id: 'e-condition-1-no-message-3',
          source: 'condition-1',
          sourceHandle: 'no',
          target: 'message-3',
          targetHandle: 'in',
        },
      ],
    },
  };
}
