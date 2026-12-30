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
import type {
  HeroSlide,
  Stat,
  Program,
  Partner,
  Article,
  ImpactAbout,
  FinalCta,
} from "@/lib/types/home";

// TEMP: bypass ISR while debugging. Restore `revalidate = 60` and remove this once sections render.
export const dynamic = "force-dynamic";
// export const revalidate = 60;

export default async function HomePage() {
  const supabase = await createClient();

  const [
    heroRes,
    statsRes,
    programsRes,
    partnersRes,
    newsRes,
    impactAboutRes,
    finalCtaRes,
  ] = await Promise.all([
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

    // NOTE: programs column is `summary`, not `description`
    supabase
      .from("programs")
      .select("id, slug, title, summary, location, status, badge, category")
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

    supabase
      .from("impact_about")
      .select("id, title, description, image, highlights")
      .eq("published", true)
      .maybeSingle(),

    supabase
      .from("final_cta")
      .select("id, title, description, cta_label, cta_href")
      .eq("published", true)
      .maybeSingle(),
  ]);

  const heroSlides = ((heroRes.data ?? []) as HeroSlide[])
    .filter((slide) => isDisplayableCopy(slide.title))
    .map((slide) => ({
      ...slide,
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
    (stat) => isDisplayableCopy(stat.label) && isDisplayableCopy(stat.value),
  );

  // DB `summary` -> component `description`
  const programs = (
    (programsRes.data ?? []) as unknown as Array<
      Program & { summary?: string | null }
    >
  )
    .filter((program) => isDisplayableCopy(program.title))
    .map((program) => ({
      ...program,
      description: isDisplayableCopy(program.summary) ? program.summary : null,
      location: isDisplayableCopy(program.location) ? program.location : null,
      status: isDisplayableCopy(program.status) ? program.status : "",
      badge: isDisplayableCopy(program.badge) ? program.badge : null,
      category: isDisplayableCopy(program.category) ? program.category : null,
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

  const impactAbout =
    impactAboutRes.data && isDisplayableCopy(impactAboutRes.data.title)
      ? (impactAboutRes.data as ImpactAbout)
      : null;

  const finalCta =
    finalCtaRes.data && isDisplayableCopy(finalCtaRes.data.title)
      ? (finalCtaRes.data as FinalCta)
      : null;

  /* ---------- TEMP DIAGNOSTICS — remove once everything renders ---------- */
  console.log("[home] counts", {
    raw: {
      hero: heroRes.data?.length,
      stats: statsRes.data?.length,
      programs: programsRes.data?.length,
      partners: partnersRes.data?.length,
      news: newsRes.data?.length,
    },
    filtered: {
      hero: heroSlides.length,
      stats: stats.length,
      programs: programs.length,
      partners: partners.length,
      articles: articles.length,
    },
    errs: {
      hero: heroRes.error?.message,
      stats: statsRes.error?.message,
      programs: programsRes.error?.message,
      partners: partnersRes.error?.message,
      news: newsRes.error?.message,
    },
  });

  const s = statsRes.data?.[0];
  if (s) {
    console.log("[home] stats row", s, {
      label: isDisplayableCopy(s.label),
      value: isDisplayableCopy(s.value),
    });
  }

  const p = programsRes.data?.[0];
  if (p) {
    console.log("[home] program row", p, {
      title: isDisplayableCopy(p.title),
      summary: isDisplayableCopy(p.summary),
    });
  }
  /* ---------- END TEMP DIAGNOSTICS ---------- */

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
