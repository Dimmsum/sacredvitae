import { sql } from "./db";
import { today } from "../format";
import type { Email, Message, Moment, Post, Signup, Site, SVEvent } from "../types";

const eventCols = sql`
  e.id, e.slug, e.title, e.kind, e.blurb, e.about, e.bring,
  coalesce(e.event_date::text, '') as date,
  coalesce(to_char(e.start_time, 'HH24:MI'), '') as start,
  coalesce(to_char(e.end_time, 'HH24:MI'), '') as end,
  e.venue, e.price, e.capacity, e.cover, e.status,
  e.is_open as open, e.allow_guests as guests, e.waitlist, e.featured,
  coalesce((select sum(case when s.guest_name = '' then 1 else 2 end) from signups s where s.event_id = e.id and s.status = 'going'), 0)::int as taken,
  coalesce((select array_agg(p.src order by p.position) from event_photos p where p.event_id = e.id), '{}') as "pastPhotos"`;

const postCols = sql`
  id, slug, title, preview, body_html as "bodyHtml", topic, author,
  coalesce(publish_on::text, '') as date, cover, status, featured`;

const signupCols = sql`
  id, event_id as "eventId", name, email, phone, guest_name as guest, status, attended,
  to_json(created_at)#>>'{}' as "createdAt"`;

export const isUuid = (v: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v);

/* ---------- Public: never returns drafts, archived work or personal details ---------- */

export const publicEvents = () =>
  sql<SVEvent[]>`select ${eventCols} from events e where e.status = 'published' order by e.event_date, e.start_time`;

export async function publicEvent(slug: string) {
  const [e] = await sql<SVEvent[]>`select ${eventCols} from events e where e.slug = ${slug} and e.status in ('published','cancelled')`;
  return e;
}

export const livePosts = () =>
  sql<Post[]>`select ${postCols} from posts
    where status = 'published' or (status = 'scheduled' and publish_on <= ${today()})
    order by publish_on desc, created_at desc`;

export const visibleMoments = () =>
  sql<Moment[]>`select id, src, caption, visible as show from moments where visible order by position, created_at desc`;

const emptySite: Site = { headline: "Sacred Vitae", subline: "", heroImage: "", founder: "", intro: "I started Sacred Vitae to make room for slower, kinder ways of looking after ourselves. No pressure and no perfect routine.", story: "", portrait: "", values: [], email: "", phone: "", instagram: "", privacy: "" };

export async function getSite(): Promise<Site> {
  const [row] = await sql<{ content: Partial<Site> }[]>`select content from site_settings`;
  return { ...emptySite, ...row?.content };
}

export async function bookingByToken(token: string) {
  if (!isUuid(token)) return undefined;
  const [b] = await sql<{ status: string; title: string; slug: string; date: string }[]>`
    select s.status, e.title, e.slug, e.event_date::text as date
    from signups s join events e on e.id = s.event_id where s.cancel_token = ${token}`;
  return b;
}

/* ---------- Admin: callers must have passed requireAdmin() ---------- */

export const allEvents = () => sql<SVEvent[]>`select ${eventCols} from events e order by e.event_date nulls first, e.start_time`;

export async function eventById(id: string) {
  if (!isUuid(id)) return undefined;
  const [e] = await sql<SVEvent[]>`select ${eventCols} from events e where e.id = ${id}`;
  return e;
}

export const allPosts = () => sql<Post[]>`select ${postCols} from posts order by publish_on desc nulls first, created_at desc`;

export async function postById(id: string) {
  if (!isUuid(id)) return undefined;
  const [p] = await sql<Post[]>`select ${postCols} from posts where id = ${id}`;
  return p;
}

export const allMoments = () => sql<Moment[]>`select id, src, caption, visible as show from moments order by position, created_at desc`;

export const eventSignups = (eventId: string) =>
  sql<Signup[]>`select ${signupCols} from signups where event_id = ${eventId} order by created_at`;

export type Person = { name: string; email: string; phone: string; events: number; lastSeen: string };
export const people = () => sql<Person[]>`
  select (array_agg(name order by created_at desc))[1] as name, email,
    coalesce((array_agg(phone order by created_at desc) filter (where phone <> ''))[1], '') as phone,
    count(distinct event_id)::int as events,
    to_json(max(created_at))#>>'{}' as "lastSeen"
  from signups group by email order by max(created_at) desc`;

export const messages = () => sql<Message[]>`
  select id, name, email, message, status, to_json(created_at)#>>'{}' as "createdAt"
  from contact_messages order by created_at desc limit 500`;

export const emailLog = () => sql<Email[]>`
  select id, to_email as "to", subject, body, kind, status, error, to_json(created_at)#>>'{}' as "createdAt"
  from emails order by created_at desc limit 300`;

export async function overview() {
  const day = today();
  const [events, latest, activity, [counts]] = await Promise.all([
    sql<SVEvent[]>`select ${eventCols} from events e where e.status = 'published' and e.event_date >= ${day} order by e.event_date, e.start_time`,
    sql<{ id: string; name: string; status: string; title: string }[]>`
      select s.id, s.name, s.status, e.title from signups s join events e on e.id = s.event_id
      where s.status <> 'cancelled' order by s.created_at desc limit 5`,
    sql<{ id: string; summary: string; actor: string; createdAt: string }[]>`
      select id::text, summary, actor, to_json(created_at)#>>'{}' as "createdAt" from admin_activity order by id desc limit 6`,
    sql<{ waitlisted: number; drafts: number; unread: number; failed: number }[]>`
      select
        (select count(*) from signups s join events e on e.id = s.event_id where s.status = 'waitlist' and e.status = 'published' and e.event_date >= ${day})::int as waitlisted,
        (select count(*) from posts where status = 'draft')::int as drafts,
        (select count(*) from contact_messages where status = 'new')::int as unread,
        (select count(*) from emails where status = 'failed')::int as failed`,
  ]);
  return { events, latest, activity, ...counts };
}
