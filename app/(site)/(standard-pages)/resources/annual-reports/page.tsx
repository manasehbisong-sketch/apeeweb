// app/(standard-pages)/resources/annual-reports/page.tsx

import ResourceListing from "@/components/standard-pages/ResourceListing";
import type { ResourceListingItem } from "@/components/standard-pages/ResourceListingTypes";
import { createClient } from "@/lib/supabase/server";

export const revalidate = 60;

const KIND_SEGMENT = "annual-reports";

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

async function getAnnualReports(): Promise<ResourceListingItem[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("resources")
    .select(
      "slug, title, description, href, cover_image, published_at, author, file_size, page_count, tags, highlight, featured, content_type",
    )
    .eq("kind", "annual_report")
    .order("published_at", { ascending: false, nullsFirst: false });

  if (error) {
    console.error("Error fetching annual reports:", error);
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

export default async function AnnualReportsPage() {
  const reports = await getAnnualReports();

  return (
    <ResourceListing
      items={reports}
      config={{
        layout: "list",
        featuredLabel: "Latest Report",
        hero: {
          image:
            "/fieldwork/27.jpeg",
          eyebrow: "Resources",
          title: "Annual Reports",
          description:
            "Yearly reflections on our impact, growth, and lessons learned — with transparent financials and detailed campaign breakdowns.",
          breadcrumbs: [
            { label: "Resources", href: "/resources" },
            { label: "Annual Reports" },
          ],
        },
        intro: {
          eyebrow: "Archive",
          heading: "Every year, on the record.",
          description:
            "Transparency is a core value. Every annual report is a full accounting of what we did, who we reached, and where your support went.",
        },
        filter: { mode: "years" },
        searchPlaceholder: "Search reports...",
        emptyTitle: "No reports found",
        emptyDescription: "Try a different search term or clear the filter.",
        cta: {
          eyebrow: "Support Our Work",
          title: "Every year, our impact grows.",
          description:
            "Your support fuels the campaigns, peace clubs, and scholarships that show up in these reports. Help us make 2025 the biggest year yet.",
          buttons: [
            { label: "Support Us", href: "/donate", variant: "primary" },
            { label: "Contact Us", href: "/contact", variant: "secondary" },
          ],
        },
      }}
    />
  );
}
