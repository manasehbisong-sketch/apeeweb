"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Search, X, ExternalLink, Check, ChevronDown } from "lucide-react";
import {
  filterSitemap,
  SITEMAP_GROUP_ORDER,
  findSitemapEntry,
  type SitemapEntry,
} from "@/lib/site/sitemap";

type Props = {
  /** Controlled value — the href stored in your DB. */
  value: string;
  /** Called with the new href when the user selects a page. */
  onChange: (href: string) => void;
  /** Narrow which pages are offered. Defaults to "faq" (broadest). */
  context?: "hero" | "faq" | "nav";
  /** Optional label override (e.g. "Primary CTA link"). */
  label?: string;
  /** Optional helper text below the picker. */
  hint?: string;
  /** Disable the picker (e.g. while saving). */
  disabled?: boolean;
  /** Optional class to control width. */
  className?: string;
};

export function PagePicker({
  value,
  onChange,
  context = "faq",
  label,
  hint,
  disabled,
  className = "",
}: Props) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const wrapperRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const entries = useMemo(() => {
    const list = filterSitemap(context);
    if (!query.trim()) return list;
    const needle = query.toLowerCase();
    return list.filter(
      (e) =>
        e.label.toLowerCase().includes(needle) ||
        e.href.toLowerCase().includes(needle) ||
        e.group.toLowerCase().includes(needle),
    );
  }, [context, query]);

  const grouped = useMemo(() => {
    const map = new Map<string, SitemapEntry[]>();
    for (const e of entries) {
      const bucket = map.get(e.group) ?? [];
      bucket.push(e);
      map.set(e.group, bucket);
    }
    return Array.from(map.entries()).sort(
      ([a], [b]) =>
        (SITEMAP_GROUP_ORDER.indexOf(a) ?? 99) -
        (SITEMAP_GROUP_ORDER.indexOf(b) ?? 99),
    );
  }, [entries]);

  const selected = useMemo(() => findSitemapEntry(value), [value]);

  /* Close on outside click */
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (
        wrapperRef.current &&
        !wrapperRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [open]);

  /* Focus search on open */
  useEffect(() => {
    if (open) {
      setQuery("");
      requestAnimationFrame(() => inputRef.current?.focus());
    }
  }, [open]);

  const pick = (href: string) => {
    onChange(href);
    setOpen(false);
  };

  return (
    <div ref={wrapperRef} className={`relative ${className}`}>
      {label && (
        <label className="mb-1.5 block text-xs font-medium text-slate-600">
          {label}
        </label>
      )}

      {/* Trigger */}
      <button
        type="button"
        disabled={disabled}
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="listbox"
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-left text-sm text-slate-900 transition hover:bg-slate-50 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 disabled:cursor-not-allowed disabled:opacity-60"
      >
        <span className="min-w-0 flex-1 truncate">
          {value ? (
            <>
              <span className="font-medium">
                {selected?.label ?? "Custom link"}
              </span>
              <span className="ml-1.5 text-xs text-slate-400">{value}</span>
            </>
          ) : (
            <span className="text-slate-400">Pick a page…</span>
          )}
        </span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-slate-400 transition-transform ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {/* Dropdown */}
      {open && (
        <div
          className="absolute left-0 right-0 z-50 mt-1.5 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg shadow-slate-900/5"
          role="listbox"
        >
          {/* Search */}
          <div className="border-b border-slate-100 p-2">
            <div className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                ref={inputRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search pages…"
                className="w-full rounded-md border border-slate-200 bg-white py-1.5 pl-8 pr-8 text-xs text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                  aria-label="Clear search"
                >
                  <X className="h-3 w-3" />
                </button>
              )}
            </div>
          </div>

          {/* List */}
          <div className="max-h-72 overflow-y-auto p-1">
            {grouped.length === 0 && (
              <p className="px-3 py-6 text-center text-xs text-slate-400">
                No pages match.
              </p>
            )}
            {grouped.map(([group, items]) => (
              <div key={group} className="mb-1">
                <p className="px-2 pb-1 pt-2 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  {group}
                </p>
                {items.map((e) => {
                  const active = e.href === value;
                  return (
                    <button
                      key={e.href}
                      type="button"
                      role="option"
                      aria-selected={active}
                      onClick={() => pick(e.href)}
                      className={`flex w-full items-center justify-between gap-2 rounded-md px-2.5 py-1.5 text-left text-sm transition ${
                        active
                          ? "bg-blue-50 text-[#0b4da2]"
                          : "text-slate-700 hover:bg-slate-50"
                      }`}
                    >
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-medium">
                          {e.label}
                        </span>
                        <span className="block truncate text-xs text-slate-400">
                          {e.href}
                        </span>
                      </span>
                      {active && (
                        <Check className="h-3.5 w-3.5 shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>
            ))}
          </div>

          {/* Footer */}
          <div className="flex items-center justify-between gap-2 border-t border-slate-100 bg-slate-50/60 px-2 py-1.5">
            <span className="truncate text-[11px] text-slate-400">
              {entries.length} page{entries.length === 1 ? "" : "s"}
            </span>
            <div className="flex items-center gap-1">
              {value && (
                <a
                  href={value}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] font-medium text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
                >
                  <ExternalLink className="h-3 w-3" />
                  Preview
                </a>
              )}
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded px-1.5 py-0.5 text-[11px] font-medium text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {hint && <p className="mt-1 text-[11px] text-slate-400">{hint}</p>}
    </div>
  );
}
