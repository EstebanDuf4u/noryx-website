import { createApp } from "./app.js";
import { config } from "./config.js";
import { closeDatabase, initializeDatabase } from "./db.js";
import { logger } from "./logger.js";
import { isMailEnabled } from "./services/mailer.js";

let server;
let shuttingDown = false;

async function shutdown(signal) {
  if (shuttingDown) return;
  shuttingDown = true;
  logger.info("Arrêt du serveur demandé", { signal });

  const forceExit = setTimeout(() => {
    logger.error("Arrêt forcé après expiration du délai");
    process.exit(1);
  }, 10000);
  forceExit.unref();

  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }

  await closeDatabase();
  clearTimeout(forceExit);
  process.exit(0);
}

process.on("SIGTERM", () => void shutdown("SIGTERM"));
process.on("SIGINT", () => void shutdown("SIGINT"));

try {
  await initializeDatabase();
  const app = createApp();

  server = app.listen(config.port, config.host, () => {
    logger.info("Serveur Noryx démarré", {
      environment: config.env,
      host: config.host,
      port: config.port,
      smtpEnabled: isMailEnabled(),
    });
  });
} catch (error) {
  logger.error("Le serveur n'a pas pu démarrer", { error: error.message });
  await closeDatabase().catch(() => undefined);
  process.exit(1);
}
