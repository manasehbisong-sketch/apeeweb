// components/standard-pages/ResourcesHub.tsx
"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePageHero } from "@/components/standard-pages/PageHero";
import PageCTA from "@/components/standard-pages/PageCTA";

/* ================= ICONS ================= */
const ArrowRightIcon = () => (
  <svg
    width="15"
    height="15"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.4"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <line x1="5" y1="12" x2="19" y2="12" />
    <polyline points="12 5 19 12 12 19" />
  </svg>
);

const FileTextIcon = () => (
  <svg
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.9"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
    <polyline points="14 2 14 8 20 8" />
    <line x1="16" y1="13" x2="8" y2="13" />
    <line x1="16" y1="17" x2="8" y2="17" />
  </svg>
);

const BlogIcon = () => (
  <svg
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.9"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M12 19l7-7 3 3-7 7-3-3z" />
    <path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z" />
    <path d="M2 2l7.586 7.586" />
    <circle cx="11" cy="11" r="2" />
  </svg>
);

const BriefcaseIcon = () => (
  <svg
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.9"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <rect x="2" y="7" width="20" height="14" rx="2" />
    <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
  </svg>
);

const MailIcon = () => (
  <svg
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.9"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <rect x="2" y="4" width="20" height="16" rx="2" />
    <path d="m22 6-10 7L2 6" />
  </svg>
);

const CompassIcon = () => (
  <svg
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.9"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <circle cx="12" cy="12" r="10" />
    <polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76" />
  </svg>
);

const BarChartIcon = () => (
  <svg
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.9"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <line x1="12" y1="20" x2="12" y2="10" />
    <line x1="18" y1="20" x2="18" y2="4" />
    <line x1="6" y1="20" x2="6" y2="16" />
  </svg>
);

const ScrollIcon = () => (
  <svg
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.9"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M8 2h11a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h3z" />
    <path d="M8 2v4a2 2 0 0 0 2 2h3" />
    <line x1="8" y1="13" x2="16" y2="13" />
    <line x1="8" y1="17" x2="13" y2="17" />
  </svg>
);

const ClockIcon = () => (
  <svg
    width="12"
    height="12"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <circle cx="12" cy="12" r="10" />
    <polyline points="12 6 12 12 16 14" />
  </svg>
);

const DownloadIcon = () => (
  <svg
    width="13"
    height="13"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.4"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
    <polyline points="7 10 12 15 17 10" />
    <line x1="12" y1="15" x2="12" y2="3" />
  </svg>
);

const SearchIcon = () => (
  <svg
    width="18"
    height="18"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <circle cx="11" cy="11" r="8" />
    <line x1="21" y1="21" x2="16.65" y2="16.65" />
  </svg>
);

/* ================= TYPES ================= */
export type HubResourceItem = {
  id: string;
  kind: string;
  title: string;
  description: string;
  href: string;
  coverImage?: string;
  publishedAt?: string;
  author?: string;
  fileSize?: string;
  tags?: string[];
  highlight?: string;
};

type ResourceCategory =
  | "publication"
  | "blog"
  | "policy_brief"
  | "newsletter"
  | "strategic_plan"
  | "annual_report"
  | "constitution";

type ResourceCategoryMeta = {
  id: ResourceCategory;
  title: string;
  description: string;
  route: string;
  iconKey:
    | "FileText"
    | "Blog"
    | "Briefcase"
    | "Mail"
    | "Compass"
    | "BarChart"
    | "Scroll";
  order: number;
};

/* ================= ICON RESOLVER ================= */
function CategoryIcon({
  iconKey,
}: {
  iconKey: ResourceCategoryMeta["iconKey"];
}) {
  switch (iconKey) {
    case "FileText":
      return <FileTextIcon />;
    case "Blog":
      return <BlogIcon />;
    case "Briefcase":
      return <BriefcaseIcon />;
    case "Mail":
      return <MailIcon />;
    case "Compass":
      return <CompassIcon />;
    case "BarChart":
      return <BarChartIcon />;
    case "Scroll":
      return <ScrollIcon />;
  }
}

