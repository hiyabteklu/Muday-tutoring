# Muday Tutoring (ሙዳይ ትምህርት)

> **AI agents and new contributors: start with [HANDOFF.md](HANDOFF.md).**

A nationwide Ethiopian tutoring marketplace concept for families and students to discover tutors for in-home and online lessons.

## Current implementation status

The repository contains a rich interactive **frontend prototype** built with React, TypeScript, Vite and Tailwind CSS. It currently uses seeded sample data and local component state. The visible Preview mode banner is intentional: authentication, persisted bookings, messaging, tutor verification, and real payments are not connected to production services yet.

The `main` branch contains the current Vercel preview deployment configuration. It does **not** connect Supabase or enable live transactions.

## Run locally

- Install Bun.
- Run `bun install --frozen-lockfile`.
- Run `bun run dev`.
- Check types with `bun run lint`.
- Build with `bun run build`.

## Deployment

See [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) for Vercel and Cloudflare instructions.

## Supabase

Supabase is intentionally disconnected. See [supabase/README.md](supabase/README.md) before beginning backend integration.

## Product and architecture documents

- `docs/01-product-spec.md`
- `docs/02-user-flows.md`
- `docs/03-architecture.md`
- `docs/04-database-schema.sql` (draft; not production-ready)
- `docs/05-matching-algorithm.md`
- `docs/06-trust-safety-payments.md`
- `docs/07-roadmap.md`
- `docs/08-ai-studio-build-prompts.md`
