import type { Post, SVEvent } from "./types";

export const blankEvent: SVEvent = { id: "", slug: "", title: "", kind: "Outdoor class", blurb: "", about: "", bring: "", date: "", start: "17:00", end: "18:30", venue: "", price: "Free", capacity: 20, cover: "", pastPhotos: [], status: "draft", open: true, guests: true, waitlist: true, featured: false, taken: 0 };
export const blankPost: Post = { id: "", slug: "", title: "", preview: "", bodyHtml: "", topic: "Movement", author: "", date: "", cover: "", status: "draft", featured: false };
