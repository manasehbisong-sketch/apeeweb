// app/(site)/page.tsx
import Hero from "@/components/home-sections/Hero";
import ImpactStats from "@/components/home-sections/ImpactStats";
import FlagshipProjects from "@/components/home-sections/FlagshipProjects";
import KnowAboutImpact from "@/components/home-sections/KnowAboutImpact";
import PartnerLogos from "@/components/home-sections/PartnerLogos";
import LatestNews from "@/components/home-sections/LatestNews";
import FinalCTA from "@/components/home-sections/FinalCTA";
import { createClient } from "@/lib/supabase/server";
import { isDisplayableCopy } from "@/lib/public-copy";
import { fieldPhoto } from "@/lib/field-photos";
import type {
  HeroSlide,
  Stat,
  Program,
  Partner,
  Article,
} from "@/lib/types/home";

export const revalidate = 60;

export default async function HomePage() {
  const supabase = await createClient();

  const [heroRes, statsRes, programsRes, partnersRes, newsRes] =
    await Promise.all([
      supabase
        .from("hero_slides")
        .select(
          "id, eyebrow, title, description, image, cta_label, cta_href, cta_secondary_label, cta_secondary_href",
        )
        .eq("published", true)
        .order("display_order", { ascending: true }),

      supabase
        .from("stats")
        .select("id, label, value, display_order")
        .eq("published", true)
        .order("display_order", { ascending: true }),

      supabase
        .from("programs")
        .select(
          "id, slug, title, description, location, status, badge, category",
        )
        .eq("published", true)
        .order("display_order", { ascending: true })
        .limit(3),

      supabase
        .from("partners")
        .select("id, name, logo_url")
        .eq("published", true)
        .order("display_order", { ascending: true }),

      supabase
        .from("resources")
        .select(
          "id, slug, title, description, cover_image, published_at, read_time, author",
        )
        .eq("kind", "blog")
        .order("published_at", { ascending: false })
        .limit(3),
    ]);

  const heroSlides = ((heroRes.data ?? []) as HeroSlide[])
    .filter((slide) => isDisplayableCopy(slide.title))
    .map((slide, index) => ({
      ...slide,
      image: fieldPhoto(index).src,
      eyebrow: isDisplayableCopy(slide.eyebrow) ? slide.eyebrow : "",
      description: isDisplayableCopy(slide.description)
        ? slide.description
        : "",
      cta_label: isDisplayableCopy(slide.cta_label) ? slide.cta_label : "",
      cta_secondary_label: isDisplayableCopy(slide.cta_secondary_label)
        ? slide.cta_secondary_label
        : null,
    }));
  const stats = ((statsRes.data ?? []) as Stat[]).filter(
    (stat) =>
      isDisplayableCopy(stat.label) && isDisplayableCopy(stat.value),
  );
  const programs = ((programsRes.data ?? []) as Program[])
    .filter((program) => isDisplayableCopy(program.title))
    .map((program) => ({
      ...program,
      description: isDisplayableCopy(program.description)
        ? program.description
        : null,
      location: isDisplayableCopy(program.location)
        ? program.location
        : null,
      status: isDisplayableCopy(program.status) ? program.status : "",
      badge: isDisplayableCopy(program.badge) ? program.badge : null,
      category: isDisplayableCopy(program.category)
        ? program.category
        : null,
    }));
  const partners = ((partnersRes.data ?? []) as Partner[]).filter((partner) =>
    isDisplayableCopy(partner.name),
  );
  const articles = ((newsRes.data ?? []) as Article[])
    .filter((article) => isDisplayableCopy(article.title))
    .map((article) => ({
      ...article,
      description: isDisplayableCopy(article.description)
        ? article.description
        : "",
    }));

  return (
    <main className="apee-home">
      <Hero slides={heroSlides} />
      <ImpactStats stats={stats} />
      <FlagshipProjects programs={programs} />
      <KnowAboutImpact />
      <PartnerLogos partners={partners} />
      <LatestNews articles={articles} />
      <FinalCTA />
    </main>
  );
}
