import supabase from "./supabase";

export async function countProjects() {
  const { count, error } = await supabase.from("projects").select("id", { count: "exact", head: true });
  if (error) throw error;
  return count;
}
