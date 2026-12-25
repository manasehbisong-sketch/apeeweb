"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { usePageHero } from "@/components/standard-pages/PageHero";
import PageCTA from "@/components/standard-pages/PageCTA";

/* ================= ICONS ================= */
const ChevronDownIcon = () => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.4"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <polyline points="6 9 12 15 18 9" />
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

const MessageIcon = () => (
  <svg
    width="22"
    height="22"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.9"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
  </svg>
);

const MailIcon = () => (
  <svg
    width="18"
    height="18"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <rect x="2" y="4" width="20" height="16" rx="2" />
    <path d="m22 6-10 7L2 6" />
  </svg>
);

const PhoneIcon = () => (
  <svg
    width="18"
    height="18"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.9"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.9.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z" />
  </svg>
);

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

/* ================= TYPES ================= */
export type FAQ = {
  category: string;
  question: string;
  answer: string;
  links?: { label: string; href: string }[];
};

/* ================= FAQ ITEM ================= */
function FAQItem({
  faq,
  isOpen,
  onToggle,
}: {
  faq: FAQ;
  isOpen: boolean;
  onToggle: () => void;
}) {
  return (
    <div
      className={`group bg-white rounded-2xl border transition-all duration-300 ${
        isOpen
          ? "border-[#0b4da2]/30 shadow-[0_12px_28px_rgba(11,77,162,0.10)]"
          : "border-[#e6e9ef] hover:border-[#0b4da2]/25"
      }`}
    >
      <button
        onClick={onToggle}
        aria-expanded={isOpen}
        className="w-full flex items-start justify-between gap-4 text-left px-5 md:px-6 py-5"
      >
        <span
          className={`text-[0.95rem] md:text-[1rem] font-bold leading-snug tracking-tight transition-colors duration-200 ${
            isOpen
              ? "text-[#0b4da2]"
              : "text-[#1a1a1a] group-hover:text-[#0b4da2]"
          }`}
        >
          {faq.question}
        </span>
        <span
          className={`shrink-0 grid place-items-center w-8 h-8 rounded-full transition-all duration-300 ${
            isOpen
              ? "bg-[#0b4da2] text-white rotate-180"
              : "bg-[#e8f0fb] text-[#0b4da2] group-hover:bg-[#0b4da2] group-hover:text-white"
          }`}
        >
          <ChevronDownIcon />
        </span>
      </button>

      <div
        className={`overflow-hidden transition-[max-height,opacity] duration-[400ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isOpen ? "max-h-[800px] opacity-100" : "max-h-0 opacity-0"
        }`}
      >
        <div className="px-5 md:px-6 pb-5 md:pb-6 pt-0">
          <div className="border-t border-[#eef1f6] pt-4">
            <p className="text-[0.9rem] text-[#3a4150] leading-relaxed">
              {faq.answer}
            </p>

            {faq.links && faq.links.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-2">
                {faq.links.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    className="inline-flex items-center gap-1.5 text-[0.78rem] font-bold text-[#0b4da2] bg-[#e8f0fb] hover:bg-[#0b4da2] hover:text-white px-3.5 py-2 rounded-full no-underline transition-all duration-200"
                  >
                    {link.label}
                    <ArrowRightIcon />
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ================= PAGE ================= */
export default function FAQs({ faqs }: { faqs: FAQ[] }) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState<string>("All");

  usePageHero({
    image:
      "/fieldwork/33.jpeg",
    eyebrow: "About",
    title: "Frequently Asked Questions",
    description:
      "Quick answers about APEE's mission, programs, volunteering, and partnerships.",
    breadcrumbs: [{ label: "About", href: "/about" }, { label: "FAQs" }],
  });

  const categories = useMemo(
    () => ["All", ...Array.from(new Set(faqs.map((f) => f.category)))],
    [faqs],
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return faqs.filter((f) => {
      const matchCat =
        activeCategory === "All" || f.category === activeCategory;
      const matchSearch =
        q.length === 0 ||
        f.question.toLowerCase().includes(q) ||
        f.answer.toLowerCase().includes(q);
      return matchCat && matchSearch;
    });
  }, [faqs, search, activeCategory]);

  const grouped = useMemo(() => {
    const map = new Map<string, FAQ[]>();
    filtered.forEach((f) => {
      if (!map.has(f.category)) map.set(f.category, []);
      map.get(f.category)!.push(f);
    });
    return Array.from(map.entries());
  }, [filtered]);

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
                placeholder="Search FAQs..."
                className="w-full bg-[#f7f9fc] border border-[#e6e9ef] rounded-2xl pl-12 pr-4 py-3.5 text-[0.9rem] text-[#1a1a1a] placeholder:text-[#8892a3] outline-none transition-all duration-200 focus:border-[#0b4da2]/40 focus:bg-white focus:shadow-[0_8px_24px_rgba(11,77,162,0.08)]"
              />
            </div>
          </div>

          {categories.length > 1 && (
            <div className="flex flex-wrap items-center justify-center gap-2 mb-10 md:mb-14">
              {categories.map((cat) => {
                const isActive = cat === activeCategory;
                const count =
                  cat === "All"
                    ? faqs.length
                    : faqs.filter((f) => f.category === cat).length;
                return (
                  <button
                    key={cat}
                    onClick={() => {
                      setActiveCategory(cat);
                      setOpenIndex(null);
                    }}
                    className={`inline-flex items-center gap-2 text-[0.82rem] font-bold px-4 py-2 rounded-full border transition-all duration-200 ${
                      isActive
                        ? "bg-[#0b4da2] text-white border-[#0b4da2] shadow-[0_6px_16px_rgba(11,77,162,0.25)]"
                        : "bg-white text-[#3a4150] border-[#e6e9ef] hover:border-[#0b4da2]/40 hover:text-[#0b4da2]"
                    }`}
                  >
                    {cat}
                    <span
                      className={`text-[0.68rem] font-bold tabular-nums ${isActive ? "text-white/70" : "text-[#8892a3]"}`}
                    >
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          {grouped.length === 0 ? (
            <div className="text-center py-20">
              <div className="inline-flex items-center gap-2 text-[0.9rem] font-medium text-[#8892a3]">
                {search
                  ? `No results for "${search}"`
                  : "No FAQs available yet"}
              </div>
              <p className="text-[0.84rem] text-[#8892a3] mt-2">
                {search
                  ? "Try a different search term or clear the filter."
                  : "Check back soon."}
              </p>
            </div>
          ) : (
            <div className="max-w-3xl mx-auto space-y-10 md:space-y-14">
              {grouped.map(([category, items]) => (
                <div key={category}>
                  <div className="flex items-center gap-3 mb-5">
                    <span className="inline-block w-6 h-[2px] bg-[#0b4da2]" />
                    <span className="text-[0.72rem] font-bold uppercase tracking-[0.18em] text-[#0b4da2]">
                      {category}
                    </span>
                    <span className="text-[0.7rem] font-bold text-[#8892a3] tabular-nums ml-auto">
                      {String(items.length).padStart(2, "0")}
                    </span>
                  </div>

                  <div className="space-y-3">
                    {items.map((faq) => {
                      const originalIndex = faqs.indexOf(faq);
                      return (
                        <FAQItem
                          key={originalIndex}
                          faq={faq}
                          isOpen={openIndex === originalIndex}
                          onToggle={() =>
                            setOpenIndex((i) =>
                              i === originalIndex ? null : originalIndex,
                            )
                          }
                        />
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="relative bg-[#f7f9fc] py-16 md:py-24">
        <div className="max-w-[1280px] mx-auto px-6 md:px-10">
          <div className="max-w-3xl mx-auto text-center">
            <div className="inline-grid place-items-center w-14 h-14 rounded-2xl bg-[#0b4da2] text-white mb-5">
              <MessageIcon />
            </div>
            <h2 className="text-2xl md:text-3xl lg:text-[2rem] font-extrabold text-[#1a1a1a] tracking-tight leading-tight mb-4">
              Still have questions?
            </h2>
            <p className="text-[0.95rem] text-[#6b7686] leading-relaxed mb-8 max-w-xl mx-auto">
              Can't find what you're looking for? Our team is happy to help —
              reach out and we'll get back to you as soon as we can.
            </p>

            <div className="flex flex-wrap justify-center gap-3 mb-10">
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 bg-[#0b4da2] text-white font-bold text-[0.86rem] px-6 py-3.5 rounded-full no-underline shadow-[0_8px_20px_rgba(11,77,162,0.25)] transition-all duration-200 hover:bg-[#083b7c] hover:-translate-y-0.5 hover:shadow-[0_12px_28px_rgba(11,77,162,0.35)]"
              >
                Contact Us
                <ArrowRightIcon />
              </Link>
              <a
                href="mailto:info@apeecameroon.org"
                className="inline-flex items-center gap-2 bg-white text-[#0b4da2] font-bold text-[0.86rem] px-6 py-3.5 rounded-full no-underline border border-[#0b4da2]/25 transition-all duration-200 hover:bg-[#e8f0fb] hover:border-[#0b4da2] hover:-translate-y-0.5"
              >
                <MailIcon />
                Email Us
              </a>
            </div>

            <div className="grid sm:grid-cols-2 gap-4 max-w-xl mx-auto">
              <a
                href="mailto:info@apeecameroon.org"
                className="group flex items-center gap-3 bg-white border border-[#e6e9ef] rounded-xl p-4 transition-all duration-200 hover:border-[#0b4da2]/30 hover:shadow-[0_8px_20px_rgba(11,77,162,0.08)]"
              >
                <span className="grid place-items-center w-9 h-9 rounded-lg bg-[#e8f0fb] text-[#0b4da2] group-hover:bg-[#0b4da2] group-hover:text-white transition-colors duration-200">
                  <MailIcon />
                </span>
                <span className="text-left">
                  <span className="block text-[0.68rem] font-bold uppercase tracking-[0.14em] text-[#8892a3]">
                    Email
                  </span>
                  <span className="block text-[0.86rem] font-bold text-[#1a1a1a] group-hover:text-[#0b4da2] transition-colors duration-200">
                    info@apeecameroon.org
                  </span>
                </span>
              </a>

              <a
                href="tel:+237673885590"
                className="group flex items-center gap-3 bg-white border border-[#e6e9ef] rounded-xl p-4 transition-all duration-200 hover:border-[#0b4da2]/30 hover:shadow-[0_8px_20px_rgba(11,77,162,0.08)]"
              >
                <span className="grid place-items-center w-9 h-9 rounded-lg bg-[#e8f0fb] text-[#0b4da2] group-hover:bg-[#0b4da2] group-hover:text-white transition-colors duration-200">
                  <PhoneIcon />
                </span>
                <span className="text-left">
                  <span className="block text-[0.68rem] font-bold uppercase tracking-[0.14em] text-[#8892a3]">
                    Phone
                  </span>
                  <span className="block text-[0.86rem] font-bold text-[#1a1a1a] group-hover:text-[#0b4da2] transition-colors duration-200">
                    (+237) 673 885 590
                  </span>
                </span>
              </a>
            </div>
          </div>
        </div>
      </section>

      <PageCTA
        eyebrow="Get Involved"
        title="Ready to be part of the movement?"
        description="Whether you volunteer, partner, or support us — you're helping us build a more peaceful, empowered Cameroon."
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
