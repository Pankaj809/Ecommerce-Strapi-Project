## Ecommerce foundation (Strapi + Next.js + Postgres)

This repo is set up as:

- **PostgreSQL**: runs in Docker (reliable even if Strapi image pulls fail)
- **Strapi**: run locally on your Mac, connected to the Docker Postgres
- **Next.js**: in `frontend/` (already wired to `STRAPI_API_URL`)

### Start PostgreSQL (Docker)

From the project root:

```bash
docker compose up -d postgres
```

Postgres will be available at `localhost:5432` using the creds in `.env`.

### Create and run Strapi (local, connected to Docker Postgres)

From the project root:

```bash
npx create-strapi@latest strapi-app \
  --dbclient postgres \
  --dbhost 127.0.0.1 \
  --dbport 5432 \
  --dbname ecommerce \
  --dbusername admin \
  --dbpassword admin

cd strapi-app
npm run develop
```

Then open `http://localhost:1337/admin`.

### Run Next.js

In another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:3000`.

