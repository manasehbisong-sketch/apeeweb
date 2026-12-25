// app/(standard-pages)/resources/[kind]/[slug]/page.tsx

import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Clock, ArrowLeft, Download, FileText } from "lucide-react";
import PageCTA from "@/components/standard-pages/PageCTA";
import TiptapRenderer from "@/components/standard-pages/TiptapRenderer";
import { createClient } from "@/lib/supabase/server";
import "@/components/standard-pages/tiptap-content.css";

export const revalidate = 60;

/* ================= KIND ROUTE MAP ================= */
const KIND_ROUTES: Record<
  string,
  { label: string; segment: string; href: string }
> = {
  publication: {
    label: "Publications",
    segment: "publications",
    href: "/resources/publications",
  },
  blog: { label: "Blog", segment: "blog", href: "/resources/blog" },
  policy_brief: {
    label: "Policy Briefs",
    segment: "policy-briefs",
    href: "/resources/policy-briefs",
  },
  newsletter: {
    label: "Newsletter",
    segment: "newsletter",
    href: "/resources/newsletter",
  },
  strategic_plan: {
    label: "Strategic Plan",
    segment: "strategic-plan",
    href: "/resources/strategic-plan",
  },
  annual_report: {
    label: "Annual Reports",
    segment: "annual-reports",
    href: "/resources/annual-reports",
  },
  constitution: {
    label: "Our Constitution",
    segment: "constitution",
    href: "/resources/constitution",
  },
};

/* ================= TYPES ================= */
interface Resource {
  id: string;
  slug: string;
  kind: string;
  title: string;
  description: string;
  href: string;
  cover_image: string | null;
  published_at: string | null;
  author: string | null;
  file_size: string | null;
  page_count: number | null;
  read_time: number | null;
  tags: string[];
  chips: string[];
  bullets: string[];
  highlight: string | null;
  issue_number: number | null;
  featured: boolean;
  content_type: "pdf" | "tiptap";
  content: string | null;
}

