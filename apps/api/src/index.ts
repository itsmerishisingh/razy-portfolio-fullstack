import { createApp } from './app';
import { loadConfig } from './config';
import { createPool } from './db';
import { PgRepository } from './repositories/pgRepository';

/**
 * RAZY Connect API entrypoint.
 *
 * Starts even without DATABASE_URL / email keys (honest-inactive mode:
 * /health reports what is missing, affected endpoints return 503).
 * The one hard stop is a missing JWT_SECRET in production.
 */
function main(): void {
  const config = loadConfig();
  const pool = createPool(config.databaseUrl);
  const repo = pool ? new PgRepository(pool) : null;
  const app = createApp({ config, repo });

  const server = app.listen(config.port, () => {
    // eslint-disable-next-line no-console
    console.log(
      `[razy-connect-api] listening on port ${config.port} ` +
        `(env=${config.nodeEnv}, db=${pool ? 'configured' : 'NOT configured'}, ` +
        `email=${config.resendApiKey ? 'resend' : config.smtp ? 'smtp' : config.emailDevConsole ? 'dev-console' : 'NOT configured'})`,
    );
    if (!pool) {
      // eslint-disable-next-line no-console
      console.warn('[razy-connect-api] DATABASE_URL is unset — DB endpoints will return 503 db_not_configured.');
    }
  });

  const shutdown = (signal: string): void => {
    // eslint-disable-next-line no-console
    console.log(`[razy-connect-api] ${signal} received, shutting down.`);
    server.close(() => {
      void pool?.end().finally(() => process.exit(0));
    });
  };
  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
}

try {
  main();
} catch (error) {
  // eslint-disable-next-line no-console
  console.error(`[razy-connect-api] failed to start: ${error instanceof Error ? error.message : 'unknown error'}`);
  process.exit(1);
}
