import nodemailer from "nodemailer";
import { config } from "../config.js";
import { logger } from "../logger.js";

const smtpConfigured = Boolean(config.smtp.host && config.smtp.from && config.smtp.to);

const transporter = smtpConfigured
  ? nodemailer.createTransport({
      host: config.smtp.host,
      port: config.smtp.port,
      secure: config.smtp.secure,
      auth:
        config.smtp.user && config.smtp.pass
          ? { user: config.smtp.user, pass: config.smtp.pass }
          : undefined,
    })
  : null;

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

export function isMailEnabled() {
  return smtpConfigured;
}

export async function sendContactNotification(contact, record) {
  if (!transporter) return false;

  const phone = contact.phone || "Non renseigné";
  const text = [
    "Nouvelle demande depuis le site Noryx",
    "",
    `Référence : ${record.id}`,
    `Nom : ${contact.name}`,
    `E-mail : ${contact.email}`,
    `Téléphone : ${phone}`,
    `Besoin : ${contact.need}`,
    "",
    "Message :",
    contact.message,
  ].join("\n");

  try {
    await transporter.sendMail({
      from: config.smtp.from,
      to: config.smtp.to,
      replyTo: contact.email,
      subject: "Nouvelle demande de contact Noryx",
      disableFileAccess: true,
      disableUrlAccess: true,
      text,
      html: `
        <h2>Nouvelle demande depuis le site Noryx</h2>
        <p><strong>Référence :</strong> ${escapeHtml(record.id)}</p>
        <p><strong>Nom :</strong> ${escapeHtml(contact.name)}</p>
        <p><strong>E-mail :</strong> ${escapeHtml(contact.email)}</p>
        <p><strong>Téléphone :</strong> ${escapeHtml(phone)}</p>
        <p><strong>Besoin :</strong> ${escapeHtml(contact.need)}</p>
        <p><strong>Message :</strong></p>
        <p>${escapeHtml(contact.message).replaceAll("\n", "<br>")}</p>
      `,
    });
    return true;
  } catch (error) {
    logger.error("Échec de la notification e-mail", {
      contactId: record.id,
      error: error.message,
    });
    return false;
  }
}
