// app/(standard-pages)/resources/strategic-plan/page.tsx

import ResourceListing from "@/components/standard-pages/ResourceListing";
import type { ResourceListingItem } from "@/components/standard-pages/ResourceListingTypes";
import { createClient } from "@/lib/supabase/server";

export const revalidate = 60;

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
};

async function getStrategicPlans(): Promise<ResourceListingItem[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("resources")
    .select(
      "slug, title, description, href, cover_image, published_at, author, file_size, page_count, tags, highlight, featured",
    )
    .eq("kind", "strategic_plan")
    .order("published_at", { ascending: false, nullsFirst: false });

  if (error) {
    console.error("Error fetching strategic plans:", error);
    return [];
  }

  return ((data ?? []) as ResourceRow[]).map((row) => ({
    id: row.slug,
    title: row.title,
    description: row.description,
    href: row.href,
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

export default async function StrategicPlanPage() {
  const plans = await getStrategicPlans();

  return (
    <ResourceListing
      items={plans}
      config={{
        layout: "list",
        alwaysShowFeatured: true,
        featuredLabel: "Current Plan",
        hero: {
          image:
            "/fieldwork/32.jpeg",
          eyebrow: "Resources",
          title: "Strategic Plan",
          description:
            "Our multi-year roadmap for peace education, youth empowerment, and community development — the strategy that guides every APEE initiative.",
          breadcrumbs: [
            { label: "Resources", href: "/resources" },
            { label: "Strategic Plan" },
          ],
        },
        intro: {
          eyebrow: "Current Plan",
          heading: "Where APEE is going, and how we'll get there.",
          description:
            "Four strategic pillars, measurable goals, and the investments required to scale our work nationally.",
        },
        filter: { mode: "none" },
        searchPlaceholder: "",
        emptyTitle: "Strategy coming soon",
        emptyDescription:
          "Our strategic plan is being finalized and will be published here.",
        cta: {
          eyebrow: "Partner With Us",
          title: "Help us deliver this plan.",
          description:
            "Scaling peace education nationally requires partners, volunteers, and funding. If our strategy resonates with you, let's talk.",
          buttons: [
            {
              label: "Partner With Us",
              href: "/get-involved/partner",
              variant: "primary",
            },
            {
              label: "Support Our Work",
              href: "/donate",
              variant: "secondary",
            },
          ],
        },
      }}
    />
  );
}
