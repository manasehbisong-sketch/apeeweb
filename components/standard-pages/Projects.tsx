"use client";

import { useState, useMemo, useEffect } from "react";
import { useSearchParams, useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { usePageHero } from "@/components/standard-pages/PageHero";
import PageCTA from "@/components/standard-pages/PageCTA";

/* ================= ICONS ================= */
const ArrowRightIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
    <line x1="5" y1="12" x2="19" y2="12" />
    <polyline points="12 5 19 12 12 19" />
  </svg>
);

const PinIcon = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 10c0 7-9 13-9 13S3 17 3 10a9 9 0 0 1 18 0z" />
    <circle cx="12" cy="10" r="3" />
  </svg>
);

const StarIcon = () => (
  <svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 2l2.9 6.9 7.4.6-5.6 4.8 1.7 7.2L12 17.8 5.6 21.5 7.3 14.3 1.7 9.5l7.4-.6L12 2z" />
  </svg>
);

const SearchIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="11" cy="11" r="8" />
    <line x1="21" y1="21" x2="16.65" y2="16.65" />
  </svg>
);

/* ================= TYPES ================= */
export type ProjectStatus = "Active" | "Ongoing" | "Upcoming" | "Previous";

export type Project = {
  slug: string;
  title: string;
  summary: string;
  image: string;
  location: string;
  status: ProjectStatus;
  category:
    | "Campaign"
    | "Schools"
    | "Community"
    | "Youth Development"
    | "Culture"
    | "Humanitarian";
  badge?: string;
  highlight?: string;
};

/* ================= FILTER OPTIONS ================= */
const filterOptions = [
  { value: "all", label: "All Projects" },
  { value: "active", label: "Active" },
  { value: "flagship", label: "Flagship" },
  { value: "previous", label: "Previous" },
] as const;

type FilterValue = (typeof filterOptions)[number]["value"];

const VALID_FILTERS: FilterValue[] = filterOptions.map((f) => f.value);

function normalizeFilter(value: string | null): FilterValue {
  if (!value) return "all";
  return (VALID_FILTERS as string[]).includes(value)
    ? (value as FilterValue)
    : "all";
}

/* Status → color pill */
const statusStyles: Record<ProjectStatus, string> = {
  Active: "bg-[#16a34a] text-white shadow-[0_2px_10px_rgba(22,163,74,0.4)]",
  Ongoing: "bg-[#0b4da2] text-white shadow-[0_2px_10px_rgba(11,77,162,0.4)]",
  Upcoming: "bg-[#d97706] text-white shadow-[0_2px_10px_rgba(217,119,6,0.4)]",
  Previous: "bg-[#8892a3] text-white shadow-[0_2px_10px_rgba(136,146,163,0.3)]",
};

