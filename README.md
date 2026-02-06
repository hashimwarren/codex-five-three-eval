# Employee Directory

Next.js 16 employee directory on the requested stack:

- Next.js App Router (default scaffold)
- shadcn/ui
- Neon via Launchpad (`get-db`) with claimable database URL
- Better Auth (email/password)
- Prisma + PostgreSQL

## Features

- Employee user story: search and browse directory listings.
- HR manager user story: create, read, update, and delete listings.
- Seeded dataset:
  - 5 executives
  - 5 direct reports for each executive (25 reports total)
  - profile photo URLs for all listings

## Environment

`.env` should include:

- `DATABASE_URL`
- `DATABASE_URL_DIRECT`
- `PUBLIC_INSTAGRES_CLAIM_URL` (written by Launchpad/get-db)
- `BETTER_AUTH_SECRET`
- `BETTER_AUTH_URL=http://localhost:3000`
- `NEXT_PUBLIC_APP_URL=http://localhost:3000`

If you need to claim the Launchpad database:

```bash
npx get-db claim
```

## Install and Run

```bash
npm install
npm run db:migrate
npm run db:seed
npm run dev
```

Open `http://localhost:3000`.

## Seeded Logins

- HR manager: `hr.manager@company.com` / `Password123!`
- Employee: `nora.ellis@company.com` / `Password123!`

## Scripts

- `npm run db:migrate` - run Prisma migrations
- `npm run db:seed` - seed auth users + directory data
- `npm run dev` - run local app
- `npm run build` - production build
- `npm run lint` - lint checks
