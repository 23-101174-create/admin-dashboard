import supabase from "./supabase";
import { deleteRow, insertRow, placeRow, read, saveOrder, updateRow } from "./table";
import { clean } from "./text";

export async function getCategories() {
  return read(
    supabase
      .from("categories")
      .select("id, name, slug, description, display_order, projects(id, thumbnail_url, display_order)")
      .order("display_order")
      .order("display_order", { referencedTable: "projects" }),
  );
}

export async function saveCategory(categories, { id, name, slug, description, place }) {
  const values = { name: name.trim(), slug, description: clean(description) };
  const row = id ? await updateRow("categories", id, values) : await insertRow("categories", { ...values, display_order: categories.length });
  const old = categories.find((category) => category.id === row.id) || { ...row, display_order: categories.length };
  await saveOrder("categories", placeRow(categories, old, place));
}

export const sortCategories = (categories) => saveOrder("categories", categories);

export async function deleteCategory(id, moveTo) {
  if (moveTo) {
    await read(supabase.from("projects").update({ category_id: moveTo }).eq("category_id", id).select("id"));
    await read(supabase.from("services").update({ category_id: moveTo }).eq("category_id", id).select("id"));
  }
  return deleteRow("categories", id);
}
