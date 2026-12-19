import supabase from "./supabase";
import { deleteRow, placeRow, read, saveOrder } from "./table";
import { removeFiles } from "./storage";
import { clean } from "./text";

const card = "id, title, slug, short_description, category_id, status, is_featured, thumbnail_url, display_order, updated_at";

const getCategories = () => read(supabase.from("categories").select("id, name").order("display_order"));

export async function getProjects() {
  const [projects, categories] = await Promise.all([
    read(supabase.from("projects").select(card).order("display_order")),
    getCategories(),
  ]);
  return { projects, categories };
}

export async function getProject(slug) {
  const project = await read(
    supabase
      .from("projects")
      .select("*, categories(name), project_images(*), project_tools(tool_id, tools(name))")
      .eq("slug", slug)
      .order("display_order", { referencedTable: "project_images" })
      .maybeSingle(),
  );
  if (!project) return null;
  const { categories, project_images, project_tools, ...rest } = project;
  return { ...rest, category: categories?.name, images: project_images, tools: project_tools };
}

export async function getFormData(slug) {
  const [project, categories, tools, projects] = await Promise.all([
    slug ? getProject(slug) : null,
    getCategories(),
    read(supabase.from("tools").select("id, name").order("display_order")),
    read(supabase.from("projects").select("id, slug, display_order").order("display_order")),
  ]);
  return { project, categories, tools, projects };
}

export async function saveProject(projects, values, images, tools) {
  const title = values.title.trim();
  const project = {
    id: values.id || null,
    title,
    slug: values.slug,
    category_id: Number(values.category_id),
    short_description: clean(values.short_description),
    role: clean(values.role),
    target_audience: clean(values.target_audience),
    status: values.status,
    is_featured: values.is_featured,
    live_url: clean(values.live_url),
    github_url: clean(values.github_url),
    external_url: clean(values.external_url),
  };
  const pictures = images.map(({ id, image_url, storage_path, caption, width, height, is_cover }) => ({
    id: id || null,
    image_url,
    storage_path,
    caption: clean(caption),
    alt_text: clean(caption) ? `${title}: ${caption.trim()}` : title,
    width,
    height,
    is_cover,
  }));
  const id = await read(supabase.rpc("save_project", { project, images: pictures, tools }));
  const row = projects.find((other) => other.id === id) || { id, display_order: projects.length };
  await saveOrder("projects", placeRow(projects, row, values.place));
}

export async function removeUnused(paths) {
  const own = paths.filter(Boolean);
  if (!own.length) return;
  const used = await read(supabase.from("project_images").select("storage_path").in("storage_path", own));
  const kept = used.map((image) => image.storage_path);
  await removeFiles(own.filter((path) => !kept.includes(path)));
}

export async function deleteProject(id) {
  const images = await read(supabase.from("project_images").select("storage_path").eq("project_id", id));
  await deleteRow("projects", id);
  await removeUnused(images.map((image) => image.storage_path));
}
