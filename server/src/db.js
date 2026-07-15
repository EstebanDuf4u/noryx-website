import pg from "pg";
import { config } from "./config.js";
import { logger } from "./logger.js";

const { Pool } = pg;

export const pool = new Pool({
  connectionString: config.databaseUrl,
  max: 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 5000,
  ssl: config.databaseSsl ? { rejectUnauthorized: false } : false,
});

pool.on("error", (error) => {
  logger.error("Erreur inattendue du pool PostgreSQL", { error: error.message });
});

const createContactsTable = `
  CREATE TABLE IF NOT EXISTS contacts (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(254) NOT NULL,
    phone VARCHAR(30),
    need VARCHAR(100) NOT NULL,
    message TEXT NOT NULL,
    consent BOOLEAN NOT NULL CHECK (consent = TRUE),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )
`;

const createContactsDateIndex = `
  CREATE INDEX IF NOT EXISTS contacts_created_at_idx
  ON contacts (created_at DESC)
`;

const wait = (milliseconds) => new Promise((resolve) => setTimeout(resolve, milliseconds));

export async function initializeDatabase() {
  const attempts = config.databaseMaxRetries + 1;

  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    try {
      const client = await pool.connect();

      try {
        await client.query("BEGIN");
        await client.query(createContactsTable);
        await client.query(createContactsDateIndex);
        await client.query("COMMIT");
      } catch (error) {
        await client.query("ROLLBACK");
        throw error;
      } finally {
        client.release();
      }

      logger.info("Base PostgreSQL initialisée");
      return;
    } catch (error) {
      if (attempt === attempts) {
        logger.error("Connexion PostgreSQL impossible", {
          attempts: attempt,
          error: error.message,
        });
        throw error;
      }

      const delay = Math.min(
        config.databaseRetryBaseDelayMs * 2 ** (attempt - 1),
        config.databaseRetryMaxDelayMs,
      );

      logger.warn("PostgreSQL indisponible, nouvelle tentative planifiée", {
        attempt,
        nextAttemptInMs: delay,
      });
      await wait(delay);
    }
  }
}

export async function isDatabaseHealthy() {
  try {
    await pool.query("SELECT 1");
    return true;
  } catch {
    return false;
  }
}

export async function insertContact(contact) {
  const result = await pool.query(
    `
      INSERT INTO contacts (name, email, phone, need, message, consent)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING id, created_at
    `,
    [contact.name, contact.email, contact.phone ?? null, contact.need, contact.message, contact.consent],
  );

  return result.rows[0];
}

export async function closeDatabase() {
  await pool.end();
}
