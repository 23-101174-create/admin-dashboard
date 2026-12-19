export const makeSlug = (text) =>
  text
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

export const clean = (text) => text?.trim() || null;

export const isLink = (text) => /^https?:\/\/[^\s.]+\.[^\s]+$/i.test(text);

export const isEmail = (text) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text);

export const matches = (text, search) => (text || "").toLowerCase().includes(search.trim().toLowerCase());

export const day = (date, year = true) =>
  new Date(date).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: year ? "numeric" : undefined });