/* ================= METADATA ================= */
export async function generateMetadata({
  params,
}: {
  params: Promise<{ kind: string; slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const supabase = await createClient();

  const { data } = await supabase
    .from("resources")
    .select("title, description, cover_image")
    .eq("slug", slug)
    .single();

  if (!data) return { title: "Not found" };

  return {
    title: data.title,
    description: data.description,
    openGraph: {
      title: data.title,
      description: data.description,
      images: data.cover_image ? [data.cover_image] : undefined,
      type: "article",
    },
    twitter: {
      card: "summary_large_image",
      title: data.title,
      description: data.description,
      images: data.cover_image ? [data.cover_image] : undefined,
    },
  };
}

/* ================= FETCH ================= */
async function getResource(slug: string): Promise<Resource | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("resources")
    .select(
      "id, slug, kind, title, description, href, cover_image, published_at, author, file_size, page_count, read_time, tags, chips, bullets, highlight, issue_number, featured, content_type, content",
    )
    .eq("slug", slug)
    .single();

  if (error || !data) {
    if (error) console.error("Error fetching resource:", error);
    return null;
  }
  return data as Resource;
}

/* ================= HELPERS ================= */
const formatDate = (iso?: string | null) =>
  iso
    ? new Date(iso).toLocaleDateString("en-GB", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "";

/* ================= PAGE ================= */
export default async function ResourceDetailPage({
  params,
}: {
  params: Promise<{ kind: string; slug: string }>;
}) {
  const { kind, slug } = await params;
  const resource = await getResource(slug);

  if (!resource) notFound();

  // Kind mismatch: URL kind doesn't match the actual resource kind
  const routeMeta = KIND_ROUTES[resource.kind];
  if (!routeMeta || routeMeta.segment !== kind) notFound();

  const isPdf = resource.content_type === "pdf";

  return (
    <div className="bg-white">
      {/* ===== Hero ===== */}
      <section className="relative">
        <div className="relative h-[240px] md:h-[340px] w-full overflow-hidden bg-gradient-to-br from-[#0b4da2] to-[#083b7c]">
          {resource.cover_image && (
            <>
              <Image
                src={resource.cover_image}
                alt={resource.title}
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
              <Link href="/resources" className="hover:text-[#0b4da2]">
                Resources
              </Link>
              <span>/</span>
              <Link href={routeMeta.href} className="hover:text-[#0b4da2]">
                {routeMeta.label}
              </Link>
            </nav>

            {/* Chips + tags */}
            {(resource.chips.length > 0 || resource.tags.length > 0) && (
              <div className="flex flex-wrap items-center gap-2 mb-4">
                {resource.chips.map((chip) => (
                  <span
                    key={chip}
                    className="inline-flex items-center text-[0.62rem] font-bold uppercase tracking-[0.12em] text-[#0b4da2] bg-[#e8f0fb] px-2.5 py-1 rounded-full"
                  >
                    {chip}
                  </span>
                ))}
                {resource.tags.slice(0, 3).map((tag) => (
                  <span
                    key={tag}
                    className="inline-flex items-center text-[0.62rem] font-bold uppercase tracking-[0.12em] text-[#6b7686] bg-[#f7f9fc] border border-[#e6e9ef] px-2.5 py-1 rounded-full"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}

            <h1 className="text-2xl md:text-3xl lg:text-[2.25rem] font-extrabold text-[#1a1a1a] tracking-tight leading-[1.15] mb-4">
              {resource.title}
            </h1>

            <p className="text-[1rem] md:text-[1.05rem] text-[#6b7686] leading-relaxed mb-6">
              {resource.description}
            </p>

            {/* Meta */}
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[0.82rem] text-[#8892a3] pb-6 border-b border-[#eef1f6]">
              {resource.author && (
                <span className="inline-flex items-center gap-1.5">
                  <span className="grid h-6 w-6 place-items-center rounded-full bg-[#e8f0fb] text-[0.6rem] font-bold text-[#0b4da2]">
                    {resource.author
                      .split(/\s+/)
                      .map((w) => w[0])
                      .slice(0, 2)
                      .join("")
                      .toUpperCase()}
                  </span>
                  {resource.author}
                </span>
              )}
              {resource.published_at && (
                <span>{formatDate(resource.published_at)}</span>
              )}
              {resource.read_time && (
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  {resource.read_time} min read
                </span>
              )}
              {resource.issue_number !== null && (
                <span>Issue #{resource.issue_number}</span>
              )}
              {resource.file_size && (
                <span className="inline-flex items-center gap-1">
                  <FileText className="h-3 w-3" />
                  PDF · {resource.file_size}
                  {resource.page_count && ` · ${resource.page_count} pages`}
                </span>
              )}
            </div>

            {/* Highlight quote */}
            {resource.highlight && (
              <div className="mt-6 pl-4 border-l-2 border-[#0b4da2]">
                <p className="text-[0.92rem] text-[#3a4150] leading-relaxed italic">
                  {resource.highlight}
                </p>
              </div>
            )}

            {/* Bullets */}
            {resource.bullets.length > 0 && (
              <ul className="mt-6 space-y-2">
                {resource.bullets.map((b, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-2.5 text-[0.9rem] text-[#3a4150] leading-relaxed"
                  >
                    <span className="shrink-0 mt-1 h-1.5 w-1.5 rounded-full bg-[#0b4da2]" />
                    {b}
                  </li>
                ))}
              </ul>
            )}

            {/* PDF download */}
            {isPdf && resource.href && (
              <div className="mt-8">
                <a
                  href={resource.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 bg-[#0b4da2] text-white font-bold text-[0.92rem] px-6 py-3 rounded-full no-underline shadow-[0_8px_20px_rgba(11,77,162,0.25)] transition-all duration-200 hover:bg-[#083b7c] hover:-translate-y-0.5"
                >
                  <Download className="h-4 w-4" />
                  Download PDF
                </a>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ===== Content (tiptap only) ===== */}
      {!isPdf && resource.content && (
        <section className="py-12 md:py-16">
          <div className="max-w-[760px] mx-auto px-6 md:px-10">
            <TiptapRenderer content={resource.content} />
          </div>
        </section>
      )}

      {/* ===== Back ===== */}
      <section className="pb-16">
        <div className="max-w-[760px] mx-auto px-6 md:px-10">
          <div className="pt-6 border-t border-[#eef1f6]">
            <Link
              href={routeMeta.href}
              className="inline-flex items-center gap-2 text-sm font-medium text-[#0b4da2] hover:text-[#083b7c] transition-colors"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to {routeMeta.label}
            </Link>
          </div>
        </div>
      </section>

      <PageCTA
        eyebrow="Explore More"
        title="Discover more from APEE."
        description="Browse our full library of stories, research, policy briefs, and reports."
        buttons={[
          { label: "Browse Resources", href: "/resources", variant: "primary" },
          { label: "Contact Us", href: "/contact", variant: "secondary" },
        ]}
      />
    </div>
  );
}
