import { logger } from "../logger.js";

export function apiNotFound(request, response) {
  response.status(404).json({ message: "Cette route API n'existe pas." });
}

export function errorHandler(error, request, response, _next) {
  if (error.type === "entity.parse.failed") {
    return response.status(400).json({ message: "Le contenu de la requête n'est pas valide." });
  }

  if (error.type === "entity.too.large") {
    return response.status(413).json({ message: "La requête envoyée est trop volumineuse." });
  }

  logger.error("Erreur serveur non gérée", {
    method: request.method,
    path: request.originalUrl,
    error: error.message,
  });

  if (response.headersSent) return undefined;

  return response.status(500).json({
    message: "Une erreur est survenue. Merci de réessayer plus tard.",
  });
}
