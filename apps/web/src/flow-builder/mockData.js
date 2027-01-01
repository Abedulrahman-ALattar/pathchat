// Mock draft used until the flows API exists. Copy follows the active locale
// when the flow is first loaded; edited content is kept as authored.

const MOCK_COPY = Object.freeze({
  ar: {
    name: 'مسار الترحيب والتحويل',
    keyword: 'ابدأ',
    welcome: 'أهلًا بك في متجر نخلة! كيف يمكننا مساعدتك اليوم؟',
    welcomeButtons: ['تتبّع طلبي', 'التعرّف على المنتجات'],
    question: 'هل تود التحدث إلى أحد موظفي خدمة العملاء؟',
    handoverNote: 'طلب العميل التحدث إلى موظف بعد قائمة الترحيب.',
    catalog:
      'يمكنك تصفّح منتجاتنا عبر nakhlah.example/catalog، ونحن هنا إن احتجت أي مساعدة.',
  },
  en: {
    name: 'Welcome & Handover Flow',
    keyword: 'start',
    welcome: 'Welcome to Nakhlah Store! How can we help you today?',
    welcomeButtons: ['Track my order', 'Browse products'],
    question: 'Would you like to talk to a customer support agent?',
    handoverNote: 'Customer asked for a human agent after the welcome menu.',
    catalog:
      'You can browse our products at nakhlah.example/catalog. We are here if you need anything else.',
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
          position: { x: 0, y: 150 },
          data: { keyword: copy.keyword },
        },
        {
          id: 'message-1',
          type: 'message',
          position: { x: 284, y: 150 },
          data: { text: copy.welcome, buttons: [...copy.welcomeButtons] },
        },
        {
          id: 'condition-1',
          type: 'condition',
          position: { x: 568, y: 150 },
          data: { question: copy.question },
        },
        {
          id: 'handover-1',
          type: 'handover',
          position: { x: 860, y: 20 },
          data: { note: copy.handoverNote },
        },
        {
          id: 'message-2',
          type: 'message',
          position: { x: 860, y: 280 },
          data: { text: copy.catalog, buttons: [] },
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
          id: 'e-message-1-button-0-condition-1',
          source: 'message-1',
          sourceHandle: 'button-0',
          target: 'condition-1',
          targetHandle: 'in',
        },
        {
          id: 'e-message-1-button-1-message-2',
          source: 'message-1',
          sourceHandle: 'button-1',
          target: 'message-2',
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
          id: 'e-condition-1-no-message-2',
          source: 'condition-1',
          sourceHandle: 'no',
          target: 'message-2',
          targetHandle: 'in',
        },
      ],
    },
  };
}
