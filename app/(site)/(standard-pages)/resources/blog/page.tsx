// app/(standard-pages)/resources/blog/page.tsx

import ResourceListing from "@/components/standard-pages/ResourceListing";
import type { ResourceListingItem } from "@/components/standard-pages/ResourceListingTypes";
import { createClient } from "@/lib/supabase/server";

export const revalidate = 60;

const KIND_SEGMENT = "blog";

type ResourceRow = {
  slug: string;
  title: string;
  description: string;
  href: string;
  cover_image: string | null;
  published_at: string | null;
  author: string | null;
  read_time: number | null;
  tags: string[];
  highlight: string | null;
  bullets: string[];
  featured: boolean;
  content_type: "pdf" | "tiptap";
};

async function getBlogPosts(): Promise<ResourceListingItem[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("resources")
    .select(
      "slug, title, description, href, cover_image, published_at, author, read_time, tags, highlight, bullets, featured, content_type",
    )
    .eq("kind", "blog")
    .order("published_at", { ascending: false, nullsFirst: false });

  if (error) {
    console.error("Error fetching blog posts:", error);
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
    readTime: row.read_time ?? undefined,
    tags: row.tags.length ? row.tags : undefined,
    highlight: row.highlight ?? undefined,
    bullets: row.bullets.length ? row.bullets : undefined,
    featured: row.featured,
  }));
}

export default async function BlogListingPage() {
  const posts = await getBlogPosts();

  return (
    <ResourceListing
      items={posts}
      config={{
        layout: "grid",
        featuredLabel: "Featured Story",
        hero: {
          image:
            "/fieldwork/28.jpeg",
          eyebrow: "Resources",
          title: "Blog",
          description:
            "Field stories, reflections, and updates from APEE's campaigns, peace clubs, and community work across Cameroon.",
          breadcrumbs: [
            { label: "Resources", href: "/resources" },
            { label: "Blog" },
          ],
        },
        intro: {
          eyebrow: "All Stories",
          heading: "More from the field",
        },
        filter: { mode: "tags" },
        searchPlaceholder: "Search posts...",
        emptyTitle: "No posts found",
        emptyDescription: "Try a different search term or clear the filter.",
        cta: {
          eyebrow: "Share Your Story",
          title: "Have a story worth telling?",
          description:
            "We're always looking for contributors — field stories, reflections, or reports from partner schools and volunteers.",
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
