import { useEffect, useMemo, useState } from "react";

const navItems = [
  ["top", "Accueil"],
  ["services", "Services"],
  ["apropos", "À propos"],
  ["realisations", "Réalisations"],
  ["tarifs", "Tarifs"],
  ["contact", "Contact"],
];

const assetPath = (fileName) => `${import.meta.env.BASE_URL}assets/${fileName}`;

const services = [
  {
    icon: "ri-code-s-slash-line",
    title: "Développement",
    text: "Sites web, applications sur mesure et outils internes pensés pour votre activité.",
  },
  {
    icon: "ri-cloud-line",
    title: "Cloud & Sauvegarde",
    text: "Stockage, sauvegarde sécurisée et migration fluide vers le cloud.",
  },
  {
    icon: "ri-shield-keyhole-line",
    title: "Sécurité Informatique",
    text: "Protection des données, audits, antivirus, pare-feu et bonnes pratiques.",
  },
  {
    icon: "ri-node-tree",
    title: "Réseaux & Infrastructure",
    text: "Installation, configuration et gestion de réseaux, serveurs et équipements.",
  },
  {
    icon: "ri-user-settings-line",
    title: "Conseil & Accompagnement",
    text: "Audit, stratégie IT et accompagnement personnalisé pour vos projets numériques.",
  },
];

const strengths = [
  ["ri-shield-check-line", "Sécurisé", "Vos données sont protégées"],
  ["ri-flashlight-line", "Réactif", "Une réponse rapide et efficace"],
  ["ri-team-line", "À l'écoute", "Des solutions adaptées à vos besoins"],
];

const metrics = [
  ["ri-rocket-line", "Réactif", "Une réponse rapide et des solutions efficaces.", "100%", "Clients satisfaits"],
  ["ri-medal-line", "Fiable", "Des prestations de qualité et un suivi transparent.", "+50", "Projets réalisés"],
  ["ri-lock-2-line", "Sécurisé", "Vos données sont protégées, en toute confiance.", "24/7", "Support disponible"],
];

const works = [
  ["Cabinet médical", "Infrastructure réseau sécurisée", "Postes, sauvegarde, accès distant et supervision quotidienne."],
  ["Commerce local", "Site vitrine et prise de contact", "Interface rapide, SEO local et formulaire de demande de devis."],
  ["PME services", "Migration cloud & messagerie", "Transfert sans interruption, formation équipe et documentation."],
];

const offers = [
  ["Diagnostic", "Sur devis", "Analyse rapide de votre besoin et plan d'action priorisé.", "Demander"],
  ["Accompagnement", "Mensuel", "Support, sauvegarde et amélioration continue de vos outils.", "Choisir"],
  ["Projet sur mesure", "Forfait", "Développement, cloud, sécurité ou infrastructure complète.", "Échanger"],
];

