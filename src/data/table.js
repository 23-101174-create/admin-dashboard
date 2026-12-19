import supabase from "./supabase";

export async function read(request) {
  const { data, error } = await request;
  if (error) throw error;
  return data;
}

export async function insertRow(table, values) {
  return read(supabase.from(table).insert(values).select("id").single());
}

export async function updateRow(table, id, values) {
  return read(supabase.from(table).update(values).eq("id", id).select("id").single());
}

export async function deleteRow(table, id) {
  return read(supabase.from(table).delete().eq("id", id).select("id").single());
}

export async function saveOrder(table, rows) {
  const moved = rows.map((row, i) => ({ ...row, place: i })).filter((row) => row.display_order !== row.place);
  await Promise.all(moved.map((row) => updateRow(table, row.id, { display_order: row.place })));
}

export function placeRow(rows, row, place) {
  const others = rows.filter((other) => other.id !== row.id);
  const at = Math.min(Math.max(Number(place) - 1 || 0, 0), others.length);
  return [...others.slice(0, at), row, ...others.slice(at)];
}

export function explain(error) {
  if (error?.code === "23505") return "This name or address is already used. Choose another one.";
  if (error?.code === "23503" || error?.code === "23001") return "Something else on the website still uses this.";
  if (error?.code === "42501" || error?.code === "PGRST116") return "Nothing was saved. Log in again and retry.";
  if (error?.code === "23514" || error?.code === "22001") return "Supabase didn't accept one of the values. Check the form.";
  return "Supabase didn't answer. Check your connection and try again.";
}
