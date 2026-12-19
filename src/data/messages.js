import supabase from "./supabase";

export async function countUnread() {
  const { count, error } = await supabase
    .from("contact_messages")
    .select("id", { count: "exact", head: true })
    .eq("is_read", false);
  if (error) throw error;
  return count;
}

export async function getUnread(limit) {
  const { data, count, error } = await supabase
    .from("contact_messages")
    .select("id, name, subject, project_type, created_at", { count: "exact" })
    .eq("is_read", false)
    .order("created_at", { ascending: false })
    .limit(limit);
  if (error) throw error;
  return { messages: data, count };
}