function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeId, setActiveId] = useState("top");

  useEffect(() => {
    const sections = [...document.querySelectorAll("main section[id]")];
    const observer = new IntersectionObserver(
      (entries) => {
        const current = entries.find((entry) => entry.isIntersecting);
        if (current) setActiveId(current.target.id);
      },
      { rootMargin: "-42% 0px -50% 0px", threshold: 0 }
    );

    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  const closeMenu = () => setMenuOpen(false);

  return (
    <header className={`header ${menuOpen ? "menu-open" : ""}`}>
      <a href="#top" className="brand" aria-label="Accueil Noryx" onClick={closeMenu}>
        <img src={assetPath("logo.svg")} alt="" className="brand-mark" />
        <span>noryx</span>
      </a>

      <button
        className="nav-toggle"
        type="button"
        aria-label={menuOpen ? "Fermer le menu" : "Ouvrir le menu"}
        aria-expanded={menuOpen}
        onClick={() => setMenuOpen((value) => !value)}
      >
        <i className={menuOpen ? "ri-close-line" : "ri-menu-3-line"} />
      </button>

      <nav className="nav" aria-label="Navigation principale">
        {navItems.map(([id, label]) => (
          <a
            className={activeId === id ? "active" : ""}
            href={`#${id}`}
            key={id}
            onClick={closeMenu}
          >
            {label}
          </a>
        ))}
      </nav>

      <a className="quote-btn" href="#contact">
        Demander un devis
        <i className="ri-arrow-right-line" />
      </a>
    </header>
  );
}

function Reveal({ as: Component = "div", className = "", children, ...props }) {
  return (
    <Component className={`reveal ${className}`.trim()} {...props}>
      {children}
    </Component>
  );
}

function SectionHeading({ eyebrow, title, highlight, align = "center", id }) {
  return (
    <Reveal className={`section-heading ${align === "left" ? "left" : ""}`}>
      <p>{eyebrow}</p>
      <h2 id={id}>
        {title} {highlight ? <span>{highlight}</span> : null}
      </h2>
    </Reveal>
  );
}

function ContactForm() {
  const [formState, setFormState] = useState({ status: "idle", message: "" });

  async function handleSubmit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const payload = Object.fromEntries(data.entries());
    payload.consent = data.get("consent") === "on";

    setFormState({ status: "loading", message: "Envoi de votre demande..." });

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(result.message || "La demande n'a pas pu être envoyée.");
      }

      setFormState({
        status: "success",
        message: result.message || "Votre demande a bien été transmise. Nous revenons vers vous rapidement.",
      });
      form.reset();
    } catch (error) {
      setFormState({
        status: "error",
        message: error.message || "Une erreur est survenue. Merci de réessayer dans quelques instants.",
      });
    }
  }

  return (
    <Reveal
      as="form"
      className="contact-form"
      onSubmit={handleSubmit}
      aria-busy={formState.status === "loading"}
    >
      <label>
        Nom
        <input type="text" name="name" placeholder="Votre nom" minLength="2" maxLength="100" autoComplete="name" required />
      </label>
      <label>
        Email
        <input type="email" name="email" placeholder="vous@email.fr" maxLength="160" autoComplete="email" required />
      </label>
      <label>
        Téléphone <small>Optionnel</small>
        <input type="tel" name="phone" placeholder="06 00 00 00 00" maxLength="30" autoComplete="tel" />
      </label>
      <label>
        Besoin
        <select name="need" required defaultValue="">
          <option value="">Choisir un service</option>
          <option>Développement</option>
          <option>Cloud & sauvegarde</option>
          <option>Sécurité informatique</option>
          <option>Réseaux & infrastructure</option>
          <option>Conseil & accompagnement</option>
        </select>
      </label>
      <label className="field-wide">
        Message
        <textarea
          name="message"
          rows="5"
          placeholder="Décrivez votre contexte, votre besoin et vos délais"
          minLength="20"
          maxLength="2000"
          required
        />
      </label>
      <label className="consent field-wide">
        <input type="checkbox" name="consent" required />
        <span>J'accepte que Noryx utilise ces informations pour répondre à ma demande.</span>
      </label>
      <label className="hp-field" aria-hidden="true">
        Site web
        <input type="text" name="website" tabIndex="-1" autoComplete="off" />
      </label>
      <button type="submit" disabled={formState.status === "loading"}>
        {formState.status === "loading" ? "Envoi en cours" : "Envoyer la demande"}
        <i className={formState.status === "loading" ? "ri-loader-4-line spinner" : "ri-send-plane-line"} />
      </button>
      <p className={`form-status ${formState.status}`} role="status" aria-live="polite">
        {formState.message}
      </p>
    </Reveal>
  );
}

