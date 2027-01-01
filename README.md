# Sacred Vitae

Next.js (App Router), Postgres, Better Auth (Google) for the owner's sign-in. Requirements: [REQUIREMENTS.md](REQUIREMENTS.md).

## Run locally

```bash
nvm use                      # Node 24 (22.12 or newer is required)
npm install
cp .env.example .env.local   # then fill it in, see .env.example
npm run db:up                # Postgres in OrbStack, on port 54329
npm run db:migrate
npm run db:seed              # optional sample content, local only
npm run dev                  # http://localhost:3000, studio at /admin
```

The studio needs `ADMIN_EMAILS`, `BETTER_AUTH_SECRET` and a Google OAuth client. In [Google Cloud Console](https://console.cloud.google.com/apis/credentials), create an OAuth client ID of type "Web application" with the redirect URI `http://localhost:3000/api/auth/callback/google`, then copy its ID and secret into `.env.local`. While the consent screen is in "Testing", add every admin as a test user.

`npm test` runs the booking, access-control and admin tests against the local database. It refuses any other host.

## Going to Supabase

1. `supabase init` (once), `supabase link`, then `supabase db push` to apply `supabase/migrations`.
2. Set `DATABASE_URL` to the **Transaction pooler** connection string.
3. On the host, set `ADMIN_EMAILS`, `BETTER_AUTH_SECRET` (a new one), `BETTER_AUTH_URL` and `SITE_URL` (both the site's address), the two Google values, and `GMAIL_USER` with `GMAIL_APP_PASSWORD` if email should be delivered. Add `https://<your-site>/api/auth/callback/google` to the OAuth client.
4. Publish events and stories in the studio. The sample content is never seeded into Supabase.

Row level security is on with no policies, so Supabase's public API cannot read any table. The app connects from the server only. Any new table needs `enable row level security` in its migration.

## Layout

| Path | What is there |
| --- | --- |
| `app/(site)` | Visitor pages |
| `lib/content.ts` | Fixed site details: founder name, contact details, home photo strip |
| `app/admin/(studio)` | Owner studio |
| `lib/actions` | Everything that changes data |
| `lib/server` | Database, booking rules, email, access check |
| `supabase/migrations` | Schema |

Every admin page and admin action calls `requireAdmin()`. Keep it that way for new ones.

Uploaded pictures go to the public `media` bucket in Supabase Storage when `SUPABASE_URL` and `SUPABASE_SECRET_KEY` are set. Without them (local development) they are stored in the `media` table. Set both on the live site.
