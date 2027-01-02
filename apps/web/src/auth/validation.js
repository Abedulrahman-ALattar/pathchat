// Each validator returns a key of t.auth.errors, or null when the value passes.

// Deliberately loose: the server has the final say on whether an address works.
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const MIN_PASSWORD_LENGTH = 8;

export function checkRequired(value, errorKey) {
  return value.trim() ? null : errorKey;
}

export function checkEmail(value) {
  const email = value.trim();

  if (!email) {
    return 'emailRequired';
  }

  return EMAIL_PATTERN.test(email) ? null : 'emailInvalid';
}

// For passwords being created. Sign-in only asks for a value, so an account with
// an older, shorter password is not locked out. Spaces count, so no trimming.
export function checkNewPassword(value) {
  if (!value) {
    return 'passwordRequired';
  }

  return value.length < MIN_PASSWORD_LENGTH ? 'passwordShort' : null;
}

export function checkConfirmation(value, password) {
  if (!value) {
    return 'confirmRequired';
  }

  return value === password ? null : 'passwordMismatch';
}
