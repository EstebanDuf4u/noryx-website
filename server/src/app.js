import compression from "compression";
import express from "express";
import helmet from "helmet";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { config } from "./config.js";
import { apiNotFound, errorHandler } from "./middleware/errors.js";
import { contactRouter } from "./routes/contact.js";
import { healthRouter } from "./routes/health.js";

const currentDirectory = path.dirname(fileURLToPath(import.meta.url));
const frontendDirectory = path.resolve(currentDirectory, "../../dist");

export function createApp() {
  const app = express();

  app.disable("x-powered-by");
  if (config.trustProxy !== false) app.set("trust proxy", config.trustProxy);

  app.use(
    helmet({
      contentSecurityPolicy: config.isProduction
        ? {
            directives: {
              "script-src": ["'self'"],
              "style-src": [
                "'self'",
                "'unsafe-inline'",
                "https://fonts.googleapis.com",
                "https://cdn.jsdelivr.net",
              ],
              "font-src": [
                "'self'",
                "https://fonts.gstatic.com",
                "https://cdn.jsdelivr.net",
                "data:",
              ],
              "img-src": ["'self'", "data:"],
              "connect-src": ["'self'"],
            },
          }
        : false,
      crossOriginResourcePolicy: { policy: "same-origin" },
    }),
  );
  app.use(compression());
  app.use(express.json({ limit: "32kb" }));
  app.use(express.urlencoded({ extended: false, limit: "32kb" }));

  app.use("/api/health", healthRouter);
  app.use("/api/contact", contactRouter);
  app.use("/api", apiNotFound);

  if (config.isProduction) {
    app.use(
      express.static(frontendDirectory, {
        index: false,
        maxAge: "1d",
        setHeaders(response, filePath) {
          if (filePath.includes(`${path.sep}assets${path.sep}`)) {
            response.setHeader("Cache-Control", "public, max-age=31536000, immutable");
          }
        },
      }),
    );
    app.get("*", (_request, response) => {
      response.sendFile(path.join(frontendDirectory, "index.html"));
    });
  }

  app.use(errorHandler);
  return app;
}
