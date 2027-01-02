import { app } from './app.js';
import { env } from './config/env.js';

// Express 5 calls this on failure too, for example when the port is already taken.
app.listen(env.port, (error) => {
  if (error) {
    console.error(`Could not start on port ${env.port}: ${error.message}`);
    process.exit(1);
  }

  console.log(`Path Chat API listening on http://localhost:${env.port}`);
});
