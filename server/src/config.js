import { z } from "zod";

const optionalString = z.preprocess(
  (value) => (typeof value === "string" && value.trim() === "" ? undefined : value),
  z.string().trim().optional(),
);

const booleanFromEnv = (defaultValue) =>
  z.preprocess((value) => {
    if (value === undefined || value === "") return defaultValue;
    if (typeof value === "boolean") return value;
    return ["1", "true", "yes", "on"].includes(String(value).toLowerCase());
  }, z.boolean());

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  HOST: z.string().default("0.0.0.0"),
  PORT: z.coerce.number().int().min(1).max(65535).default(3000),
  DATABASE_URL: z
    .string()
    .min(1)
    .default("postgresql://postgres:postgres@localhost:5432/noryx"),
  DB_SSL: booleanFromEnv(false),
  DB_CONNECT_MAX_RETRIES: z.coerce.number().int().min(0).max(100).default(10),
  DB_RETRY_BASE_DELAY_MS: z.coerce.number().int().min(100).max(60000).default(1000),
  DB_RETRY_MAX_DELAY_MS: z.coerce.number().int().min(100).max(300000).default(30000),
  TRUST_PROXY: z.string().default(""),
  CONTACT_RATE_LIMIT_WINDOW_MS: z.coerce.number().int().min(1000).default(900000),
  CONTACT_RATE_LIMIT_MAX: z.coerce.number().int().min(1).default(5),
  SMTP_HOST: optionalString,
  SMTP_PORT: z.coerce.number().int().min(1).max(65535).default(587),
  SMTP_SECURE: booleanFromEnv(false),
  SMTP_USER: optionalString,
  SMTP_PASS: optionalString,
  SMTP_FROM: optionalString,
  CONTACT_TO: optionalString,
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  const details = parsed.error.issues.map((issue) => issue.path.join(".")).join(", ");
  throw new Error(`Configuration serveur invalide: ${details}`);
}

function parseTrustProxy(value) {
  if (!value || value.toLowerCase() === "false") return false;
  if (value.toLowerCase() === "true") return true;

  const number = Number(value);
  return Number.isInteger(number) && number >= 0 ? number : value;
}

export const config = Object.freeze({
  env: parsed.data.NODE_ENV,
  isProduction: parsed.data.NODE_ENV === "production",
  host: parsed.data.HOST,
  port: parsed.data.PORT,
  databaseUrl: parsed.data.DATABASE_URL,
  databaseSsl: parsed.data.DB_SSL,
  databaseMaxRetries: parsed.data.DB_CONNECT_MAX_RETRIES,
  databaseRetryBaseDelayMs: parsed.data.DB_RETRY_BASE_DELAY_MS,
  databaseRetryMaxDelayMs: parsed.data.DB_RETRY_MAX_DELAY_MS,
  trustProxy: parseTrustProxy(parsed.data.TRUST_PROXY),
  contactRateLimitWindowMs: parsed.data.CONTACT_RATE_LIMIT_WINDOW_MS,
  contactRateLimitMax: parsed.data.CONTACT_RATE_LIMIT_MAX,
  smtp: {
    host: parsed.data.SMTP_HOST,
    port: parsed.data.SMTP_PORT,
    secure: parsed.data.SMTP_SECURE,
    user: parsed.data.SMTP_USER,
    pass: parsed.data.SMTP_PASS,
    from: parsed.data.SMTP_FROM,
    to: parsed.data.CONTACT_TO,
  },
});
