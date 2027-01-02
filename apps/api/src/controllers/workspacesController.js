import { createWorkspace, listWorkspaces } from '../services/workspace.service.js';
import { ApiError } from '../utils/ApiError.js';

const LOCALES = ['ar', 'en'];

const invalid = (message) => new ApiError(400, 'VALIDATION_ERROR', message);

export async function index(req, res) {
  res.json(await listWorkspaces(req.user.id));
}

export async function create(req, res) {
  // req.body is undefined when the request was not sent as JSON.
  const { name, default_locale: defaultLocale = 'ar' } = req.body ?? {};
  const trimmed = typeof name === 'string' ? name.trim() : '';

  if (!trimmed || trimmed.length > 120) {
    throw invalid('name must be between 1 and 120 characters.');
  }

  if (!LOCALES.includes(defaultLocale)) {
    throw invalid('default_locale must be "ar" or "en".');
  }

  res.status(201).json(await createWorkspace(req.user.id, { name: trimmed, defaultLocale }));
}
