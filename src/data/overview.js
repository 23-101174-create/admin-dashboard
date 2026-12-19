import supabase from "./supabase";
import { getUnread } from "./messages";

async function read(request) {
  const { data, error } = await request;
  if (error) throw error;
  return data;
}

async function total(table) {
  const { count, error } = await supabase.from(table).select("id", { count: "exact", head: true });
  if (error) throw error;
  return count;
}

async function getOverview() {
  const [categories, projects, skills, tools, services, unread] = await Promise.all([
    read(supabase.from("categories").select("id, name").order("display_order")),
    read(
      supabase
        .from("projects")
        .select("id, title, slug, category_id, thumbnail_url, is_featured, updated_at")
        .order("display_order"),
    ),
    total("skills"),
    total("tools"),
    total("services"),
    getUnread(3),
  ]);

  const names = Object.fromEntries(categories.map((category) => [category.id, category.name]));

  return {
    projects: projects.length,
    featured: projects.filter((project) => project.is_featured).length,
    categories: categories.map((category) => ({
      ...category,
      projects: projects.filter((project) => project.category_id === category.id),
    })),
    totals: [
      { name: "Categories", count: categories.length, path: "/categories" },
      { name: "Skills", count: skills, path: "/skills" },
      { name: "Tools", count: tools, path: "/skills" },
      { name: "Services", count: services, path: "/services" },
    ],
    recent: [...projects]
      .sort((a, b) => new Date(b.updated_at) - new Date(a.updated_at))
      .slice(0, 4)
      .map((project) => ({ ...project, category: names[project.category_id] })),
    unread,
  };
}

export default getOverview;
