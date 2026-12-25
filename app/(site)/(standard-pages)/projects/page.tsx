// app/(standard-pages)/projects/page.tsx

import Projects from "@/components/standard-pages/Projects";
import type { Project } from "@/components/standard-pages/Projects";
import { createClient } from "@/lib/supabase/server";

export const revalidate = 60;

type ProgramRow = {
  slug: string;
  title: string;
  summary: string;
  image: string | null;
  location: string | null;
  status: string;
  category: string | null;
  badge: string | null;
  highlight: string | null;
  display_order: number;
};

async function getProjects(): Promise<Project[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("programs")
    .select(
      "slug, title, summary, image, location, status, category, badge, highlight, display_order",
    )
    .eq("published", true)
    .order("display_order", { ascending: true })
    .order("title", { ascending: true });

  if (error) {
    console.error("Error fetching projects:", error);
    return [];
  }

  return ((data ?? []) as ProgramRow[]).map((row) => ({
    slug: row.slug,
    title: row.title,
    summary: row.summary,
    image: row.image ?? "",
    location: row.location ?? "",
    status: (row.status as Project["status"]) ?? "Active",
    category: (row.category as Project["category"]) ?? "Campaign",
    badge: row.badge ?? undefined,
    highlight: row.highlight ?? undefined,
  }));
}

export default async function ProjectsPage() {
  const projects = await getProjects();

  return <Projects projects={projects} />;
}
