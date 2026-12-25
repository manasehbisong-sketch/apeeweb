// app/(standard-pages)/resources/constitution/page.tsx

import ResourceListing from "@/components/standard-pages/ResourceListing";
import type { ResourceListingItem } from "@/components/standard-pages/ResourceListingTypes";
import { createClient } from "@/lib/supabase/server";

export const revalidate = 60;

const KIND_SEGMENT = "constitution";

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

async function getConstitution(): Promise<ResourceListingItem[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("resources")
    .select(
      "slug, title, description, href, cover_image, published_at, author, file_size, page_count, tags, highlight, featured, content_type",
    )
    .eq("kind", "constitution")
    .order("published_at", { ascending: false, nullsFirst: false });

  if (error) {
    console.error("Error fetching constitution:", error);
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

export default async function ConstitutionPage() {
  const constitution = await getConstitution();

  return (
    <ResourceListing
      items={constitution}
      config={{
        layout: "list",
        alwaysShowFeatured: true,
        hideSearch: true,
        featuredLabel: "Legal Document",
        hero: {
          image:
            "/fieldwork/29.jpeg",
          eyebrow: "Resources",
          title: "Our Constitution",
          description:
            "The governing document that defines APEE's structure, values, and operating principles — and our formal registration with the Government of Cameroon.",
          breadcrumbs: [
            { label: "Resources", href: "/resources" },
            { label: "Our Constitution" },
          ],
        },
        intro: {
          eyebrow: "Official Record",
          heading: "Accountable by design, transparent by default.",
          description:
            "Every APEE program, partnership, and policy traces back to this document. It is our commitment to responsible governance and to the communities we serve.",
        },
        filter: { mode: "none" },
        emptyTitle: "Constitution coming soon",
        emptyDescription:
          "The governing document is being finalized and will be published here.",
        cta: {
          eyebrow: "Questions?",
          title: "Want to learn more about our governance?",
          description:
            "For questions about our constitution, registration, or governance structure, reach out to our team — we're happy to share more.",
          buttons: [
            { label: "Contact Us", href: "/contact", variant: "primary" },
            { label: "About APEE", href: "/about", variant: "secondary" },
          ],
        },
      }}
    />
  );
}