/* ================= CATEGORIES ================= */
const resourceCategories: ResourceCategoryMeta[] = [
  {
    id: "publication",
    title: "Publications",
    description:
      "Project information documents, research articles, and publications from our peacebuilding work.",
    route: "/resources/publications",
    iconKey: "FileText",
    order: 1,
  },
  {
    id: "blog",
    title: "Blog",
    description:
      "Field stories, reflections, and updates from our campaigns, peace clubs, and community work.",
    route: "/resources/blog",
    iconKey: "Blog",
    order: 2,
  },
  {
    id: "policy_brief",
    title: "Policy Briefs",
    description:
      "Insights and recommendations informed by our work on SDG 4 and SDG 16.",
    route: "/resources/policy-briefs",
    iconKey: "Briefcase",
    order: 3,
  },
  {
    id: "newsletter",
    title: "Newsletter",
    description:
      "Subscribe for monthly updates — campaign news, upcoming events, and volunteer opportunities.",
    route: "/resources/newsletter",
    iconKey: "Mail",
    order: 4,
  },
  {
    id: "strategic_plan",
    title: "Strategic Plan",
    description:
      "Our multi-year roadmap for peace education, youth empowerment, and community development.",
    route: "/resources/strategic-plan",
    iconKey: "Compass",
    order: 5,
  },
  {
    id: "annual_report",
    title: "Annual Reports",
    description:
      "Yearly reflections on our impact, growth, and lessons learned — with transparent financials.",
    route: "/resources/annual-reports",
    iconKey: "BarChart",
    order: 6,
  },
  {
    id: "constitution",
    title: "Our Constitution",
    description:
      "The governing document that defines APEE's structure, values, and operating principles.",
    route: "/resources/constitution",
    iconKey: "Scroll",
    order: 7,
  },
];

/* ================= HELPERS ================= */
function getItemsByCategory(
  items: HubResourceItem[],
  kind: ResourceCategory,
): HubResourceItem[] {
  return items
    .filter((i) => i.kind === kind)
    .sort((a, b) => {
      if (!a.publishedAt) return 1;
      if (!b.publishedAt) return -1;
      return b.publishedAt.localeCompare(a.publishedAt);
    });
}

/* ================= SUBCARD: Preview item row ================= */
function ResourcePreviewRow({ item }: { item: HubResourceItem }) {
  const isPdf = !!item.fileSize;

  return (
    <Link
      href={item.href}
      target={isPdf ? "_blank" : undefined}
      rel={isPdf ? "noopener noreferrer" : undefined}
      className="group flex items-start gap-3 py-2.5 cursor-pointer"
    >
      <span className="mt-1 shrink-0 w-1.5 h-1.5 rounded-full bg-[#0b4da2]" />
      <div className="flex-1 min-w-0">
        <div className="text-[0.85rem] font-semibold leading-snug truncate text-[#1a1a1a] group-hover:text-[#0b4da2] transition-colors">
          {item.title}
        </div>
        <div className="flex items-center gap-2 mt-0.5 text-[0.72rem] text-[#8892a3]">
          {isPdf && item.fileSize && <span>PDF · {item.fileSize}</span>}
          {!isPdf && <span>Article</span>}
          {item.publishedAt && (
            <>
              <span className="w-0.5 h-0.5 rounded-full bg-[#8892a3]" />
              <span>
                {new Date(item.publishedAt).toLocaleDateString("en-GB", {
                  month: "short",
                  year: "numeric",
                })}
              </span>
            </>
          )}
        </div>
      </div>
    </Link>
  );
}

/* ================= MAIN CATEGORY CARD ================= */
function ResourceCategoryCard({
  category,
  items,
}: {
  category: ResourceCategoryMeta;
  items: HubResourceItem[];
}) {
  const catItems = getItemsByCategory(items, category.id);
  const availableCount = catItems.length;
  const empty = availableCount === 0;
  const previewItems = catItems.slice(0, 2);
  const hasMore = catItems.length > previewItems.length;

  return (
    <div className="group relative flex flex-col bg-white rounded-2xl border border-[#e6e9ef] overflow-hidden transition-all duration-300 hover:shadow-[0_16px_36px_rgba(11,77,162,0.14)] hover:-translate-y-1 hover:border-[#0b4da2]/25">
      <div className="flex items-center justify-between px-6 pt-6 pb-4">
        <div
          className={`grid place-items-center rounded-xl transition-colors duration-300 w-11 h-11 ${
            empty
              ? "bg-[#f2f4f8] text-[#8892a3]"
              : "bg-[#e8f0fb] text-[#0b4da2] group-hover:bg-[#0b4da2] group-hover:text-white"
          }`}
        >
          <CategoryIcon iconKey={category.iconKey} />
        </div>

        {empty ? (
          <span className="inline-flex items-center gap-1.5 text-[0.68rem] font-bold uppercase tracking-[0.12em] text-[#8892a3] bg-[#f2f4f8] px-2.5 py-1 rounded-full">
            <ClockIcon />
            Coming Soon
          </span>
        ) : (
          <span className="text-[0.72rem] font-bold text-[#0b4da2] bg-[#e8f0fb] px-2.5 py-1 rounded-full tabular-nums">
            {availableCount} {availableCount === 1 ? "item" : "items"}
          </span>
        )}
      </div>

      <div className="px-6 pb-4">
        <h3 className="text-[1.05rem] font-extrabold text-[#1a1a1a] tracking-tight leading-tight mb-2 transition-colors group-hover:text-[#0b4da2]">
          {category.title}
        </h3>
        <p className="text-[0.84rem] text-[#6b7686] leading-relaxed">
          {category.description}
        </p>
      </div>

      {previewItems.length > 0 && (
        <div className="px-6 pt-3 pb-2 border-t border-[#eef1f6]">
          <div className="divide-y divide-[#eef1f6]">
            {previewItems.map((item) => (
              <ResourcePreviewRow key={item.id} item={item} />
            ))}
          </div>
        </div>
      )}

      <div className="px-6 pt-4 pb-6 mt-auto">
        {empty ? (
          <div className="text-[0.78rem] text-[#8892a3] font-medium">
            Content coming soon.
          </div>
        ) : (
          <Link
            href={category.route}
            className="inline-flex items-center gap-2 text-[#0b4da2] font-bold text-[0.82rem] no-underline transition-all duration-200 hover:gap-2.5"
          >
            {hasMore ? "View all" : "Browse"}
            <ArrowRightIcon />
          </Link>
        )}
      </div>
    </div>
  );
}

