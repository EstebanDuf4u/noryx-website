# Noryx

Application vitrine complète pour Noryx: frontend React, API Node.js, PostgreSQL et livraison Docker.

## Stack

- React 19 + Vite
- Express avec Helmet, compression et limitation de débit
- Validation Zod et protection honeypot
- PostgreSQL avec initialisation automatique de la table `contacts`
- Notifications SMTP optionnelles via Nodemailer
- Docker Compose avec healthchecks, réseau DB interne et volume persistant

## Lancement Docker

1. Copier `.env.example` vers `.env` et remplacer `POSTGRES_PASSWORD`.
2. Configurer les variables SMTP si les demandes doivent aussi arriver par e-mail.
3. Lancer la stack:

```bash
docker compose up --build -d
```

L'application est disponible sur `http://localhost:8080`.

```bash
docker compose ps
docker compose logs -f app
docker compose down
```

Les données PostgreSQL restent dans le volume `noryx_postgres_data`. Pour arrêter la stack sans perdre les demandes, ne pas ajouter `--volumes` à `docker compose down`.

## Configuration SMTP

L'envoi d'e-mail reste désactivé tant que `SMTP_HOST`, `SMTP_FROM` et `CONTACT_TO` sont vides.

Variables disponibles:

- `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`
- `SMTP_USER`, `SMTP_PASS`
- `SMTP_FROM`: expéditeur utilisé par le serveur
- `CONTACT_TO`: adresse qui reçoit les nouvelles demandes

Chaque demande est enregistrée en base même si le serveur SMTP est temporairement indisponible.

## Développement local

Le frontend Vite redirige automatiquement `/api` vers le backend sur le port `3000`.

```bash
npm install
npm --prefix server install
npm run dev:api
npm run dev
```

Une instance PostgreSQL locale est nécessaire et peut être configurée avec `server/.env.example`.

## Vérifications

```bash
npm run build
npm test
curl http://localhost:8080/api/health
```

Routes publiques:

- `GET /api/health`
- `POST /api/contact`
