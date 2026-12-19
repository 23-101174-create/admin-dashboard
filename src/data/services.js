import supabase from "./supabase";
import { deleteRow, insertRow, read, saveOrder, updateRow } from "./table";
import { clean, makeSlug } from "./text";

const inLines = (name) => {
  const words = name.split(/\s+/);
  const half = Math.ceil(words.length / 2);
  return [words.slice(0, half).join(" "), words.slice(half).join(" ")].filter(Boolean);
};

export async function getServices() {
  const [services, categories] = await Promise.all([
    read(supabase.from("services").select("*").order("display_order")),
    read(supabase.from("categories").select("id, name").order("display_order")),
  ]);
  return { services, categories };
}

export async function saveService(services, { id, name, description, deliverables, category_id, link_label, link_url, status }) {
  const old = services.find((service) => service.id === id);
  const values = {
    name: name.trim(),
    description: clean(description),
    deliverables,
    category_id: Number(category_id) || null,
    link_label: clean(link_label),
    link_url: clean(link_url),
    status,
  };
  if (old?.name !== values.name) values.title_lines = inLines(values.name);
  if (old) return updateRow("services", id, values);
  return insertRow("services", { ...values, slug: makeSlug(name), display_order: services.length });
}

export const sortServices = (services) => saveOrder("services", services);

export const deleteService = (id) => deleteRow("services", id);
