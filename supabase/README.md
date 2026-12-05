# Supabase integration status

Supabase is **not connected**. No Supabase connector was used, no project was inspected, and no database changes were made.

The current frontend is a Vite demo and does not yet call Supabase. The existing schema proposal is in `docs/04-database-schema.sql`; it is not a safe-to-apply migration because complete Row Level Security policies and server-side workflows are not yet supplied.

Before a live integration:
- Convert the reviewed schema into ordered migrations.
- Enable RLS on every exposed table and write least-privilege policies.
- Add tests for parent/student, tutor, admin and unauthenticated access.
- Keep service-role and provider secrets server-side only.
- Implement real auth, bookings and messaging before exposing those features as live.
- Verify payment provider webhooks server-side; never trust a browser redirect as proof of payment.

Only `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` may eventually be exposed to the browser, after RLS is tested. Keep `VITE_APP_MODE=demo` until the production flows pass tests.
