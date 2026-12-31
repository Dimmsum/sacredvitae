# Sacred Vitae

Next.js (App Router), Postgres, Clerk for the owner's sign-in. Requirements: [REQUIREMENTS.md](REQUIREMENTS.md).

## Run locally

```bash
npm install
cp .env.example .env.local   # then set ADMIN_EMAILS
npm run db:up                # Postgres in OrbStack, on port 54329
npm run db:migrate
npm run db:seed              # optional sample content, local only
npm run dev                  # http://localhost:3000, studio at /admin
```

With no Clerk keys set, `npm run dev` in a normal terminal creates temporary development keys by itself ("keyless mode"). It does not do this in CI or other automated shells, and never in production builds. To keep a setup, claim the app from the prompt Clerk shows, or put your own keys in `.env.local`.

`npm test` runs the booking, access-control and admin tests against the local database. It refuses any other host.

## Going to Supabase

1. `supabase init` (once), `supabase link`, then `supabase db push` to apply `supabase/migrations`.
2. Set `DATABASE_URL` to the **Transaction pooler** connection string.
3. Set `ADMIN_EMAILS`, the two Clerk keys, `SITE_URL`, and `RESEND_API_KEY` with `EMAIL_FROM` if email should be delivered.
4. Fill in the Site screen in the studio. The sample content is never seeded into Supabase.

Row level security is on with no policies, so Supabase's public API cannot read any table. The app connects from the server only. Any new table needs `enable row level security` in its migration.

## Layout

| Path | What is there |
| --- | --- |
| `app/(site)` | Visitor pages |
| `app/admin/(studio)` | Owner studio |
| `lib/actions` | Everything that changes data |
| `lib/server` | Database, booking rules, email, access check |
| `supabase/migrations` | Schema |

Every admin page and admin action calls `requireAdmin()`. Keep it that way for new ones.

Uploaded pictures are stored in the `media` table. Moving them to Supabase Storage is a later step.
