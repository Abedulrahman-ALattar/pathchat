const MINUTE = 60 * 1000;

const TEMPLATES = Object.freeze([
  { id: 'order_confirmation', language: 'ar', status: 'approved', variables: 2 },
  { id: 'order_shipped', language: 'en_US', status: 'approved', variables: 3 },
  { id: 'appointment_reminder', language: 'ar', status: 'pending', variables: 2 },
  { id: 'seasonal_offer', language: 'ar', status: 'rejected', variables: 1 },
  { id: 'welcome_message', language: 'en_US', status: 'approved', variables: 0 },
]);

// Message template names are the ids Meta knows them by, so they stay untranslated.
export function createMockTemplates(now = Date.now()) {
  const lastSyncedAt = new Date(now - 180 * MINUTE).toISOString();
  return TEMPLATES.map((template) => ({ ...template, lastSyncedAt }));
}

// A sync refreshes the timestamp; Meta has approved anything pending by then.
export function applyMockSync(templates, now = Date.now()) {
  const lastSyncedAt = new Date(now).toISOString();

  return templates.map((template) => ({
    ...template,
    status: template.status === 'pending' ? 'approved' : template.status,
    lastSyncedAt,
  }));
}
