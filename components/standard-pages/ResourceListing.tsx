"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePageHero } from "@/components/standard-pages/PageHero";
import PageCTA from "@/components/standard-pages/PageCTA";
import type {
  ResourceListingProps,
  ResourceListingItem,
  ResourceListingConfig,
} from "./ResourceListingTypes";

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

const DownloadIcon = () => (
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
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
    <polyline points="7 10 12 15 17 10" />
    <line x1="12" y1="15" x2="12" y2="3" />
  </svg>
);

const FileTextIcon = () => (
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
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
    <polyline points="14 2 14 8 20 8" />
    <line x1="16" y1="13" x2="8" y2="13" />
    <line x1="16" y1="17" x2="8" y2="17" />
  </svg>
);

const CalendarIcon = () => (
  <svg
    width="13"
    height="13"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <rect x="3" y="4" width="18" height="18" rx="2" />
    <line x1="16" y1="2" x2="16" y2="6" />
    <line x1="8" y1="2" x2="8" y2="6" />
    <line x1="3" y1="10" x2="21" y2="10" />
  </svg>
);

const UserIcon = () => (
  <svg
    width="13"
    height="13"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
    <circle cx="12" cy="7" r="4" />
  </svg>
);

const ClockIcon = () => (
  <svg
    width="13"
    height="13"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <circle cx="12" cy="12" r="10" />
    <polyline points="12 6 12 12 16 14" />
  </svg>
);

const HashIcon = () => (
  <svg
    width="13"
    height="13"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <line x1="4" y1="9" x2="20" y2="9" />
    <line x1="4" y1="15" x2="20" y2="15" />
    <line x1="10" y1="3" x2="8" y2="21" />
    <line x1="16" y1="3" x2="14" y2="21" />
  </svg>
);

const TargetIcon = () => (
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
    <circle cx="12" cy="12" r="6" />
    <circle cx="12" cy="12" r="2" />
  </svg>
);

const CheckIcon = () => (
  <svg
    width="14"
    height="14"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="3"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <polyline points="20 6 9 17 4 12" />
  </svg>
);

const InboxIcon = () => (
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
    <polyline points="22 12 16 12 14 15 10 15 8 12 2 12" />
    <path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z" />
  </svg>
);

const BookIcon = () => (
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
    <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
    <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
  </svg>
);

