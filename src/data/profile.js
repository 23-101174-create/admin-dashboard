import supabase from "./supabase";
import { read } from "./table";
import { pathOf, removeFiles, uploadFile } from "./storage";
import { clean } from "./text";

export const platforms = ["GitHub", "LinkedIn", "Behance", "YouTube"];

const required = ["full_name"];
const fields = [
  "full_name",
  "title",
  "intro",
  "bio",
  "goal",
  "email",
  "phone",
  "location",
  "university",
  "resume_intro",
  "resume_summary",
];

export async function getProfile() {
  const [profile, links] = await Promise.all([
    read(supabase.from("profile").select("*").eq("id", 1).single()),
    read(supabase.from("social_links").select("*").order("display_order")),
  ]);
  const values = Object.fromEntries(fields.map((name) => [name, profile[name] || ""]));
  const names = [...new Set([...platforms, ...links.map((link) => link.platform)])];
  names.forEach((name) => {
    values[name] = links.find((link) => link.platform === name)?.url || "";
  });
  return { values, names, cv: profile.cv_url };
}

export async function saveProfile(old, values, names) {
  const changed = fields.filter((name) => values[name] !== old[name]);
  if (changed.length) {
    const row = Object.fromEntries(
      changed.map((name) => [name, required.includes(name) ? values[name].trim() : clean(values[name])]),
    );
    await read(supabase.from("profile").update(row).eq("id", 1).select("id").single());
  }

  const links = names.filter((name) => values[name].trim() !== old[name]);
  const kept = links.filter((name) => values[name].trim());
  const gone = links.filter((name) => !values[name].trim());
  if (kept.length) {
    const rows = kept.map((name) => ({ platform: name, url: values[name].trim(), display_order: names.indexOf(name) }));
    await read(supabase.from("social_links").upsert(rows, { onConflict: "platform" }).select("id"));
  }
  if (gone.length) await read(supabase.from("social_links").delete().in("platform", gone).select("id"));
}

export async function saveCv(file, old, onProgress) {
  const { url, path } = await uploadFile(file, "portfolio/cv", onProgress);
  try {
    await read(supabase.from("profile").update({ cv_url: url }).eq("id", 1).select("id").single());
  } catch (error) {
    await removeFiles([path]);
    throw error;
  }
  await removeFiles([pathOf(old)]);
}
