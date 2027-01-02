import { ApiError } from '../utils/ApiError.js';

// Every failure uses the shape from docs/api_specification: { error: { code, message } }.
const CLIENT_ERROR_CODES = {
  400: 'BAD_REQUEST',
  413: 'PAYLOAD_TOO_LARGE',
};

function sendError(res, status, code, message) {
  res.status(status).json({ error: { code, message } });
}

export function notFound(_req, res) {
  sendError(res, 404, 'NOT_FOUND', 'Route not found.');
}

// Express recognises an error handler by its four parameters, so `next` must stay.
export function errorHandler(err, _req, res, next) {
  // Once a response has started we cannot send another; let Express close it.
  if (res.headersSent) {
    next(err);
    return;
  }

  if (err instanceof ApiError) {
    sendError(res, err.status, err.code, err.message);
    return;
  }

  const status = err.status >= 400 && err.status < 500 ? err.status : 500;

  if (status === 500) {
    // Details go to the log only: they can reveal how the server works.
    console.error(err);
    sendError(res, 500, 'INTERNAL_ERROR', 'Internal server error.');
    return;
  }

  sendError(res, status, CLIENT_ERROR_CODES[status] ?? 'REQUEST_ERROR', err.message);
}