/* ================= PAGE ================= */
export default function ResourcesHub({ items }: { items: HubResourceItem[] }) {
  const [activeTab, setActiveTab] = useState<"all" | "available" | "soon">(
    "all",
  );
  const [search, setSearch] = useState("");

  usePageHero({
    image:
      "/fieldwork/38.jpeg",
    eyebrow: "Resources",
    title: "Resources & Publications",
    description:
      "Reports, articles, policy briefs, and documents from APEE's work across Cameroon.",
    breadcrumbs: [{ label: "Resources" }],
  });

  const orderedCategories = useMemo(
    () => [...resourceCategories].sort((a, b) => a.order - b.order),
    [],
  );

  const filteredCategories = useMemo(() => {
    const q = search.trim().toLowerCase();

    return orderedCategories.filter((cat) => {
      const catItems = getItemsByCategory(items, cat.id);
      const empty = catItems.length === 0;

      if (activeTab === "available" && empty) return false;
      if (activeTab === "soon" && !empty) return false;

      if (q.length === 0) return true;
      const catMatch =
        cat.title.toLowerCase().includes(q) ||
        cat.description.toLowerCase().includes(q);
      const itemMatch = catItems.some(
        (i) =>
          i.title.toLowerCase().includes(q) ||
          i.description.toLowerCase().includes(q) ||
          i.tags?.some((t) => t.toLowerCase().includes(q)),
      );
      return catMatch || itemMatch;
    });
  }, [orderedCategories, items, activeTab, search]);

  const totalAvailable = items.length;
  const totalSoon = resourceCategories.filter(
    (c) => getItemsByCategory(items, c.id).length === 0,
  ).length;

  return (
    <div className="bg-white">
      {/* ================= INTRO + FILTERS ================= */}
      <section className="relative py-14 md:py-20">
        <div className="max-w-[1280px] mx-auto px-6 md:px-10">
          <div className="max-w-3xl mx-auto text-center mb-10">
            <span className="inline-block text-[0.7rem] font-bold uppercase tracking-[0.22em] text-[#0b4da2] mb-3">
              <span className="inline-block w-8 h-[2px] bg-[#0b4da2] align-middle mr-3" />
              Knowledge Hub
            </span>
            <h2 className="text-2xl md:text-3xl lg:text-[2.1rem] font-extrabold text-[#1a1a1a] tracking-tight leading-tight mb-5">
              Everything we publish, in one place.
            </h2>
            <p className="text-[0.95rem] text-[#6b7686] leading-relaxed">
              Research, reports, policy briefs, and documents from our
              peacebuilding work. Some resources are still being prepared —
              they'll appear here as soon as they're ready.
            </p>
          </div>

          <div className="max-w-2xl mx-auto mb-6">
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[#8892a3] pointer-events-none">
                <SearchIcon />
              </span>
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search resources..."
                className="w-full bg-[#f7f9fc] border border-[#e6e9ef] rounded-2xl pl-12 pr-4 py-3.5 text-[0.9rem] text-[#1a1a1a] placeholder:text-[#8892a3] outline-none transition-all duration-200 focus:border-[#0b4da2]/40 focus:bg-white focus:shadow-[0_8px_24px_rgba(11,77,162,0.08)]"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2 mb-10 md:mb-12">
            {[
              {
                value: "all" as const,
                label: "All Categories",
                count: resourceCategories.length,
              },
              {
                value: "available" as const,
                label: "Available",
                count: totalAvailable,
              },
              {
                value: "soon" as const,
                label: "Coming Soon",
                count: totalSoon,
              },
            ].map((f) => {
              const isActive = f.value === activeTab;
              return (
                <button
                  key={f.value}
                  onClick={() => setActiveTab(f.value)}
                  className={`inline-flex items-center gap-2 text-[0.82rem] font-bold px-4 py-2 rounded-full border transition-all duration-200 ${
                    isActive
                      ? "bg-[#0b4da2] text-white border-[#0b4da2] shadow-[0_6px_16px_rgba(11,77,162,0.25)]"
                      : "bg-white text-[#3a4150] border-[#e6e9ef] hover:border-[#0b4da2]/40 hover:text-[#0b4da2]"
                  }`}
                >
                  {f.label}
                  <span
                    className={`text-[0.68rem] font-bold tabular-nums ${isActive ? "text-white/70" : "text-[#8892a3]"}`}
                  >
                    {f.count}
                  </span>
                </button>
              );
            })}
          </div>

          {filteredCategories.length === 0 ? (
            <div className="text-center py-20">
              <div className="inline-flex items-center gap-2 text-[0.9rem] font-medium text-[#8892a3]">
                No resources found
              </div>
              <p className="text-[0.84rem] text-[#8892a3] mt-2">
                Try a different search term or clear the filter.
              </p>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 md:gap-6">
              {filteredCategories.map((cat) => (
                <ResourceCategoryCard
                  key={cat.id}
                  category={cat}
                  items={items}
                />
              ))}
            </div>
          )}

          {filteredCategories.length > 0 && (
            <div className="mt-10 text-center text-[0.78rem] font-medium text-[#8892a3] tabular-nums">
              Showing {filteredCategories.length} of {resourceCategories.length}{" "}
              categories
            </div>
          )}
        </div>
      </section>

      {/* ================= RECENT ITEMS STRIP ================= */}
      {(() => {
        const recent = [...items]
          .filter((i) => i.publishedAt)
          .sort((a, b) =>
            (b.publishedAt ?? "").localeCompare(a.publishedAt ?? ""),
          )
          .slice(0, 3);

        if (recent.length === 0) return null;

        return (
          <section className="relative bg-[#f7f9fc] py-16 md:py-20 border-y border-[#e6e9ef]">
            <div className="max-w-[1280px] mx-auto px-6 md:px-10">
              <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-8 md:mb-10">
                <div>
                  <span className="inline-block text-[0.7rem] font-bold uppercase tracking-[0.22em] text-[#0b4da2] mb-3">
                    <span className="inline-block w-8 h-[2px] bg-[#0b4da2] align-middle mr-3" />
                    Latest from APEE
                  </span>
                  <h2 className="text-2xl md:text-[1.85rem] font-extrabold text-[#1a1a1a] tracking-tight leading-tight">
                    Recently published
                  </h2>
                </div>
              </div>

              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 md:gap-6">
                {recent.map((item) => {
                  const isPdf = !!item.fileSize;
                  const cat = resourceCategories.find(
                    (c) => c.id === item.kind,
                  );
                  return (
                    <Link
                      key={item.id}
                      href={item.href}
                      target={isPdf ? "_blank" : undefined}
                      rel={isPdf ? "noopener noreferrer" : undefined}
                      className="group flex flex-col bg-white rounded-2xl overflow-hidden border border-[#e6e9ef] shadow-[0_2px_12px_rgba(11,77,162,0.05)] transition-all duration-300 hover:shadow-[0_16px_36px_rgba(11,77,162,0.14)] hover:-translate-y-1.5 hover:border-[#0b4da2]/25 no-underline"
                    >
                      {!isPdf && item.coverImage ? (
                        <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#e8f0fb]">
                          <Image
                            src={item.coverImage}
                            alt={item.title}
                            fill
                            sizes="(max-width: 768px) 100vw, 33vw"
                            className="object-cover transition-transform duration-[1100ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.08]"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />
                          {item.highlight && (
                            <span className="absolute top-3 left-3 inline-flex items-center gap-1 bg-white/95 backdrop-blur-sm text-[#0b4da2] text-[0.6rem] font-bold uppercase tracking-[0.12em] px-2 py-1 rounded-full shadow-[0_2px_10px_rgba(0,0,0,0.15)]">
                              {item.highlight}
                            </span>
                          )}
                        </div>
                      ) : (
                        <div className="relative aspect-[16/10] w-full overflow-hidden bg-gradient-to-br from-[#0b4da2] to-[#083b7c] flex items-center justify-center">
                          <div className="grid place-items-center w-16 h-16 rounded-2xl bg-white/15 backdrop-blur-sm text-white">
                            <FileTextIcon />
                          </div>
                          <div
                            className="absolute inset-0 opacity-[0.08]"
                            style={{
                              backgroundImage:
                                "radial-gradient(circle at 1px 1px, white 1px, transparent 0)",
                              backgroundSize: "24px 24px",
                            }}
                          />
                        </div>
                      )}

                      <div className="flex flex-col flex-1 p-5">
                        <span className="inline-block text-[0.62rem] font-bold uppercase tracking-[0.14em] text-[#0b4da2] mb-2">
                          {cat?.title ?? item.kind}
                        </span>
                        <h3 className="text-[0.98rem] font-extrabold text-[#1a1a1a] leading-snug tracking-tight mb-2.5 group-hover:text-[#0b4da2] transition-colors line-clamp-2">
                          {item.title}
                        </h3>
                        <p className="text-[0.82rem] text-[#6b7686] leading-relaxed line-clamp-2 mb-4">
                          {item.description}
                        </p>

                        <div className="mt-auto pt-3 border-t border-[#eef1f6] flex items-center justify-between gap-3">
                          <span className="text-[0.72rem] text-[#8892a3]">
                            {item.publishedAt &&
                              new Date(item.publishedAt).toLocaleDateString(
                                "en-GB",
                                { month: "short", year: "numeric" },
                              )}
                          </span>
                          <span className="inline-flex items-center gap-1.5 text-[0.72rem] font-bold text-[#0b4da2]">
                            {isPdf ? (
                              <>
                                PDF <DownloadIcon />
                              </>
                            ) : (
                              <>
                                Read <ArrowRightIcon />
                              </>
                            )}
                          </span>
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          </section>
        );
      })()}

      {/* ================= NEWSLETTER + CTA (unchanged) ================= */}
      <section className="py-16 md:py-24">
        <div className="max-w-[1280px] mx-auto px-6 md:px-10">
          <div className="max-w-2xl mx-auto text-center">
            <div className="inline-grid place-items-center w-14 h-14 rounded-2xl bg-[#0b4da2] text-white mb-5">
              <MailIcon />
            </div>
            <h2 className="text-2xl md:text-3xl lg:text-[2rem] font-extrabold text-[#1a1a1a] tracking-tight leading-tight mb-4">
              Never miss an update.
            </h2>
            <p className="text-[0.95rem] text-[#6b7686] leading-relaxed mb-8 max-w-xl mx-auto">
              Subscribe to our newsletter for campaign news, upcoming events,
              and new publications from APEE.
            </p>

            <form
              onSubmit={(e) => e.preventDefault()}
              className="max-w-md mx-auto flex flex-col sm:flex-row gap-2"
            >
              <input
                type="email"
                required
                placeholder="you@example.com"
                className="flex-1 bg-[#f7f9fc] border border-[#e6e9ef] rounded-xl px-4 py-3 text-[0.9rem] text-[#1a1a1a] placeholder:text-[#8892a3] outline-none transition-all duration-200 focus:border-[#0b4da2]/40 focus:bg-white focus:shadow-[0_8px_24px_rgba(11,77,162,0.08)]"
              />
              <button
                type="submit"
                className="bg-[#0b4da2] text-white font-bold text-[0.86rem] px-6 py-3 rounded-xl border-none cursor-pointer shadow-[0_8px_20px_rgba(11,77,162,0.25)] transition-all duration-200 hover:bg-[#083b7c] hover:-translate-y-0.5 whitespace-nowrap"
              >
                Subscribe
              </button>
            </form>

            <p className="mt-3 text-[0.72rem] text-[#8892a3]">
              We respect your inbox. Unsubscribe anytime.
            </p>
          </div>
        </div>
      </section>

      <PageCTA
        eyebrow="Contribute"
        title="Have research or stories to share?"
        description="If you'd like to contribute an article, share field stories, or partner on a publication, we'd love to hear from you."
        buttons={[
          { label: "Contact Us", href: "/contact", variant: "primary" },
          {
            label: "Partner With Us",
            href: "/get-involved/partner",
            variant: "secondary",
          },
        ]}
      />
    </div>
  );
}
