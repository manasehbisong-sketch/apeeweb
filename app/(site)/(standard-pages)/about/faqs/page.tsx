// app/(standard-pages)/about/faqs/page.tsx

import FAQs from "@/components/standard-pages/FAQs";
import type { FAQ } from "@/components/standard-pages/FAQs";
import { createClient } from "@/lib/supabase/server";

export const revalidate = 60;

type FAQRow = {
  category: string;
  question: string;
  answer: string;
  links: { label: string; href: string }[];
  display_order: number;
};

async function getFAQs(): Promise<FAQ[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("faqs")
    .select("category, question, answer, links, display_order")
    .eq("published", true)
    .order("category", { ascending: true })
    .order("display_order", { ascending: true });

  if (error) {
    console.error("Error fetching FAQs:", error);
    return [];
  }

  return ((data ?? []) as FAQRow[]).map((row) => ({
    category: row.category,
    question: row.question,
    answer: row.answer,
    links: Array.isArray(row.links) && row.links.length ? row.links : undefined,
  }));
}

export default async function FAQsPage() {
  const faqs = await getFAQs();

  return <FAQs faqs={faqs} />;
}
