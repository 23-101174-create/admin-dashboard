import supabase from "./supabase";
import { deleteRow, insertRow, read, saveOrder, updateRow } from "./table";

export const getSkills = () => read(supabase.from("skills").select("*").order("display_order"));

export const groupSkills = (skills) => [...new Set(skills.map((skill) => skill.category))];

export async function saveSkill(skills, { id, name, category, page }) {
  const values = { name: name.trim(), category: category.trim(), page };
  const old = skills.find((skill) => skill.id === id);
  if (old && old.page === page && old.category === values.category) return updateRow("skills", id, values);
  const last = Math.max(-1, ...skills.filter((skill) => skill.page === page).map((skill) => skill.display_order));
  const row = { ...values, display_order: last + 1 };
  return id ? updateRow("skills", id, row) : insertRow("skills", row);
}

export const sortSkills = (skills) => saveOrder("skills", skills);

export const deleteSkill = (id) => deleteRow("skills", id);
