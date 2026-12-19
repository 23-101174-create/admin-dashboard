import supabase from "./supabase";
import { deleteRow, insertRow, placeRow, read, saveOrder, updateRow } from "./table";
import { clean } from "./text";

export const getExperience = () => read(supabase.from("experiences").select("*").order("display_order"));

export async function saveExperience(records, values) {
  const row = {
    role: values.role.trim(),
    organization: values.organization.trim(),
    kind: clean(values.kind),
    period: clean(values.period),
    start_date: values.start_date || null,
    end_date: values.end_date || null,
    location: clean(values.location),
    summary: clean(values.summary),
    highlights: values.highlights
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean),
    skills: values.skills,
  };
  if (values.id) return updateRow("experiences", values.id, row);
  const added = await insertRow("experiences", { ...row, display_order: records.length });
  return saveOrder("experiences", placeRow(records, { ...added, display_order: records.length }, 1));
}

export const sortExperience = (records) => saveOrder("experiences", records);

export const deleteExperience = (id) => deleteRow("experiences", id);