/* ================= PROJECT CARD ================= */
function ProjectCard({ project }: { project: Project }) {
  return (
    <article className="group relative flex flex-col bg-white rounded-2xl overflow-hidden border border-[#e6e9ef] shadow-[0_2px_12px_rgba(11,77,162,0.05)] transition-all duration-300 hover:shadow-[0_16px_36px_rgba(11,77,162,0.16)] hover:-translate-y-1.5 hover:border-[#0b4da2]/30">
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#e8f0fb]">
        {project.image ? (
          <Image
            src={project.image}
            alt={project.title}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            className="object-cover transition-transform duration-[1100ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.08]"
          />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-[#0b4da2] to-[#083b7c]" />
        )}

        <span aria-hidden className="absolute inset-0 pointer-events-none overflow-hidden">
          <span className="absolute inset-y-0 -left-1/2 w-1/2 bg-gradient-to-r from-transparent via-white/55 to-transparent -skew-x-12 -translate-x-full group-hover:translate-x-[400%] transition-transform duration-[1000ms] ease-out" />
        </span>

        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />

        {project.badge && (
          <span className="absolute top-2.5 left-2.5 inline-flex items-center gap-1 bg-white/95 backdrop-blur-sm text-[#0b4da2] text-[0.6rem] font-bold uppercase tracking-[0.12em] px-2 py-1 rounded-full shadow-[0_2px_10px_rgba(0,0,0,0.15)]">
            <StarIcon />
            {project.badge}
          </span>
        )}

        <span className={`absolute top-2.5 right-2.5 inline-flex items-center gap-1.5 text-[0.6rem] font-bold uppercase tracking-[0.12em] px-2 py-1 rounded-full ${statusStyles[project.status] ?? statusStyles.Active}`}>
          {project.status === "Active" && (
            <span className="relative flex w-1.5 h-1.5">
              <span className="absolute inline-flex w-full h-full rounded-full bg-white opacity-75 animate-ping" />
              <span className="relative inline-flex w-1.5 h-1.5 rounded-full bg-white" />
            </span>
          )}
          {project.status}
        </span>

        {project.location && (
          <span className="absolute bottom-2.5 left-2.5 inline-flex items-center gap-1 text-white text-[0.72rem] font-semibold drop-shadow-[0_1px_3px_rgba(0,0,0,0.7)]">
            <PinIcon />
            {project.location}
          </span>
        )}
      </div>

      <div className="flex flex-col flex-1 p-5">
        {project.category && (
          <span className="inline-block text-[0.62rem] font-bold uppercase tracking-[0.14em] text-[#0b4da2] mb-2">
            {project.category}
          </span>
        )}

        <h3 className="text-[1rem] font-extrabold text-[#1a1a1a] leading-snug tracking-tight mb-2.5 group-hover:text-[#0b4da2] transition-colors duration-200">
          {project.title}
        </h3>

        <p className="text-[0.84rem] text-[#6b7686] leading-relaxed line-clamp-3 mb-4">
          {project.summary}
        </p>

        {project.highlight && (
          <div className="inline-flex items-center gap-1.5 self-start text-[0.72rem] font-bold text-[#0b4da2] bg-[#e8f0fb] px-2.5 py-1 rounded-full mb-4">
            <span className="w-1.5 h-1.5 rounded-full bg-[#0b4da2]" />
            {project.highlight}
          </div>
        )}

        <div className="mt-auto pt-3 border-t border-[#eef1f6]">
          <Link
            href={`/projects/${project.slug}`}
            className="inline-flex items-center gap-2 text-[#0b4da2] font-bold text-[0.82rem] no-underline transition-all duration-200 hover:gap-2.5"
          >
            Learn More
            <span className="grid place-items-center w-5 h-5 rounded-full bg-[#e8f0fb] transition-all duration-300 group-hover:bg-[#0b4da2] group-hover:text-white group-hover:rotate-[-45deg]">
              <ArrowRightIcon />
            </span>
          </Link>
        </div>
      </div>
    </article>
  );
}

/* ================= PAGE ================= */
export default function Projects({ projects }: { projects: Project[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const urlFilter = normalizeFilter(searchParams.get("filter"));

  const [search, setSearch] = useState("");

  useEffect(() => {
    const raw = searchParams.get("filter");
    if (raw && raw !== urlFilter) {
      const params = new URLSearchParams(searchParams.toString());
      params.set("filter", urlFilter);
      router.replace(`${pathname}?${params.toString()}`, { scroll: false });
    }
  }, [searchParams, urlFilter, pathname, router]);

  const handleFilterChange = (value: FilterValue) => {
    const params = new URLSearchParams(searchParams.toString());

    if (value === "all") {
      params.delete("filter");
    } else {
      params.set("filter", value);
    }

    const qs = params.toString();
    router.push(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  usePageHero({
    image:
      "/fieldwork/37.jpeg",
    eyebrow: "Our Work",
    title: "Our Projects",
    description:
      "Long-term initiatives built with communities, for communities — promoting peace, non-violence, and youth empowerment across Cameroon.",
    breadcrumbs: [{ label: "Projects" }],
  });

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();

    return projects.filter((p) => {
      let matchTab = true;
      if (urlFilter === "active") matchTab = p.status === "Active";
      else if (urlFilter === "flagship") matchTab = p.badge === "Flagship";
      else if (urlFilter === "previous") matchTab = p.status === "Previous";

      const matchSearch =
        q.length === 0 ||
        p.title.toLowerCase().includes(q) ||
        p.summary.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q);

      return matchTab && matchSearch;
    });
  }, [projects, urlFilter, search]);

  const counts = useMemo(
    () => ({
      all: projects.length,
      active: projects.filter((p) => p.status === "Active").length,
      flagship: projects.filter((p) => p.badge === "Flagship").length,
      previous: projects.filter((p) => p.status === "Previous").length,
    }),
    [projects],
  );

  return (
    <div className="bg-white">
      <section className="relative py-14 md:py-20">
        <div className="max-w-[1280px] mx-auto px-6 md:px-10">
          <div className="max-w-2xl mx-auto mb-8">
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[#8892a3] pointer-events-none">
                <SearchIcon />
              </span>
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search projects..."
                className="w-full bg-[#f7f9fc] border border-[#e6e9ef] rounded-2xl pl-12 pr-4 py-3.5 text-[0.9rem] text-[#1a1a1a] placeholder:text-[#8892a3] outline-none transition-all duration-200 focus:border-[#0b4da2]/40 focus:bg-white focus:shadow-[0_8px_24px_rgba(11,77,162,0.08)]"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2 mb-10 md:mb-14">
            {filterOptions.map((f) => {
              const isActive = f.value === urlFilter;
              return (
                <button
                  key={f.value}
                  onClick={() => handleFilterChange(f.value)}
                  className={`inline-flex items-center gap-2 text-[0.82rem] font-bold px-4 py-2 rounded-full border transition-all duration-200 ${
                    isActive
                      ? "bg-[#0b4da2] text-white border-[#0b4da2] shadow-[0_6px_16px_rgba(11,77,162,0.25)]"
                      : "bg-white text-[#3a4150] border-[#e6e9ef] hover:border-[#0b4da2]/40 hover:text-[#0b4da2]"
                  }`}
                >
                  {f.label}
                  <span className={`text-[0.68rem] font-bold tabular-nums ${isActive ? "text-white/70" : "text-[#8892a3]"}`}>
                    {counts[f.value]}
                  </span>
                </button>
              );
            })}
          </div>

          {filtered.length === 0 ? (
            <div className="text-center py-20">
              <div className="inline-flex items-center gap-2 text-[0.9rem] font-medium text-[#8892a3]">
                No projects found
              </div>
              <p className="text-[0.84rem] text-[#8892a3] mt-2">
                Try a different search term or clear the filter.
              </p>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-7">
              {filtered.map((project) => (
                <ProjectCard key={project.slug} project={project} />
              ))}
            </div>
          )}

          {filtered.length > 0 && (
            <div className="mt-10 text-center text-[0.78rem] font-medium text-[#8892a3] tabular-nums">
              Showing {filtered.length} of {projects.length} projects
            </div>
          )}
        </div>
      </section>

      <PageCTA
        eyebrow="Support Our Work"
        title="Help us scale these projects across Cameroon."
        description="Every campaign, every Peace Club, every young peace ambassador is powered by supporters like you. Partner with us or donate to expand our reach."
        buttons={[
          { label: "Partner With Us", href: "/get-involved/partner", variant: "primary" },
          { label: "Support Our Work", href: "/donate", variant: "secondary" },
        ]}
      />
    </div>
  );
}
