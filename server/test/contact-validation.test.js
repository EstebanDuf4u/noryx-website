import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { contactSchema, formatValidationErrors } from "../src/validation/contact.js";

const validContact = {
  name: "Jean Dupont",
  email: "Jean.Dupont@example.com",
  phone: "+33 6 12 34 56 78",
  need: "Développement",
  message: "Je souhaite obtenir un devis pour mon entreprise.",
  consent: true,
  website: "",
};

describe("contactSchema", () => {
  it("normalise une demande valide", () => {
    const result = contactSchema.parse(validContact);

    assert.equal(result.name, "Jean Dupont");
    assert.equal(result.email, "jean.dupont@example.com");
    assert.equal(result.phone, "+33 6 12 34 56 78");
    assert.equal(result.website, undefined);
  });

  it("accepte un téléphone absent et un consentement de formulaire HTML", () => {
    const result = contactSchema.parse({
      ...validContact,
      phone: "",
      consent: "on",
    });

    assert.equal(result.phone, undefined);
    assert.equal(result.consent, true);
  });

  it("conserve un honeypot rempli afin que la route puisse filtrer le robot", () => {
    const result = contactSchema.parse({ ...validContact, website: "https://spam.example" });

    assert.equal(result.website, "https://spam.example");
  });

  it("refuse une adresse e-mail invalide", () => {
    const result = contactSchema.safeParse({ ...validContact, email: "pas-un-email" });

    assert.equal(result.success, false);
    assert.equal(formatValidationErrors(result.error).email, "L'adresse e-mail n'est pas valide.");
  });

  it("refuse une demande sans consentement", () => {
    const result = contactSchema.safeParse({ ...validContact, consent: false });

    assert.equal(result.success, false);
    assert.equal(formatValidationErrors(result.error).consent, "Le consentement est obligatoire.");
  });

  it("refuse les champs trop courts ou trop longs", () => {
    const result = contactSchema.safeParse({
      ...validContact,
      name: "A",
      need: "X",
      message: "Court",
    });

    assert.equal(result.success, false);
    const errors = formatValidationErrors(result.error);
    assert.ok(errors.name);
    assert.ok(errors.need);
    assert.ok(errors.message);
  });

  it("supprime les champs inattendus", () => {
    const result = contactSchema.parse({ ...validContact, role: "admin" });

    assert.equal("role" in result, false);
  });
});