export default function App() {
  const environments = useMemo(
    () => ["Microsoft 365", "Windows & macOS", "Cloud & sauvegarde", "Réseaux sécurisés", "Linux", "Support distant"],
    []
  );

  return (
    <>
      <div className="site-shell">
        <Header />

        <main>
          <section className="hero section-grid" id="top" aria-labelledby="hero-title">
            <Reveal className="hero-copy">
              <p className="eyebrow">
                <span />
                Solutions informatiques sur mesure
              </p>
              <h1 id="hero-title">
                L'informatique.
                <br />
                Simple. Fiable.
                <br />
                <strong>Sur mesure.</strong>
              </h1>
              <p className="hero-text">
                Noryx accompagne les particuliers, entrepreneurs et entreprises dans tous leurs
                besoins informatiques. Des solutions efficaces, adaptées à vos objectifs.
              </p>
              <div className="hero-actions">
                <a className="primary-btn" href="#services">
                  Découvrir nos services
                  <i className="ri-arrow-right-line" />
                </a>
                <a className="secondary-btn" href="#contact">
                  Nous contacter
                  <i className="ri-chat-1-line" />
                </a>
              </div>
              <div className="hero-points" aria-label="Atouts principaux">
                {strengths.map(([icon, title, text]) => (
                  <div key={title}>
                    <i className={icon} />
                    <span>{title}</span>
                    <small>{text}</small>
                  </div>
                ))}
              </div>
            </Reveal>

            <Reveal className="hero-art">
              <div className="hero-visual">
                <img
                  src={assetPath("hero-workstation.png")}
                  alt="Ordinateur portable affichant un tableau de bord de supervision informatique"
                  width="1536"
                  height="1024"
                  fetchPriority="high"
                  decoding="async"
                />
                <div className="visual-status visual-status-security" aria-hidden="true">
                  <i className="ri-shield-check-line" />
                  <span>
                    <small>Sécurité</small>
                    Protection active
                  </span>
                </div>
                <div className="visual-status visual-status-systems" aria-hidden="true">
                  <span className="status-dot" />
                  <span>
                    <small>Infrastructure</small>
                    Systèmes opérationnels
                  </span>
                </div>
              </div>
            </Reveal>
          </section>

          <section className="services" id="services" aria-labelledby="services-title">
            <SectionHeading
              eyebrow="Nos services"
              title="Des prestations informatiques"
              highlight="complètes et évolutives."
              id="services-title"
            />

            <div className="service-grid">
              {services.map((service) => (
                <Reveal as="article" className="service-card" key={service.title}>
                  <i className={service.icon} />
                  <h3>{service.title}</h3>
                  <p>{service.text}</p>
                  <a href="#contact" aria-label={`Demander: ${service.title}`}>
                    <i className="ri-arrow-right-up-line" />
                  </a>
                </Reveal>
              ))}
            </div>
          </section>

          <Reveal
            as="section"
            className="about-panel"
            id="apropos"
            aria-labelledby="about-title"
          >
            <div className="about-copy">
              <p>À propos de Noryx</p>
              <h2 id="about-title">
                Votre partenaire tech de <span>confiance.</span>
              </h2>
              <p>
                Passionnés par l'informatique et la technologie, nous mettons notre expertise au
                service de vos projets. Notre priorité: comprendre vos besoins et vous apporter des
                solutions fiables, durables et efficaces.
              </p>
              <a className="outline-btn" href="#realisations">
                En savoir plus
                <i className="ri-arrow-right-line" />
              </a>
            </div>

            <div className="metrics">
              {metrics.map(([icon, title, text, value, label]) => (
                <div key={title}>
                  <i className={icon} />
                  <strong>{title}</strong>
                  <span>{text}</span>
                  <b>{value}</b>
                  <small>{label}</small>
                </div>
              ))}
            </div>

            <div className="trusted">
              <p>Vos environnements, maîtrisés</p>
              <div className="logo-cloud" aria-label="Environnements techniques pris en charge">
                {environments.map((environment) => (
                  <span key={environment}>{environment}</span>
                ))}
              </div>
            </div>
          </Reveal>

          <section className="split-section" id="realisations" aria-labelledby="work-title">
            <SectionHeading
              eyebrow="Réalisations"
              title="Des projets concrets, livrés avec précision."
              id="work-title"
              align="left"
            />
            <div className="work-grid">
              {works.map(([tag, title, text]) => (
                <Reveal as="article" className="work-card" key={title}>
                  <span>{tag}</span>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </Reveal>
              ))}
            </div>
          </section>

          <section className="pricing" id="tarifs" aria-labelledby="pricing-title">
            <SectionHeading
              eyebrow="Tarifs"
              title="Des offres lisibles pour avancer sereinement."
              id="pricing-title"
            />
            <div className="pricing-grid">
              {offers.map(([title, price, text, action], index) => (
                <Reveal
                  as="article"
                  className={`price-card ${index === 1 ? "featured" : ""}`}
                  key={title}
                >
                  <h3>{title}</h3>
                  <strong>{price}</strong>
                  <p>{text}</p>
                  <a href="#contact">{action}</a>
                </Reveal>
              ))}
            </div>
          </section>

          <section className="contact" id="contact" aria-labelledby="contact-title">
            <Reveal className="contact-copy">
              <p>Contact</p>
              <h2 id="contact-title">Un besoin informatique ? Parlons-en.</h2>
              <span>Réponse sous 24h ouvrées pour cadrer votre demande.</span>
              <div className="contact-steps" aria-label="Déroulement de la prise de contact">
                <span><b>01</b> Analyse du besoin</span>
                <span><b>02</b> Proposition claire</span>
                <span><b>03</b> Mise en œuvre</span>
              </div>
            </Reveal>
            <ContactForm />
          </section>
        </main>
      </div>

      <footer className="footer">
        <span>© 2026 Noryx. Tous droits réservés.</span>
        <a href="#top">Retour en haut</a>
      </footer>
    </>
  );
}
