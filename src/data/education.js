import supabase from "./supabase";
import { deleteRow, insertRow, read, updateRow } from "./table";
import { clean } from "./text";

export const getEducation = () => read(supabase.from("education").select("*").order("display_order"));

export function saveEducation(records, values) {
  const row = {
    institution: values.institution.trim(),
    faculty: clean(values.faculty),
    major: clean(values.major),
    status: clean(values.status),
    expected_graduation: Number(values.expected_graduation) || null,
    summary: clean(values.summary),
    skills: values.skills,
  };
  return values.id
    ? updateRow("education", values.id, row)
    : insertRow("education", { ...row, display_order: records.length });
}

export const saveCourseProjects = (id, course_projects) => updateRow("education", id, { course_projects });

export const deleteEducation = (id) => deleteRow("education", id);
