import { supabase } from '../config/supabase.js';
import { ApiError } from '../utils/ApiError.js';

const unauthorized = () => new ApiError(401, 'UNAUTHORIZED', 'Sign in to continue.');
const unavailable = () =>
  new ApiError(503, 'AUTH_UNAVAILABLE', 'Sign-in cannot be checked right now.');

// Puts the signed-in user on req.user. Express 5 passes thrown errors to the
// error handler, also from async functions.
export async function requireAuth(req, _res, next) {
  const [scheme, token] = (req.headers.authorization ?? '').split(' ');

  if (scheme?.toLowerCase() !== 'bearer' || !token) {
    throw unauthorized();
  }

  if (!supabase) {
    throw unavailable();
  }

  // Supabase checks the signature and expiry, and that the user still exists.
  const { data, error } = await supabase.auth.getUser(token);

  if (error) {
    // An outage must not look like a bad token, or the app would sign people out.
    throw error.status >= 400 && error.status < 500 ? unauthorized() : unavailable();
  }

  req.user = data.user;
  next();
}
