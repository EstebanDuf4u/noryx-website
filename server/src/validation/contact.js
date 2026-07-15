import { z } from "zod";

const emptyToUndefined = (value) => {
  if (typeof value === "string" && value.trim() === "") return undefined;
  return value;
};

const consentValue = z.preprocess(
  (value) => {
    if (value === true) return true;
    if (value === false) return false;
    if (["true", "1", "on", "yes", "oui"].includes(String(value).toLowerCase())) return true;
    if (["false", "0", "off", "no", "non"].includes(String(value).toLowerCase())) return false;
    return value;
  },
  z
    .boolean({
      required_error: "Le consentement est obligatoire.",
      invalid_type_error: "Le consentement est obligatoire.",
    })
    .refine((value) => value, "Le consentement est obligatoire."),
);

export const contactSchema = z
  .object({
    name: z
      .string({ required_error: "Le nom est obligatoire." })
      .trim()
      .min(2, "Le nom doit contenir au moins 2 caractères.")
      .max(100, "Le nom est trop long."),
    email: z
      .string({ required_error: "L'adresse e-mail est obligatoire." })
      .trim()
      .email("L'adresse e-mail n'est pas valide.")
      .max(254, "L'adresse e-mail est trop longue.")
      .transform((value) => value.toLowerCase()),
    phone: z.preprocess(
      emptyToUndefined,
      z
        .string()
        .trim()
        .min(6, "Le numéro de téléphone est trop court.")
        .max(30, "Le numéro de téléphone est trop long.")
        .regex(/^\+?[0-9\s().-]+$/, "Le numéro de téléphone n'est pas valide.")
        .optional(),
    ),
    need: z
      .string({ required_error: "Le besoin est obligatoire." })
      .trim()
      .min(2, "Veuillez préciser votre besoin.")
      .max(100, "Le besoin est trop long."),
    message: z
      .string({ required_error: "Le message est obligatoire." })
      .trim()
      .min(10, "Le message doit contenir au moins 10 caractères.")
      .max(5000, "Le message est trop long."),
    consent: consentValue,
    website: z.preprocess(emptyToUndefined, z.string().trim().max(200).optional()),
  })
  .strip();

export function formatValidationErrors(error) {
  return error.issues.reduce((fields, issue) => {
    const field = issue.path[0] ?? "formulaire";
    if (!fields[field]) fields[field] = issue.message;
    return fields;
  }, {});
}
