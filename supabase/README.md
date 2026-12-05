# Supabase status

- Project: `Muday_Tutoring`, ref `ninsmasttnfdeioshfoc`, region `eu-west-1`
- URL: `https://ninsmasttnfdeioshfoc.supabase.co`
- Migrations in `supabase/migrations/` were applied on 2026-12-05
- The frontend calls Supabase only for email sign-in (untested) and the temporary file test page

The organization also holds another project, `Brana_Post`. It is unrelated: do not touch it.

## Access model

- RLS is on for all public tables, and client roles have only the grants listed in the RLS migration
- Roles, tutor approval, bookings, payments, wallets, payouts, conversations and notifications are created or changed server side only
- Verification documents go in the private `tutor-documents` bucket under `<user id>/...`
- New tables need RLS, explicit grants (revoke defaults first) and policies

## Temporary test bucket (remove before launch)

`test-files` is private and login-free: storage policies require the preview code in the `x-client-info` header. Page: `?lab=files` (`src/components/FileLab.tsx`). To remove: delete the files, drop the three `test files:` policies and the bucket (new migration), and delete the page.

## Tested

A rolled-back two-user test confirmed: own profile only; self-promotion to admin, self-approval and fake payments blocked; another user's tutor profile hidden; anonymous users read levels but not profiles.

`test-files` policies were checked in a rolled-back SQL test (right code allowed; wrong or missing code blocked). Not yet tested through the live storage API. The security advisor returned no findings after that migration.

## Still missing

- Auth provider setup (owner postponed login on 2026-12-05)
- Safe public tutor listing and search (tutor profiles are currently owner/admin only)
- Server functions for submitting tutor verification, bookings, matching, conversations and payment webhooks
- Regions, zones, woredas and subjects data

Never put the service-role key or other secrets in browser code or the repo. `docs/04-database-schema.sql` is the original draft; the migrations are the current truth.
