import express from 'express';
import cors from 'cors';
import { env } from './config/env.js';
import { errorHandler, notFound } from './middleware/errorHandler.js';
import { workspacesRouter } from './routes/workspaces.routes.js';

// Builds the app without opening a port, so tests can import it later.
export const app = express();

app.use(cors({ origin: env.corsOrigins }));
app.use(express.json());

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: 'path-chat-api' });
});

app.use('/api/v1/workspaces', workspacesRouter);

// Keep these two last: they only see what no route above has answered.
app.use(notFound);
app.use(errorHandler);
