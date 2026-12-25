// app/(standard-pages)/resources/page.tsx

import ResourcesHub, {
  type HubResourceItem,
} from "@/components/standard-pages/ResourcesHub";
import { createClient } from "@/lib/supabase/server";

export const revalidate = 60;

/* Maps DB `kind` (singular) to the URL segment (plural) used by
 * the /resources/[kind]/[slug] detail route. */
const KIND_SEGMENT: Record<string, string> = {
  publication: "publications",
  blog: "blog",
  policy_brief: "policy-briefs",
  newsletter: "newsletter",
  strategic_plan: "strategic-plan",
  annual_report: "annual-reports",
  constitution: "constitution",
};

type ResourceRow = {
  slug: string;
  kind: string;
  title: string;
  description: string;
  href: string;
  cover_image: string | null;
  published_at: string | null;
  author: string | null;
  file_size: string | null;
  tags: string[];
  highlight: string | null;
  content_type: "pdf" | "tiptap";
};

async function getResourceHubItems(): Promise<HubResourceItem[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("resources")
    .select(
      "slug, kind, title, description, href, cover_image, published_at, author, file_size, tags, highlight, content_type",
    )
    .order("published_at", { ascending: false, nullsFirst: false });

  if (error) {
    console.error("Error fetching resources:", error);
    return [];
  }

  return ((data ?? []) as ResourceRow[]).map((row) => {
    const segment = KIND_SEGMENT[row.kind] ?? row.kind;
    const href =
      row.content_type === "tiptap"
        ? `/resources/${segment}/${row.slug}`
        : row.href;

    return {
      id: row.slug,
      kind: row.kind,
      title: row.title,
      description: row.description,
      href,
      contentType: row.content_type,
      coverImage: row.cover_image ?? undefined,
      publishedAt: row.published_at ?? undefined,
      author: row.author ?? undefined,
      fileSize: row.file_size ?? undefined,
      tags: row.tags.length ? row.tags : undefined,
      highlight: row.highlight ?? undefined,
    };
  });
}

export default async function ResourcesPage() {
  const items = await getResourceHubItems();

  return <ResourcesHub items={items} />;
}
