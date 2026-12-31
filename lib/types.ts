export type EventStatus = "published" | "draft" | "cancelled";
export type SignupStatus = "going" | "waitlist" | "cancelled";
export type PostStatus = "published" | "scheduled" | "draft" | "archived";

export type SVEvent = {
  id: string; title: string; kind: string; blurb: string; about: string; bring: string;
  date: string; start: string; end: string; venue: string; price: string; capacity: number;
  cover: string; pastPhotos: string[]; status: EventStatus;
  open: boolean; guests: boolean; waitlist: boolean; featured: boolean;
};
export type Signup = {
  id: string; eventId: string; name: string; email: string; phone: string;
  guest: string; status: SignupStatus; attended: boolean;
};
export type Post = {
  id: string; title: string; preview: string; body: string; topic: string; author: string;
  date: string; cover: string; status: PostStatus; featured: boolean;
};
export type Moment = { id: string; src: string; caption: string; show: boolean };
export type Site = {
  headline: string; subline: string; heroImage: string;
  founder: string; story: string; portrait: string;
  values: { title: string; text: string }[];
  email: string; phone: string; instagram: string; privacy: string;
};
export type Data = { events: SVEvent[]; signups: Signup[]; posts: Post[]; moments: Moment[]; site: Site };
