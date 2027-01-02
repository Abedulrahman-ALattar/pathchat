import { supabase } from '../lib/supabase.js';

// `key` names a message in t.auth.errors.
export class AuthFailure extends Error {
  constructor(key) {
    super(key);
    this.key = key;
  }
}

const KEY_BY_CODE = {
  invalid_credentials: 'invalidCredentials',
  email_not_confirmed: 'emailNotConfirmed',
  user_already_exists: 'emailInUse',
  email_exists: 'emailInUse',
  email_address_invalid: 'emailInvalid',
  // Supabase's built-in mail service only writes to the project team.
  email_address_not_authorized: 'emailNotAllowed',
  over_request_rate_limit: 'rateLimited',
  over_email_send_rate_limit: 'rateLimited',
  weak_password: 'weakPassword',
  same_password: 'samePassword',
  signup_disabled: 'signupDisabled',
};

function toErrorKey(error) {
  if (KEY_BY_CODE[error.code]) {
    return KEY_BY_CODE[error.code];
  }

  if (error.status === 429) {
    return 'rateLimited';
  }

  return error.name === 'AuthRetryableFetchError' ? 'network' : 'generic';
}

async function call(request) {
  if (!supabase) {
    throw new AuthFailure('notConfigured');
  }

  const { data, error } = await request(supabase.auth);

  if (error) {
    throw new AuthFailure(toErrorKey(error));
  }

  return data;
}

// Where an email link brings the user back to. The flow goes in the query string
// because the link cannot carry our hash route reliably.
function returnUrl(flow) {
  return `${window.location.origin}${window.location.pathname}?auth=${flow}`;
}

export async function signUp({ email, password, fullName, companyName, locale }) {
  const data = await call((auth) =>
    auth.signUp({
      email,
      password,
      options: {
        // Kept on the user, so the workspace can still be named after the company
        // when the first sign-in happens later, after the email is confirmed.
        data: { full_name: fullName, company_name: companyName, locale },
        emailRedirectTo: returnUrl('confirm'),
      },
    }),
  );

  // With email confirmation on, Supabase hides that an address is taken: it
  // answers with a user that has no identities.
  if (data.user?.identities?.length === 0) {
    throw new AuthFailure('emailInUse');
  }

  return { needsConfirmation: !data.session };
}

export async function signIn({ email, password }) {
  await call((auth) => auth.signInWithPassword({ email, password }));
}

export async function requestPasswordReset(email) {
  await call((auth) =>
    auth.resetPasswordForEmail(email, { redirectTo: returnUrl('recovery') }),
  );
}

export async function setNewPassword(password) {
  await call((auth) => auth.updateUser({ password }));
}

// "local" signs out this browser only, not the user's other devices.
export async function signOut() {
  await call((auth) => auth.signOut({ scope: 'local' }));
}
