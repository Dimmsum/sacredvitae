// Sample content for local development. Refuses to run on anything but localhost,
// and refuses to overwrite a database that already has content.
import { readFileSync } from "node:fs";
import postgres from "postgres";

const url = process.env.DATABASE_URL;
if (!url) throw new Error("DATABASE_URL is not set");
if (!/@(127\.0\.0\.1|localhost)[:/]/.test(url)) throw new Error("Seeding is for local databases only.");
const sql = postgres(url);

const day = (offset) => new Intl.DateTimeFormat("en-CA", { timeZone: "America/Jamaica" }).format(Date.now() + offset * 864e5);
const photo = (n) => `/photos/${n}.jpg`;

const [{ count }] = await sql`select (select count(*) from events) + (select count(*) from posts) + (select count(*) from site_settings) as count`;
if (Number(count) > 0) {
  console.log("Database already has content; nothing seeded.");
  await sql.end();
  process.exit(0);
}

const events = [
  ["rooftop-pilates", "Rooftop Pilates at Sunset", "Outdoor class", "An all-levels mat class in the open air.", "An easy, all-levels mat class as the sun goes down. Move at your own pace, rest when you need to and stay after for a slow catch-up.", "A mat\nWater and a small towel\nClothes you can stretch in", 12, "17:00", "18:30", "Sample Rooftop, Kingston", "J$2,000 at the door", 20, "lead", true, true, []],
  ["breathe-restore", "Breathe and Restore Workshop", "Workshop", "A slow morning of breathwork and gentle stretching.", "Start the day softly with guided breathing and long, supported stretches.", "A mat\nA light layer", 26, "09:00", "10:30", "Sample Studio, Kingston", "Free", 15, "still", false, true, []],
  ["journal-club", "Journal Club: Rituals for the New Year", "Meet-up", "Tea, pens and honest conversation.", "We write, share if we want to and leave with one small ritual to try.", "A notebook\nYour favourite pen", 41, "16:00", "17:30", "Sample Cafe, Kingston", "Free", 4, "friends", false, false, []],
  ["golden-hour", "Golden Hour Mat Class", "Outdoor class", "A rooftop class to close the week.", "A relaxed class in the evening light.", "A mat", -24, "17:00", "18:00", "Sample Rooftop, Kingston", "Free", 30, "together", false, true, ["sunset"]],
  ["mat-meetup", "Community Mat Meet-up", "Meet-up", "New faces and easy movement.", "Our first community gathering.", "A mat", -52, "16:00", "17:00", "Sample Rooftop, Kingston", "Free", 30, "friends", false, true, ["mats"]],
];

const body = `<p>The city is still warm when the first mats go down. Someone laughs, someone stretches, and the hills turn gold behind you.</p><h2>Before the class</h2><p>Arrive ten minutes early. Find your spot, put your water within reach and take a few slow breaths.</p><blockquote><p>Come as you are. Leave a little lighter.</p></blockquote><h2>During the hour</h2><p>We warm up gently, build through the middle and finish on our backs looking at the sky. Rest whenever you need to.</p>`;
const posts = [
  ["rooftop-feels", "What a rooftop Pilates class really feels like", "Movement", "Open sky, warm light and a rooftop of mats moving together.", "sunset", -3, "published", true],
  ["moving-together", "Why moving together feels better", "Community", "The quiet power of showing up with friends.", "friends", -10, "published", false],
  ["first-mat-class", "Your first mat class: what to expect", "Movement", "What to wear, what to bring and how the hour flows.", "mats", -17, "published", false],
  ["five-minutes", "Five minutes of stillness before you start", "Mind & Soul", "A short pause that changes how the session feels.", "still", -24, "published", false],
  ["three-stretches", "Three stretches to try at sunset", "Movement", "Slow, simple and kind to tight hips.", "reach", -31, "published", false],
  ["golden-hour-notes", "Why golden hour is the best hour", "Mind & Soul", "Softer light, cooler air and a slower pace.", "sky", -38, "published", false],
  ["slow-mornings", "A gentler way to start the morning", "Mind & Soul", "Small habits that make the first hour kinder.", "lead", -45, "published", false],
  ["next-season", "Notes for the season ahead", "Community", "What we are planning next.", "together", 7, "scheduled", false],
  ["hydration-draft", "Water, fruit and easy evenings", "Nutrition", "A draft about simple habits.", "together", 0, "draft", false],
];

const site = {
  headline: "A softer way to wellness.",
  subline: "Stories, gatherings and small steps towards a healthier, happier you.",
  heroImage: photo("hero"), founder: "Kyra", portrait: "",
  intro: "I started Sacred Vitae to make room for slower, kinder ways of looking after ourselves. No pressure and no perfect routine.",
  story: readFileSync(new URL("./about-story.txt", import.meta.url), "utf8").trim(),
  values: [
    { title: "Move gently", text: "Start where you are. Every body and every level is welcome." },
    { title: "Gather often", text: "Wellness is easier with good company beside you." },
    { title: "Keep it real", text: "Honest stories and simple habits you can actually keep." },
  ],
  email: "hello@example.com", phone: "876 000 0000", instagram: "@sacredvitae.demo",
  privacy: "Your name, email, phone number and any guest name you give when you save a spot, and anything you send us through the contact form.",
};

await sql.begin(async (tx) => {
  await tx`insert into site_settings (content) values (${tx.json(site)})`;
  for (const [slug, title, kind, blurb, about, bring, offset, start, end, venue, price, capacity, cover, featured, guests, past] of events) {
    const [{ id }] = await tx`insert into events (slug,title,kind,blurb,about,bring,event_date,start_time,end_time,venue,price,capacity,cover,featured,allow_guests,status)
      values (${slug},${title},${kind},${blurb},${about},${bring},${day(offset)},${start},${end},${venue},${price},${capacity},${photo(cover)},${featured},${guests},'published') returning id`;
    for (const [i, p] of past.entries()) await tx`insert into event_photos (event_id, src, position) values (${id}, ${photo(p)}, ${i})`;
  }
  for (const [slug, title, topic, preview, cover, offset, status, featured] of posts) {
    await tx`insert into posts (slug,title,topic,preview,body_html,author,publish_on,cover,status,featured)
      values (${slug},${title},${topic},${preview},${body},'Kyra',${day(offset)},${photo(cover)},${status},${featured})`;
  }
  const moments = [["sunset", "golden hour"], ["friends", "good company"], ["lead", "rooftop flow"], ["reach", "reach"], ["together", "in sync"], ["crew", "the crew"], ["mats", "hold it..."], ["still", "breathe"], ["sky", "that sky"]];
  for (const [i, [n, caption]] of moments.entries()) await tx`insert into moments (src, caption, position) values (${photo(n)}, ${caption}, ${i})`;
});
console.log("Seeded sample content (no sign-ups or messages).");
await sql.end();
