// app/(site)/(standard-pages)/about/partners/page.tsx

import Partners from "@/components/standard-pages/Partners";
import type { Partner } from "@/components/standard-pages/Partners";
import { createClient } from "@/lib/supabase/server";

export const revalidate = 60;

type PartnerRow = {
  id: string;
  name: string;
  short: string | null;
  logo_url: string | null;
  website_url: string | null;
};

async function getPartners(): Promise<Partner[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("partners")
    .select("id, name, short, logo_url, website_url")
    .eq("published", true)
    .order("display_order", { ascending: true })
    .order("name", { ascending: true });

  if (error) {
    console.error("Error fetching partners:", error);
    return [];
  }

  return ((data ?? []) as PartnerRow[]).map((row) => ({
    id: row.id,
    name: row.name,
    short: row.short ?? undefined,
    logoUrl: row.logo_url ?? undefined,
    websiteUrl: row.website_url ?? undefined,
  }));
}

export default async function PartnersPage() {
  const partners = await getPartners();
  return <Partners partners={partners} />;
}
