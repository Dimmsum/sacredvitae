import type { Data, Signup, SVEvent, Post } from "./types";

/** Every record here is made up for the demo. Dates are relative to today so the demo never goes stale. */
function day(offset: number) {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}
const photo = (n: string) => `/photos/${n}.jpg`;

export function seed(): Data {
  const base = { pastPhotos: [] as string[], open: true, guests: true, waitlist: true, featured: false, status: "published" as const };
  const events: SVEvent[] = [
    { ...base, id: "rooftop-pilates", title: "Rooftop Pilates at Sunset", kind: "Outdoor class", blurb: "An all-levels mat class in the open air.", about: "An easy, all-levels mat class as the sun goes down. Move at your own pace, rest when you need to and stay after for a slow catch-up.", bring: "A mat\nWater and a small towel\nClothes you can stretch in", date: day(12), start: "17:00", end: "18:30", venue: "Sample Rooftop, Kingston", price: "J$2,000 at the door", capacity: 20, cover: photo("lead"), featured: true },
    { ...base, id: "breathe-restore", title: "Breathe and Restore Workshop", kind: "Workshop", blurb: "A slow morning of breathwork and gentle stretching.", about: "Start the day softly with guided breathing and long, supported stretches.", bring: "A mat\nA light layer", date: day(26), start: "09:00", end: "10:30", venue: "Sample Studio, Kingston", price: "Free", capacity: 15, cover: photo("still") },
    { ...base, id: "journal-club", title: "Journal Club: Rituals for the New Year", kind: "Meet-up", blurb: "Tea, pens and honest conversation.", about: "We write, share if we want to and leave with one small ritual to try.", bring: "A notebook\nYour favourite pen", date: day(41), start: "16:00", end: "17:30", venue: "Sample Cafe, Kingston", price: "Free", capacity: 4, cover: photo("friends"), guests: false },
    { ...base, id: "golden-hour", title: "Golden Hour Mat Class", kind: "Outdoor class", blurb: "A rooftop class to close the week.", about: "A relaxed class in the evening light.", bring: "A mat", date: day(-24), start: "17:00", end: "18:00", venue: "Sample Rooftop, Kingston", price: "Free", capacity: 30, cover: photo("together"), pastPhotos: [photo("sunset")] },
    { ...base, id: "mat-meetup", title: "Community Mat Meet-up", kind: "Meet-up", blurb: "New faces and easy movement.", about: "Our first community gathering.", bring: "A mat", date: day(-52), start: "16:00", end: "17:00", venue: "Sample Rooftop, Kingston", price: "Free", capacity: 30, cover: photo("friends"), pastPhotos: [photo("mats")] },
  ];
  const names = ["Alex Sample", "Bri Example", "Cam Demo", "Dee Placeholder", "Eli Mock", "Fay Testcase", "Gem Fixture", "Hal Specimen"];
  const s = (i: number, eventId: string, status: Signup["status"] = "going", guest = ""): Signup => ({
    id: `${eventId}-${i}`, eventId, name: names[i], email: `${names[i].split(" ")[0].toLowerCase()}@example.com`,
    phone: `876 000 00${10 + i}`, guest, status, attended: false,
  });
  const signups = [
    s(0, "rooftop-pilates", "going", "Guest of Alex"), s(1, "rooftop-pilates"), s(2, "rooftop-pilates"), s(3, "rooftop-pilates", "cancelled"),
    s(4, "breathe-restore"), s(5, "breathe-restore"),
    s(0, "journal-club"), s(1, "journal-club"), s(6, "journal-club"), s(7, "journal-club"), s(2, "journal-club", "waitlist"),
    { ...s(3, "golden-hour"), attended: true }, { ...s(4, "golden-hour"), attended: true }, s(5, "mat-meetup"),
  ];
  const p = (id: string, title: string, topic: string, preview: string, cover: string, offset: number, extra: Partial<Post> = {}): Post => ({
    id, title, topic, preview, cover: photo(cover), date: day(offset), author: "Kyra", status: "published", featured: false,
    body: "The city is still warm when the first mats go down. Someone laughs, someone stretches, and the hills turn gold behind you.\n\n## Before the class\n\nArrive ten minutes early. Find your spot, put your water within reach and take a few slow breaths.\n\n> Come as you are. Leave a little lighter.\n\n## During the hour\n\nWe warm up gently, build through the middle and finish on our backs looking at the sky. Rest whenever you need to.",
    ...extra,
  });
  const posts = [
    p("rooftop-feels", "What a rooftop Pilates class really feels like", "Movement", "Open sky, warm light and a rooftop of mats moving together.", "sunset", -3, { featured: true }),
    p("moving-together", "Why moving together feels better", "Community", "The quiet power of showing up with friends.", "friends", -10),
    p("first-mat-class", "Your first mat class: what to expect", "Movement", "What to wear, what to bring and how the hour flows.", "mats", -17),
    p("five-minutes", "Five minutes of stillness before you start", "Mind & Soul", "A short pause that changes how the session feels.", "still", -24),
    p("three-stretches", "Three stretches to try at sunset", "Movement", "Slow, simple and kind to tight hips.", "reach", -31),
    p("golden-hour-notes", "Why golden hour is the best hour", "Mind & Soul", "Softer light, cooler air and a slower pace.", "sky", -38),
    p("slow-mornings", "A gentler way to start the morning", "Mind & Soul", "Small habits that make the first hour kinder.", "lead", -45),
    p("next-season", "Notes for the season ahead", "Community", "What we are planning next.", "together", 7, { status: "scheduled" }),
    p("hydration-draft", "Water, fruit and easy evenings", "Nutrition", "A draft about simple habits.", "together", 0, { status: "draft" }),
  ];
  return {
    events, signups, posts,
    moments: [["sunset", "golden hour"], ["friends", "good company"], ["lead", "rooftop flow"], ["reach", "reach"], ["together", "together"], ["still", "breathe"], ["sky", "that sky"], ["mats", "set up"]]
      .map(([n, caption]) => ({ id: n, src: photo(n), caption, show: true })),
    site: {
      headline: "A softer way to wellness.",
      subline: "Stories, gatherings and small steps towards a healthier, happier you.",
      heroImage: photo("hero"), founder: "Kyra", portrait: photo("founder"),
      story: "I started Sacred Vitae to make room for slower, kinder ways of looking after ourselves. No pressure and no perfect routine.",
      values: [
        { title: "Move gently", text: "Start where you are. Every body and every level is welcome." },
        { title: "Gather often", text: "Wellness is easier with good company beside you." },
        { title: "Keep it real", text: "Honest stories and simple habits you can actually keep." },
      ],
      email: "hello@example.com", phone: "876 000 0000", instagram: "@sacredvitae.demo",
      privacy: "Your name, email, phone number and any guest name you give when you save a spot, and anything you send us through the contact form.",
    },
  };
}
