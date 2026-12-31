export type EventStatus = "published" | "draft" | "cancelled";
export type SignupStatus = "going" | "waitlist" | "cancelled";
export type PostStatus = "published" | "scheduled" | "draft" | "archived";

export type SVEvent = {
  id: string; slug: string; title: string; kind: string; blurb: string; about: string; bring: string;
  date: string; start: string; end: string; venue: string; price: string; capacity: number;
  cover: string; pastPhotos: string[]; status: EventStatus;
  open: boolean; guests: boolean; waitlist: boolean; featured: boolean;
  /** Seats taken by people who are going, guests included. */
  taken: number;
};
export type Signup = {
  id: string; eventId: string; name: string; email: string; phone: string;
  guest: string; status: SignupStatus; attended: boolean; createdAt: string;
};
export type Post = {
  id: string; slug: string; title: string; preview: string; bodyHtml: string; topic: string; author: string;
  date: string; cover: string; status: PostStatus; featured: boolean;
};
export type Moment = { id: string; src: string; caption: string; show: boolean };
export type Site = {
  headline: string; subline: string; heroImage: string;
  founder: string; intro: string; story: string; portrait: string;
  values: { title: string; text: string }[];
  email: string; phone: string; instagram: string; privacy: string;
};
export type Message = { id: string; name: string; email: string; message: string; status: "new" | "read" | "archived"; createdAt: string };
export type Email = { id: string; to: string; subject: string; body: string; kind: string; status: string; error: string | null; createdAt: string };
