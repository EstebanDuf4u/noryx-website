import { Router } from "express";
import { isDatabaseHealthy } from "../db.js";

export const healthRouter = Router();

healthRouter.get("/", async (_request, response) => {
  const databaseHealthy = await isDatabaseHealthy();

  response.status(databaseHealthy ? 200 : 503).json({
    status: databaseHealthy ? "ok" : "indisponible",
    message: databaseHealthy
      ? "Le service Noryx est opérationnel."
      : "Le service Noryx est temporairement indisponible.",
    database: databaseHealthy ? "connectée" : "indisponible",
    timestamp: new Date().toISOString(),
  });
});
