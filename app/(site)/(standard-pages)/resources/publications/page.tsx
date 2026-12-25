// app/(standard-pages)/resources/publications/page.tsx

import ResourceListing from "@/components/standard-pages/ResourceListing";
import type { ResourceListingItem } from "@/components/standard-pages/ResourceListingTypes";
import { createClient } from "@/lib/supabase/server";

export const revalidate = 60;

const KIND_SEGMENT = "publications";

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
  highlight: string | null;
  featured: boolean;
  content_type: "pdf" | "tiptap";
};

async function getPublications(): Promise<ResourceListingItem[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("resources")
    .select(
      "slug, title, description, href, cover_image, published_at, author, file_size, page_count, tags, highlight, featured, content_type",
    )
    .eq("kind", "publication")
    .order("published_at", { ascending: false, nullsFirst: false });

  if (error) {
    console.error("Error fetching publications:", error);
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
    highlight: row.highlight ?? undefined,
    featured: row.featured,
  }));
}

export default async function PublicationsListingPage() {
  const publications = await getPublications();

  return (
    <ResourceListing
      items={publications}
      config={{
        layout: "list",
        featuredLabel: "Featured Publication",
        hero: {
          image:
            "/fieldwork/31.jpeg",
          eyebrow: "Resources",
          title: "Publications",
          description:
            "Reports, research articles, and downloadable documents from APEE's peacebuilding work across Cameroon.",
          breadcrumbs: [
            { label: "Resources", href: "/resources" },
            { label: "Publications" },
          ],
        },
        intro: {
          eyebrow: "All Publications",
          heading: "Browse our document library",
          description:
            "Download free reports, research, and toolkits from our work.",
        },
        filter: { mode: "years" },
        searchPlaceholder: "Search publications...",
        emptyTitle: "No publications found",
        emptyDescription: "Try a different search term or clear the filter.",
        cta: {
          eyebrow: "Contribute",
          title: "Have research worth sharing?",
          description:
            "We collaborate with researchers, educators, and partner organizations on peacebuilding publications. If you'd like to contribute, get in touch.",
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
