export const RESET_PREVIEW_MODES = ['ready', 'loading', 'error', 'resend-error'];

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
  let calls = 0;

  async function respond() {
    calls += 1;

    if (mode === 'loading') {
      return new Promise(() => {});
    }

    await wait(700);

    // 'resend-error' lets the first request through and fails the ones after it.
    if (mode === 'error' || (mode === 'resend-error' && calls > 1)) {
      throw new Error('AUTH_PREVIEW_ERROR');
    }
  }

  return { signIn: respond, signUp: respond, requestPasswordReset: respond, setNewPassword: respond };
}
