import supabase from "./supabase";
import { deleteRow, read, updateRow } from "./table";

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

export const getMessages = () =>
  read(supabase.from("contact_messages").select("*").order("created_at", { ascending: false }).limit(500));

export const changeMessage = (id, values) => updateRow("contact_messages", id, values);

export const deleteMessage = (id) => deleteRow("contact_messages", id);

export const subjectOf = ({ subject, project_type }) => subject || project_type || "No subject";
