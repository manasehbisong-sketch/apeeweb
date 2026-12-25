// app/(standard-pages)/resources/policy-briefs/page.tsx

import ResourceListing from "@/components/standard-pages/ResourceListing";
import type { ResourceListingItem } from "@/components/standard-pages/ResourceListingTypes";
import { createClient } from "@/lib/supabase/server";

export const revalidate = 60;

const KIND_SEGMENT = "policy-briefs";

type ResourceRow = {
  slug: string;
  title: string;
  description: string;
  href: string;
  cover_image: string | null;
  published_at: string | null;
  author: string | null;
  file_size: string | null;
  page_count: number | null;
  tags: string[];
  chips: string[];
  highlight: string | null;
  featured: boolean;
  content_type: "pdf" | "tiptap";
};

async function getPolicyBriefs(): Promise<ResourceListingItem[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("resources")
    .select(
      "slug, title, description, href, cover_image, published_at, author, file_size, page_count, tags, chips, highlight, featured, content_type",
    )
    .eq("kind", "policy_brief")
    .order("published_at", { ascending: false, nullsFirst: false });

  if (error) {
    console.error("Error fetching policy briefs:", error);
    return [];
  }

  return ((data ?? []) as ResourceRow[]).map((row) => ({
    id: row.slug,
    title: row.title,
    description: row.description,
    href:
      row.content_type === "tiptap"
        ? `/resources/${KIND_SEGMENT}/${row.slug}`
        : row.href,
    contentType: row.content_type,
    coverImage: row.cover_image ?? undefined,
    publishedAt: row.published_at ?? undefined,
    author: row.author ?? undefined,
    fileSize: row.file_size ?? undefined,
    pageCount: row.page_count ?? undefined,
    tags: row.tags.length ? row.tags : undefined,
    chips: row.chips.length ? row.chips : undefined,
    highlight: row.highlight ?? undefined,
    featured: row.featured,
  }));
}

export default async function PolicyBriefsListingPage() {
  const briefs = await getPolicyBriefs();

  return (
    <ResourceListing
      items={briefs}
      config={{
        layout: "list",
        featuredLabel: "Featured Brief",
        hero: {
          image:
            "/fieldwork/30.jpeg",
          eyebrow: "Resources",
          title: "Policy Briefs",
          description:
            "Insights and recommendations informed by our work on SDG 4 (Quality Education) and SDG 16 (Peace, Justice and Strong Institutions).",
          breadcrumbs: [
            { label: "Resources", href: "/resources" },
            { label: "Policy Briefs" },
          ],
        },
        intro: {
          eyebrow: "All Policy Briefs",
          heading: "Analysis and recommendations",
          description:
            "Each brief distills our field experience into clear, actionable policy recommendations.",
        },
        filter: { mode: "topics" },
        searchPlaceholder: "Search briefs...",
        emptyTitle: "No policy briefs found",
        emptyDescription: "Try a different search term or clear the filter.",
        cta: {
          eyebrow: "Contribute",
          title: "Working on a policy issue we should cover?",
          description:
            "We collaborate with researchers, educators, and policy actors on peacebuilding briefs. If you have a topic to propose, reach out.",
          buttons: [
            { label: "Contact Us", href: "/contact", variant: "primary" },
            {
              label: "Explore Resources",
              href: "/resources",
              variant: "secondary",
            },
          ],
        },
      }}
    />
  );
}
