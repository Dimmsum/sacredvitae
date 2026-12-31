# Sacred Vitae

Front end only MVP, built with Next.js (App Router). No backend: all data is made up and lives in your browser.

```bash
npm install
npm run dev   # http://localhost:3000
```

## Demo controls

The pill at the bottom right switches between **Visitor** and **Owner** views of the page you are on. `↺` resets the demo data.

## What is simulated

Sign-ups, capacity and waitlist, cancellations, confirmation and reminder emails, owner sign-in, the contact form and photo uploads. Nothing is sent anywhere. CSV downloads are real files of the demo data.

The owner pages have **no real protection**. Add authentication and server-side checks before any real person's details go near this.

## Layout

| Path | What is there |
| --- | --- |
| `app/(site)` | Visitor pages |
| `app/admin` | Owner studio |
| `lib/store.tsx` | The demo "backend"; replace with real API calls |
| `lib/seed.ts` | Dummy data |
| `app/design.css`, `app/globals.css` | Design tokens, type scale, layout, motion |

Photos are not committed. See `public/photos/README.md`.
