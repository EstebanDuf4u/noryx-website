import { Router } from "express";
import rateLimit from "express-rate-limit";
import { config } from "../config.js";
import { insertContact } from "../db.js";
import { sendContactNotification } from "../services/mailer.js";
import { contactSchema, formatValidationErrors } from "../validation/contact.js";

export const contactRouter = Router();

const contactLimiter = rateLimit({
  windowMs: config.contactRateLimitWindowMs,
  limit: config.contactRateLimitMax,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  handler: (_request, response) => {
    response.status(429).json({
      message: "Trop de demandes ont été envoyées. Merci de réessayer dans quelques minutes.",
    });
  },
});

contactRouter.post("/", contactLimiter, async (request, response, next) => {
  const parsed = contactSchema.safeParse(request.body);

  if (!parsed.success) {
    return response.status(400).json({
      message: "Certaines informations sont invalides.",
      fields: formatValidationErrors(parsed.error),
    });
  }

  const { website, ...contact } = parsed.data;

  // Réponse volontairement identique pour ne pas renseigner les robots sur le honeypot.
  if (website) {
    return response.status(202).json({
      message: "Votre demande a bien été reçue. Nous vous répondrons rapidement.",
    });
  }

  try {
    const record = await insertContact(contact);
    await sendContactNotification(contact, record);

    return response.status(201).json({
      message: "Merci, votre demande a bien été enregistrée. Nous vous répondrons rapidement.",
    });
  } catch (error) {
    return next(error);
  }
});
