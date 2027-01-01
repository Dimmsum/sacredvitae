# Sacred Vitae: requirements

Signed off 31 December 2026. No earlier written requirements existed; these come from the request and from what the front end already did. **[New]** marks additions the original front end did not have.

## Database and platform
- **D1** Postgres 17 in an OrbStack container for local development.
- **D2** Schema kept as SQL migrations that can be applied to Supabase unchanged.
- **D3** Tables for events and event photos, sign-ups, journal posts, home page photos, site content, contact messages, emails, uploaded images and admin activity.
- **D4** All pages read and write real data. The demo store, Visitor/Owner toggle and reset button are removed.
- **D5** Sample content can be loaded locally, and is never loaded into production automatically.

## Visitors
- **V1** View published events, live journal stories and the fixed pages from the design.
- **V2** Register for an event without an account, with one guest where allowed.
- **V3** No overbooking. A full event goes to a waitlist, if enabled, and each email can book once per event.
- **V4** Cancel through a private link. The next person on the waitlist who fits moves up.
- **V5** Send a contact message.
- **V6** [New] Spam and rate limits on both public forms.

## Admin access
- **A1** Sign-in with Google, through Better Auth.
- **A2** Only emails on an allowlist can see or change anything in the admin area, checked on the server.

## Admin features
- **M1** Overview: upcoming events, spots booked, waitlists, drafts, latest sign-ups, [New] unread messages and recent activity.
- **M2** Events: create, edit, preview, publish, unpublish, feature, cancel (emails attendees) and add past photos. [New] Duplicate, archive, restore and delete. Upcoming events with sign-ups must be cancelled before they can be archived or deleted.
- **M3** Sign-ups: every booking has a registration number and a ticket page; events expand in the list to show who is coming. add, remove, mark attendance, search, export CSV and email attendees. [New] Restore a cancelled booking, move someone off the waitlist and write your own message.
- **M4** Journal: draft, preview, schedule, publish, archive, restore and feature. [New] Permanent delete of any story.
- **M5** Writing editor like Google Docs: styles and headings, fonts, size, bold, italic, underline, strikethrough, colour, highlight, alignment, lists, quotes, links, images and undo/redo.
- **M6**, **M7** Dropped for now: home page photos and page content are fixed in the code. Only events and the journal are edited in the studio.
- **M8** People: list, export and permanently delete a person's details.
- **M9** [New] Message inbox and a log of every email.

## Emails
- **E1** Confirmation, waitlist, moved-up, cancellation and reminder emails are recorded in the database.
- **E2** They are only delivered once a Gmail app password, or a Resend key and sending address, is added. Reminders are sent when the owner presses the button, not automatically.

## Not included
Online payments, visitor accounts, newsletters, multiple admin roles, and deploying to Supabase or a host.

## Decisions
1. Admin allowlist starts with the developer's email (set in `ADMIN_EMAILS`).
2. Uploaded images go to Supabase Storage when it is configured, and to the database otherwise (local development).
3. Time zone is Jamaica for event dates and scheduled posts.
