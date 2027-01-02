export const RESET_PREVIEW_MODES = ['ready', 'loading', 'error'];

export function readResetPreview(hash = window.location.hash) {
  const queryIndex = hash.indexOf('?');

  if (queryIndex === -1) {
    return 'ready';
  }

  const mode = new URLSearchParams(hash.slice(queryIndex + 1)).get('reset');
  return RESET_PREVIEW_MODES.includes(mode) ? mode : 'ready';
}

function wait(ms) {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

// Mock adapter until Supabase Auth is wired. Every call resolves the same way for
// every address: a response must never show whether an account exists.
export function createAuthAdapter({ mode = 'ready' } = {}) {
  async function respond() {
    if (mode === 'loading') {
      return new Promise(() => {});
    }

    await wait(700);

    if (mode === 'error') {
      throw new Error('AUTH_PREVIEW_ERROR');
    }
  }

  return { signIn: respond, signUp: respond, requestPasswordReset: respond };
}
