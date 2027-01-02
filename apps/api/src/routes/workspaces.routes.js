import { Router } from 'express';
import { create, index } from '../controllers/workspacesController.js';
import { requireAuth } from '../middleware/requireAuth.js';

export const workspacesRouter = Router();

workspacesRouter.use(requireAuth);
workspacesRouter.get('/', index);
workspacesRouter.post('/', create);