/* ================= UTILS ================= */
const formatDate = (iso?: string) =>
  iso
    ? new Date(iso).toLocaleDateString("en-GB", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "";

const getYear = (iso?: string) =>
  iso ? new Date(iso).getFullYear().toString() : "";

/** Explicit content type drives link target + CTA label */
function isPdfItem(item: ResourceListingItem): boolean {
  return item.contentType === "pdf";
}

/* ================= FEATURED CARD ================= */
function FeaturedCard({
  item,
  label,
}: {
  item: ResourceListingItem;
  label: string;
}) {
  const isPdf = isPdfItem(item);

  return (
    <Link
      href={item.href}
      target={isPdf ? "_blank" : undefined}
      rel={isPdf ? "noopener noreferrer" : undefined}
      className="group relative block overflow-hidden rounded-3xl bg-[#0b4da2] shadow-[0_16px_40px_rgba(11,77,162,0.18)] transition-all duration-500 hover:shadow-[0_24px_60px_rgba(11,77,162,0.28)] no-underline"
    >
      <div className="grid lg:grid-cols-2">
        {/* Cover */}
        <div className="relative aspect-[16/10] lg:aspect-auto lg:min-h-[440px] overflow-hidden bg-[#083b7c]">
          {item.coverImage ? (
            <Image
              src={item.coverImage}
              alt={item.title}
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover transition-transform duration-[1400ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.06]"
              priority
            />
          ) : (
            <div className="absolute inset-0 grid place-items-center text-white">
              <FileTextIcon />
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-[#0b4da2]/75 via-transparent to-transparent lg:bg-gradient-to-r lg:from-transparent lg:via-transparent lg:to-[#0b4da2]/40" />

          {/* Featured pill */}
          <span className="absolute top-5 left-5 inline-flex items-center gap-1.5 bg-white/95 backdrop-blur-sm text-[#0b4da2] text-[0.66rem] font-bold uppercase tracking-[0.14em] px-3 py-1.5 rounded-full shadow-[0_4px_14px_rgba(0,0,0,0.15)]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#16a34a] animate-pulse" />
            {label}
          </span>

          {/* Chips */}
          {item.chips && item.chips.length > 0 && (
            <div className="absolute bottom-5 left-5 flex flex-wrap gap-1.5 max-w-[80%]">
              {item.chips.map((chip) => (
                <span
                  key={chip}
                  className="inline-flex items-center gap-1 bg-black/60 backdrop-blur-sm text-white text-[0.62rem] font-bold uppercase tracking-[0.14em] px-2.5 py-1 rounded-full"
                >
                  <TargetIcon />
                  {chip}
                </span>
              ))}
            </div>
          )}

          {/* Issue number */}
          {item.issueNumber !== undefined && (
            <span className="absolute bottom-5 left-5 inline-flex items-center gap-1.5 bg-black/60 backdrop-blur-sm text-white text-[0.68rem] font-bold uppercase tracking-[0.14em] px-3 py-1.5 rounded-full">
              <HashIcon />
              Issue {item.issueNumber}
            </span>
          )}
        </div>

        {/* Content */}
        <div className="relative p-7 md:p-10 lg:p-12 flex flex-col justify-center text-white">
          <div
            className="absolute inset-0 opacity-[0.06] pointer-events-none"
            aria-hidden
            style={{
              backgroundImage:
                "radial-gradient(circle at 1px 1px, white 1px, transparent 0)",
              backgroundSize: "24px 24px",
            }}
          />

          <div className="relative">
            {item.tags && item.tags.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-5">
                {item.tags.map((tag) => (
                  <span
                    key={tag}
                    className="text-[0.68rem] font-bold uppercase tracking-[0.14em] text-[#8ec1ff] bg-white/10 border border-white/15 px-2.5 py-1 rounded-full"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}

            <h2 className="text-2xl md:text-3xl lg:text-[2rem] font-extrabold leading-[1.15] tracking-tight mb-4 group-hover:text-[#8ec1ff] transition-colors duration-300">
              {item.title}
            </h2>

            <p className="text-[0.94rem] md:text-[1rem] text-white/80 leading-relaxed mb-5 max-w-lg">
              {item.description}
            </p>

            {item.highlight && (
              <div className="relative pl-4 mb-6 border-l-2 border-[#8ec1ff]">
                <p className="text-[0.85rem] text-white/90 leading-snug italic">
                  {item.highlight}
                </p>
              </div>
            )}

            {item.bullets && item.bullets.length > 0 && (
              <ul className="space-y-2 mb-6">
                {item.bullets.map((b, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-2.5 text-[0.86rem] text-white/90 leading-snug"
                  >
                    <span className="shrink-0 grid place-items-center w-4 h-4 rounded-full bg-[#8ec1ff]/20 text-[#8ec1ff] mt-0.5">
                      <CheckIcon />
                    </span>
                    {b}
                  </li>
                ))}
              </ul>
            )}

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[0.78rem] font-medium text-white/70 mb-7">
              {item.author && (
                <span className="inline-flex items-center gap-1.5">
                  <UserIcon />
                  {item.author}
                </span>
              )}
              {item.publishedAt && (
                <span className="inline-flex items-center gap-1.5">
                  <CalendarIcon />
                  {formatDate(item.publishedAt)}
                </span>
              )}
              {item.pageCount && (
                <span className="inline-flex items-center gap-1.5">
                  <HashIcon />
                  {item.pageCount} pages
                  {item.fileSize && ` · ${item.fileSize}`}
                </span>
              )}
              {item.readTime && (
                <span className="inline-flex items-center gap-1.5">
                  <ClockIcon />
                  {item.readTime} min read
                </span>
              )}
            </div>

            <span className="inline-flex items-center gap-2 text-white font-bold text-[0.88rem] border-b-2 border-[#8ec1ff] pb-1 transition-all duration-200 group-hover:gap-3">
              {isPdf ? "Download" : "Read"}
              {isPdf ? <DownloadIcon /> : <ArrowRightIcon />}
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}

/* ================= LIST ROW ================= */
function ListRow({ item }: { item: ResourceListingItem }) {
  const isPdf = isPdfItem(item);
  const isNewsletter = item.issueNumber !== undefined;

  return (
    <Link
      href={item.href}
      target={isPdf ? "_blank" : undefined}
      rel={isPdf ? "noopener noreferrer" : undefined}
      className="group grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-6 items-start bg-white rounded-2xl border border-[#e6e9ef] p-5 md:p-6 transition-all duration-300 hover:border-[#0b4da2]/25 hover:shadow-[0_16px_36px_rgba(11,77,162,0.12)] hover:-translate-y-0.5 no-underline"
    >
      {/* Thumbnail */}
      <div className="md:col-span-2 relative aspect-[4/3] rounded-xl overflow-hidden bg-[#e8f0fb] shrink-0">
        {item.coverImage ? (
          <Image
            src={item.coverImage}
            alt={item.title}
            fill
            sizes="(max-width: 768px) 100vw, 160px"
            className="object-cover transition-transform duration-[1100ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.06]"
          />
        ) : (
          <div className="absolute inset-0 grid place-items-center text-[#0b4da2]">
            <FileTextIcon />
          </div>
        )}

        {isPdf && (
          <span className="absolute top-2 left-2 inline-flex items-center gap-1 bg-[#0b4da2] text-white text-[0.6rem] font-bold uppercase tracking-[0.1em] px-2 py-0.5 rounded-full shadow-[0_2px_10px_rgba(11,77,162,0.4)]">
            PDF
          </span>
        )}
        {isNewsletter && item.issueNumber !== undefined && (
          <span className="absolute top-2 left-2 inline-flex items-center gap-1 bg-[#0b4da2] text-white text-[0.6rem] font-bold uppercase tracking-[0.1em] px-2 py-0.5 rounded-full shadow-[0_2px_10px_rgba(11,77,162,0.4)]">
            <HashIcon />
            {item.issueNumber}
          </span>
        )}
      </div>

      {/* Content */}
      <div className="md:col-span-8 min-w-0">
        {(item.chips?.length || item.tags?.length) && (
          <div className="flex flex-wrap items-center gap-1.5 mb-2.5">
            {item.chips?.map((chip) => (
              <span
                key={chip}
                className="inline-flex items-center gap-1 text-[0.6rem] font-bold uppercase tracking-[0.12em] text-[#8ec1ff] bg-[#0b4da2] px-2 py-0.5 rounded-full"
              >
                <TargetIcon />
                {chip}
              </span>
            ))}
            {item.tags?.slice(0, 2).map((tag) => (
              <span
                key={tag}
                className="text-[0.6rem] font-bold uppercase tracking-[0.12em] text-[#0b4da2] bg-[#e8f0fb] px-2 py-0.5 rounded-full"
              >
                {tag}
              </span>
            ))}
          </div>
        )}

        <h3 className="text-[1rem] md:text-[1.05rem] font-extrabold text-[#1a1a1a] leading-snug tracking-tight mb-2 group-hover:text-[#0b4da2] transition-colors duration-200">
          {item.title}
        </h3>

        <p className="text-[0.85rem] text-[#6b7686] leading-relaxed line-clamp-2 mb-3">
          {item.description}
        </p>

        {item.highlight && (
          <div className="relative pl-3 mb-3 border-l-2 border-[#0b4da2]/30">
            <p className="text-[0.78rem] text-[#3a4150] leading-snug italic line-clamp-2">
              {item.highlight}
            </p>
          </div>
        )}

        {item.bullets && item.bullets.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-3">
            {item.bullets.slice(0, 2).map((b, i) => (
              <span
                key={i}
                className="inline-flex items-center gap-1.5 text-[0.68rem] font-semibold text-[#0b4da2] bg-[#e8f0fb] px-2.5 py-1 rounded-full"
              >
                <span className="w-1 h-1 rounded-full bg-[#0b4da2]" />
                {b}
              </span>
            ))}
            {item.bullets.length > 2 && (
              <span className="inline-flex items-center text-[0.68rem] font-semibold text-[#8892a3] px-2 py-1">
                +{item.bullets.length - 2} more
              </span>
            )}
          </div>
        )}

        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[0.72rem] text-[#8892a3]">
          {item.fileSize && (
            <span className="inline-flex items-center gap-1">
              <FileTextIcon /> {item.fileSize}
              {item.pageCount && ` · ${item.pageCount} pages`}
            </span>
          )}
          {item.readTime && !item.fileSize && (
            <span className="inline-flex items-center gap-1">
              <ClockIcon /> {item.readTime} min read
            </span>
          )}
          {item.publishedAt && (
            <span className="inline-flex items-center gap-1">
              <CalendarIcon /> {formatDate(item.publishedAt)}
            </span>
          )}
          {item.author && (
            <span className="inline-flex items-center gap-1 truncate">
              <UserIcon /> {item.author}
            </span>
          )}
        </div>
      </div>

      {/* Action */}
      <div className="md:col-span-2 flex md:justify-end">
        {isPdf ? (
          <span className="inline-flex items-center gap-2 bg-[#0b4da2] text-white font-bold text-[0.8rem] px-4 py-2.5 rounded-full shadow-[0_4px_12px_rgba(11,77,162,0.25)] transition-all duration-200 group-hover:bg-[#083b7c] group-hover:-translate-y-0.5 group-hover:shadow-[0_8px_20px_rgba(11,77,162,0.35)] whitespace-nowrap">
            <DownloadIcon />
            Download
          </span>
        ) : (
          <span className="inline-flex items-center gap-2 text-[#0b4da2] font-bold text-[0.82rem]">
            Read
            <span className="grid place-items-center w-6 h-6 rounded-full bg-[#e8f0fb] transition-all duration-300 group-hover:bg-[#0b4da2] group-hover:text-white group-hover:rotate-[-45deg]">
              <ArrowRightIcon />
            </span>
          </span>
        )}
      </div>
    </Link>
  );
}

/* ================= GRID CARD ================= */
function GridCard({ item }: { item: ResourceListingItem }) {
  const isPdf = isPdfItem(item);

  return (
    <Link
      href={item.href}
      target={isPdf ? "_blank" : undefined}
      rel={isPdf ? "noopener noreferrer" : undefined}
      className="group flex flex-col bg-white rounded-2xl overflow-hidden border border-[#e6e9ef] shadow-[0_2px_12px_rgba(11,77,162,0.05)] transition-all duration-300 hover:shadow-[0_16px_36px_rgba(11,77,162,0.14)] hover:-translate-y-1.5 hover:border-[#0b4da2]/25 no-underline"
    >
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#e8f0fb]">
        {item.coverImage ? (
          <Image
            src={item.coverImage}
            alt={item.title}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            className="object-cover transition-transform duration-[1100ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.08]"
          />
        ) : (
          <div className="absolute inset-0 grid place-items-center text-[#0b4da2] bg-gradient-to-br from-[#0b4da2] to-[#083b7c] text-white">
            <FileTextIcon />
          </div>
        )}

        <span
          aria-hidden
          className="absolute inset-0 pointer-events-none overflow-hidden"
        >
          <span className="absolute inset-y-0 -left-1/2 w-1/2 bg-gradient-to-r from-transparent via-white/50 to-transparent -skew-x-12 -translate-x-full group-hover:translate-x-[400%] transition-transform duration-[1000ms] ease-out" />
        </span>

        <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/5 to-transparent" />

        {item.readTime && (
          <span className="absolute top-3 right-3 inline-flex items-center gap-1.5 bg-white/95 backdrop-blur-sm text-[#1a1a1a] text-[0.68rem] font-bold px-2.5 py-1 rounded-full shadow-[0_4px_14px_rgba(0,0,0,0.15)]">
            <ClockIcon />
            {item.readTime} min
          </span>
        )}

        {item.tags?.[0] && (
          <span className="absolute bottom-3 left-3 inline-flex items-center gap-1 text-white text-[0.68rem] font-bold uppercase tracking-[0.14em] drop-shadow-[0_1px_3px_rgba(0,0,0,0.7)]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#8ec1ff]" />
            {item.tags[0]}
          </span>
        )}
      </div>

      <div className="flex flex-col flex-1 p-5 md:p-6">
        <h3 className="text-[1rem] md:text-[1.05rem] font-extrabold text-[#1a1a1a] leading-snug tracking-tight mb-3 group-hover:text-[#0b4da2] transition-colors duration-200 line-clamp-2">
          {item.title}
        </h3>

        <p className="text-[0.85rem] text-[#6b7686] leading-relaxed line-clamp-3 mb-5">
          {item.description}
        </p>

        <div className="mt-auto pt-4 border-t border-[#eef1f6] flex items-center justify-between gap-3">
          <div className="flex flex-col min-w-0">
            {item.author && (
              <span className="text-[0.74rem] font-semibold text-[#1a1a1a] truncate">
                {item.author}
              </span>
            )}
            {item.publishedAt && (
              <span className="text-[0.68rem] text-[#8892a3]">
                {formatDate(item.publishedAt)}
              </span>
            )}
          </div>

          <span className="shrink-0 grid place-items-center w-8 h-8 rounded-full bg-[#e8f0fb] text-[#0b4da2] transition-all duration-300 group-hover:bg-[#0b4da2] group-hover:text-white group-hover:rotate-[-45deg]">
            {isPdf ? <DownloadIcon /> : <ArrowRightIcon />}
          </span>
        </div>
      </div>
    </Link>
  );
}

/* ================= PILL VALUE HELPERS ================= */
function getFilterValues(
  items: ResourceListingItem[],
  mode: "tags" | "years" | "topics" | "chips",
): string[] {
  const set = new Set<string>();
  items.forEach((item) => {
    if (mode === "tags" && item.tags) item.tags.forEach((t) => set.add(t));
    if (mode === "years" && item.publishedAt)
      set.add(getYear(item.publishedAt));
    if (mode === "chips" && item.chips) item.chips.forEach((c) => set.add(c));
    if (mode === "topics" && item.tags) item.tags.forEach((t) => set.add(t));
  });
  const values = Array.from(set);
  if (mode === "years") values.sort((a, b) => b.localeCompare(a));
  else values.sort();
  return values;
}

function itemMatchesFilter(
  item: ResourceListingItem,
  mode: "tags" | "years" | "topics" | "chips",
  value: string,
): boolean {
  if (value === "All") return true;
  if (mode === "tags" || mode === "topics")
    return item.tags?.includes(value) ?? false;
  if (mode === "chips") return item.chips?.includes(value) ?? false;
  if (mode === "years") return getYear(item.publishedAt) === value;
  return true;
}

function itemMatchesSearch(item: ResourceListingItem, query: string): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  return (
    item.title.toLowerCase().includes(q) ||
    item.description.toLowerCase().includes(q) ||
    item.author?.toLowerCase().includes(q) ||
    item.highlight?.toLowerCase().includes(q) ||
    item.tags?.some((t) => t.toLowerCase().includes(q)) ||
    item.chips?.some((c) => c.toLowerCase().includes(q)) ||
    item.bullets?.some((b) => b.toLowerCase().includes(q)) ||
    false
  );
}

/* ================= MAIN COMPONENT ================= */
export default function ResourceListing({
  items,
  config,
  footerSlot,
}: ResourceListingProps) {
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState<string>("All");

  const filter = config.filter;

  usePageHero(config.hero);

  const featured = useMemo<ResourceListingItem | undefined>(() => {
    if (items.length === 0) return undefined;
    const flagged = items.find((i) => i.featured);
    if (flagged) return flagged;
    const sorted = [...items].sort((a, b) =>
      (b.publishedAt ?? "").localeCompare(a.publishedAt ?? ""),
    );
    return sorted[0];
  }, [items]);

  const filterValues = useMemo(() => {
    if (!filter || filter.mode === "none") return [];
    return [
      "All",
      ...getFilterValues(
        items,
        filter.mode as Exclude<typeof filter.mode, "none">,
      ),
    ];
  }, [items, filter]);

  const filtered = useMemo(() => {
    const hasFeatured = items.length > 1 || config.alwaysShowFeatured;
    const featuredId = featured?.id;
    const withoutFeatured =
      hasFeatured && featuredId
        ? items.filter((i) => i.id !== featuredId)
        : items;

    return withoutFeatured.filter((i) => {
      const matchFilter =
        !filter ||
        filter.mode === "none" ||
        itemMatchesFilter(
          i,
          filter.mode as Exclude<typeof filter.mode, "none">,
          activeFilter,
        );
      return matchFilter && itemMatchesSearch(i, search);
    });
  }, [
    items,
    featured?.id,
    filter,
    config.alwaysShowFeatured,
    activeFilter,
    search,
  ]);

  const countForPill = (value: string) => {
    if (!filter || filter.mode === "none") return items.length;
    return items.filter((i) =>
      itemMatchesFilter(
        i,
        filter.mode as Exclude<typeof filter.mode, "none">,
        value,
      ),
    ).length;
  };

  const totalNonFeatured = Math.max(items.length - 1, 0);

  return (
    <div className="bg-white">
      {/* ================= FEATURED ================= */}
      {featured && (items.length > 1 || config.alwaysShowFeatured) && (
        <section className="relative py-12 md:py-16">
          <div className="max-w-[1280px] mx-auto px-6 md:px-10">
            <div className="mb-6 md:mb-8">
              <span className="inline-block text-[0.7rem] font-bold uppercase tracking-[0.22em] text-[#0b4da2]">
                <span className="inline-block w-8 h-[2px] bg-[#0b4da2] align-middle mr-3" />
                {config.featuredLabel ?? "Featured"}
              </span>
            </div>
            <FeaturedCard
              item={featured}
              label={config.featuredLabel ?? "Featured"}
            />
          </div>
        </section>
      )}

      {/* ================= FILTER + LIST ================= */}
      <section className="relative pb-16 md:pb-24">
        <div className="max-w-[1280px] mx-auto px-6 md:px-10">
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-10 md:mb-12">
            <div className="max-w-2xl">
              {config.intro?.eyebrow && (
                <span className="inline-block text-[0.7rem] font-bold uppercase tracking-[0.22em] text-[#0b4da2] mb-3">
                  <span className="inline-block w-8 h-[2px] bg-[#0b4da2] align-middle mr-3" />
                  {config.intro.eyebrow}
                </span>
              )}
              <h2 className="text-2xl md:text-3xl lg:text-[2rem] font-extrabold text-[#1a1a1a] tracking-tight leading-tight">
                {config.intro?.heading ?? "All Items"}
              </h2>
              {config.intro?.description && (
                <p className="mt-3 text-[0.9rem] text-[#6b7686] leading-relaxed">
                  {config.intro.description}
                </p>
              )}
            </div>

            {!config.hideSearch && (
              <div className="w-full md:max-w-xs">
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[#8892a3] pointer-events-none">
                    <SearchIcon />
                  </span>
                  <input
                    type="search"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder={config.searchPlaceholder ?? "Search..."}
                    className="w-full bg-[#f7f9fc] border border-[#e6e9ef] rounded-full pl-11 pr-4 py-2.5 text-[0.86rem] text-[#1a1a1a] placeholder:text-[#8892a3] outline-none transition-all duration-200 focus:border-[#0b4da2]/40 focus:bg-white focus:shadow-[0_8px_20px_rgba(11,77,162,0.08)]"
                  />
                </div>
              </div>
            )}
          </div>

          {filterValues.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 mb-8 md:mb-10">
              {filterValues.map((value) => {
                const isActive = value === activeFilter;
                return (
                  <button
                    key={value}
                    onClick={() => setActiveFilter(value)}
                    className={`inline-flex items-center gap-2 text-[0.78rem] font-bold px-3.5 py-2 rounded-full border transition-all duration-200 ${
                      isActive
                        ? "bg-[#0b4da2] text-white border-[#0b4da2] shadow-[0_6px_16px_rgba(11,77,162,0.25)]"
                        : "bg-white text-[#3a4150] border-[#e6e9ef] hover:border-[#0b4da2]/40 hover:text-[#0b4da2]"
                    }`}
                  >
                    {value}
                    <span
                      className={`text-[0.66rem] font-bold tabular-nums ${
                        isActive ? "text-white/70" : "text-[#8892a3]"
                      }`}
                    >
                      {countForPill(value)}
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          {filtered.length === 0 ? (
            <div className="text-center py-20">
              <div className="inline-grid place-items-center w-14 h-14 rounded-2xl bg-[#f2f4f8] text-[#8892a3] mb-4">
                {config.layout === "grid" ? <BookIcon /> : <InboxIcon />}
              </div>
              <h3 className="text-[1rem] font-bold text-[#1a1a1a] mb-1.5">
                {config.emptyTitle ?? "Nothing found"}
              </h3>
              <p className="text-[0.86rem] text-[#8892a3]">
                {config.emptyDescription ??
                  "Try a different search term or clear the filter."}
              </p>
            </div>
          ) : config.layout === "grid" ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 md:gap-6">
              {filtered.map((item) => (
                <GridCard key={item.id} item={item} />
              ))}
            </div>
          ) : (
            <div className="space-y-4">
              {filtered.map((item) => (
                <ListRow key={item.id} item={item} />
              ))}
            </div>
          )}

          {filtered.length > 0 && totalNonFeatured > 0 && (
            <div className="mt-10 text-center text-[0.78rem] font-medium text-[#8892a3] tabular-nums">
              Showing {filtered.length} of {totalNonFeatured}
            </div>
          )}
        </div>
      </section>

      {footerSlot}

      <PageCTA
        eyebrow={config.cta.eyebrow}
        title={config.cta.title}
        description={config.cta.description}
        buttons={config.cta.buttons}
      />
    </div>
  );
}
