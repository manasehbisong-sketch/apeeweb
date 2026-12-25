// app/(standard-pages)/programs/[slug]/page.tsx

import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { MapPin, ArrowLeft, Clock } from "lucide-react";
import PageCTA from "@/components/standard-pages/PageCTA";
import TiptapRenderer from "@/components/standard-pages/TiptapRenderer";
import { createClient } from "@/lib/supabase/server";
import "@/components/standard-pages/tiptap-content.css";

export const revalidate = 60;

/* ================= TYPES ================= */
interface Program {
  id: string;
  slug: string;
  title: string;
  summary: string;
  image: string | null;
  location: string | null;
  status: string;
  category: string | null;
  badge: string | null;
  highlight: string | null;
  body: string | null;
  published: boolean;
  recruiting: boolean;
  display_order: number;
}

/* ================= METADATA ================= */
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const supabase = await createClient();

  const { data } = await supabase
    .from("programs")
    .select("title, summary, image")
    .eq("slug", slug)
    .eq("published", true)
    .single();

  if (!data) return { title: "Program not found" };

  return {
    title: data.title,
    description: data.summary,
    openGraph: {
      title: data.title,
      description: data.summary,
      images: data.image ? [data.image] : undefined,
      type: "article",
    },
    twitter: {
      card: "summary_large_image",
      title: data.title,
      description: data.summary,
      images: data.image ? [data.image] : undefined,
    },
  };
}

/* ================= FETCH ================= */
async function getProgram(slug: string): Promise<Program | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("programs")
    .select(
      "id, slug, title, summary, image, location, status, category, badge, highlight, body, published, recruiting, display_order",
    )
    .eq("slug", slug)
    .eq("published", true)
    .single();

  if (error || !data) {
    if (error && error.code !== "PGRST116") {
      console.error("Error fetching program:", error);
    }
    return null;
  }
  return data as Program;
}

/* ================= PAGE ================= */
export default async function ProgramDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const program = await getProgram(slug);

  if (!program) notFound();

  return (
    <div className="bg-white">
      {/* ===== Hero ===== */}
      <section className="relative">
        <div className="relative h-[240px] md:h-[340px] w-full overflow-hidden bg-gradient-to-br from-[#0b4da2] to-[#083b7c]">
          {program.image && (
            <>
              <Image
                src={program.image}
                alt={program.title}
                fill
                sizes="100vw"
                priority
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0a2d5e]/95 via-[#0b4da2]/55 to-[#0b4da2]/20" />
            </>
          )}
        </div>

        <div className="max-w-[760px] mx-auto px-6 md:px-10 -mt-28 md:-mt-36 relative">
          <div className="bg-white rounded-2xl border border-[#e6e9ef] shadow-[0_16px_40px_rgba(11,77,162,0.12)] p-6 md:p-10">
            {/* Breadcrumbs */}
            <nav className="flex items-center gap-2 text-xs text-[#8892a3] mb-4 flex-wrap">
              <Link href="/projects" className="hover:text-[#0b4da2]">
                Projects
              </Link>
            </nav>

            {/* Badge + status */}
            <div className="flex flex-wrap items-center gap-2 mb-4">
              {program.badge && (
                <span className="inline-flex items-center text-[0.62rem] font-bold uppercase tracking-[0.12em] text-[#0b4da2] bg-[#e8f0fb] px-2.5 py-1 rounded-full">
                  {program.badge}
                </span>
              )}
              {program.category && (
                <span className="inline-flex items-center text-[0.62rem] font-bold uppercase tracking-[0.12em] text-[#6b7686] bg-[#f7f9fc] border border-[#e6e9ef] px-2.5 py-1 rounded-full">
                  {program.category}
                </span>
              )}
              <StatusPill
                status={program.status}
                recruiting={program.recruiting}
              />
            </div>

            <h1 className="text-2xl md:text-3xl lg:text-[2.25rem] font-extrabold text-[#1a1a1a] tracking-tight leading-[1.15] mb-4">
              {program.title}
            </h1>

            <p className="text-[1rem] md:text-[1.05rem] text-[#6b7686] leading-relaxed mb-6">
              {program.summary}
            </p>

            {/* Meta */}
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[0.82rem] text-[#8892a3] pb-6 border-b border-[#eef1f6]">
              {program.location && (
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5" />
                  {program.location}
                </span>
              )}
              {program.status && (
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5" />
                  {program.status}
                </span>
              )}
            </div>

            {/* Highlight */}
            {program.highlight && (
              <div className="mt-6 pl-4 border-l-2 border-[#0b4da2]">
                <p className="text-[0.92rem] text-[#3a4150] leading-relaxed italic">
                  {program.highlight}
                </p>
              </div>
            )}

            {/* Recruiting CTA */}
            {program.recruiting && (
              <div className="mt-8">
                <Link
                  href={`/internship/apply/volunteer?program=${program.slug}`}
                  className="inline-flex items-center gap-2 bg-[#0b4da2] text-white font-bold text-[0.92rem] px-6 py-3 rounded-full no-underline shadow-[0_8px_20px_rgba(11,77,162,0.25)] transition-all duration-200 hover:bg-[#083b7c] hover:-translate-y-0.5"
                >
                  Volunteer for this program
                </Link>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ===== Body ===== */}
      {program.body && (
        <section className="py-12 md:py-16">
          <div className="max-w-[760px] mx-auto px-6 md:px-10">
            <TiptapRenderer content={program.body} />
          </div>
        </section>
      )}

      {/* ===== Back ===== */}
      <section className="pb-16">
        <div className="max-w-[760px] mx-auto px-6 md:px-10">
          <div className="pt-6 border-t border-[#eef1f6]">
            <Link
              href="/projects"
              className="inline-flex items-center gap-2 text-sm font-medium text-[#0b4da2] hover:text-[#083b7c] transition-colors"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Projects
            </Link>
          </div>
        </div>
      </section>

      <PageCTA
        eyebrow="Get Involved"
        title="Be part of the work."
        description="Whether you volunteer, partner, or support — there's a place for you in APEE's mission."
        buttons={[
          {
            label: "Volunteer With Us",
            href: "/get-involved/volunteer",
            variant: "primary",
          },
          { label: "Support Our Work", href: "/donate", variant: "secondary" },
        ]}
      />
    </div>
  );
}

/* ================= Status pill ================= */
function StatusPill({
  status,
  recruiting,
}: {
  status: string;
  recruiting: boolean;
}) {
  const styles: Record<string, string> = {
    Active: "bg-emerald-50 text-emerald-700 border-emerald-200",
    Completed: "bg-slate-100 text-slate-600 border-slate-200",
    Planned: "bg-amber-50 text-amber-700 border-amber-200",
    Paused: "bg-rose-50 text-rose-700 border-rose-200",
  };
  const cls = styles[status] ?? "bg-slate-100 text-slate-600 border-slate-200";

  return (
    <span
      className={`inline-flex items-center gap-1.5 text-[0.62rem] font-bold uppercase tracking-[0.12em] px-2.5 py-1 rounded-full border ${cls}`}
    >
      {recruiting && status === "Active" && (
        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
      )}
      {status}
    </span>
  );
}
