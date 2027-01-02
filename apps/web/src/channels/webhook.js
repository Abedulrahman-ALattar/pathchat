// Placeholder until the backend exists; the reserved .example domain cannot resolve.
export const CALLBACK_URL_PLACEHOLDER = 'https://your-domain.example/webhooks/whatsapp';

// A random value Meta echoes back to prove it reached our webhook. It is made
// per dialog, kept in memory only, and dropped when the dialog closes.
export function createVerifyToken() {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
}
