import supabase from "./supabase";
import { deleteRow, insertRow, read, saveOrder, updateRow } from "./table";
import { pathOf, removeFiles, uploadFile } from "./storage";
import { makeSlug } from "./text";

export const getTools = () =>
  read(supabase.from("tools").select("*, project_tools(count)").order("display_order")).then((tools) =>
    tools.map(({ project_tools, ...tool }) => ({ ...tool, used: project_tools[0]?.count || 0 })),
  );

export async function saveTool(tools, { id, name, category, file }) {
  const values = { name: name.trim(), category };
  const old = tools.find((tool) => tool.id === id);
  let icon = null;
  if (file) {
    icon = await uploadFile(file, "portfolio/tools");
    values.icon_url = icon.url;
  }
  try {
    if (id) await updateRow("tools", id, values);
    else await insertRow("tools", { ...values, slug: makeSlug(name), display_order: tools.length });
  } catch (error) {
    if (icon) await removeFiles([icon.path]);
    throw error;
  }
  if (icon && old) await removeFiles([pathOf(old.icon_url)]);
}

export const sortTools = (tools) => saveOrder("tools", tools);

export async function deleteTool({ id, icon_url }) {
  await deleteRow("tools", id);
  await removeFiles([pathOf(icon_url)]);
}
