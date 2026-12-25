"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import Link from "next/link";
import {
  Search,
  X,
  Loader2,
  FileText,
  FolderOpen,
  Building2,
  UserCircle,
  CornerDownLeft,
} from "lucide-react";
import {
  searchRemote,
  type SearchGroup,
  type SearchHit,
} from "@/lib/search/client";
import { searchSitemap } from "@/lib/site/search-local";
import { Highlight } from "./highlight";

type Props = {
  open: boolean;
  onClose: () => void;
};

const ICONS: Record<
  SearchHit["type"],
  React.ComponentType<{ className?: string }>
> = {
  page: FileText,
  resource: FileText,
  program: FolderOpen,
  partner: Building2,
  staff: UserCircle,
};

export function SearchDialog({ open, onClose }: Props) {
  const [query, setQuery] = useState("");
  const [remote, setRemote] = useState<SearchGroup[]>([]);
  const [remoteLoading, setRemoteLoading] = useState(false);
  const [remoteError, setRemoteError] = useState<string | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [mounted, setMounted] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    if (!open) {
      setMounted(false);
      return;
    }
    const id = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(id);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    setQuery("");
    setRemote([]);
    setRemoteError(null);
    setActiveIndex(0);
    const id = requestAnimationFrame(() => inputRef.current?.focus());
    return () => cancelAnimationFrame(id);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const original = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = original;
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  useEffect(() => {
    if (!open) return;
    const q = query.trim();

    if (q.length < 2) {
      setRemote([]);
      setRemoteLoading(false);
      setRemoteError(null);
      return;
    }

    setRemoteLoading(true);
    setRemoteError(null);

    const handle = setTimeout(async () => {
      abortRef.current?.abort();
      const ctrl = new AbortController();
      abortRef.current = ctrl;
      try {
        const res = await searchRemote(q, ctrl.signal);
        setRemote(res.groups);
      } catch (e) {
        if ((e as Error).name === "AbortError") return;
        setRemoteError("Couldn't load results.");
      } finally {
        setRemoteLoading(false);
      }
    }, 220);

    return () => clearTimeout(handle);
  }, [query, open]);

  const localHits = useMemo(() => searchSitemap(query), [query]);

  const groups = useMemo<SearchGroup[]>(() => {
    const out: SearchGroup[] = [];

    if (localHits.length > 0) {
      out.push({
        label: "Pages",
        type: "page",
        items: localHits.map(
          (h): SearchHit => ({
            id: h.id,
            type: "page",
            title: h.title,
            subtitle: h.subtitle ?? undefined,
            excerpt: h.excerpt ?? undefined,
            image: h.image ?? undefined,
            href: h.href,
            hrefKind: h.hrefKind ?? "internal",
          }),
        ),
      });
    }

    for (const g of remote) out.push(g);
    return out;
  }, [localHits, remote]);

  const flat = useMemo(() => groups.flatMap((g) => g.items), [groups]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query, groups.length]);

  const onKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (flat.length === 0) return;
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setActiveIndex((i) => (i + 1) % flat.length);
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setActiveIndex((i) => (i - 1 + flat.length) % flat.length);
      } else if (e.key === "Enter") {
        const hit = flat[activeIndex];
        if (hit) {
          window.location.href = hit.href;
          onClose();
        }
      }
    },
    [flat, activeIndex, onClose],
  );

  if (!open) return null;

  const hasResults = flat.length > 0;
  const showHint = query.trim().length < 2;

  return (
    <div
      className={`fixed inset-0 z-[2000] flex items-start justify-center bg-slate-900/40 p-4 pt-[10vh] backdrop-blur-md transition-opacity duration-200 sm:pt-[12vh] ${
        mounted ? "opacity-100" : "opacity-0"
      }`}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Search"
    >
      <div
        className={`w-full max-w-xl overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_20px_60px_-15px_rgba(15,23,42,0.25)] transition-all duration-300 ease-out ${
          mounted
            ? "translate-y-0 scale-100 opacity-100"
            : "-translate-y-2 scale-[0.98] opacity-0"
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Input row */}
        <div className="flex items-center gap-3 border-b border-slate-100 px-4 py-3.5">
          <Search className="h-4 w-4 shrink-0 text-slate-400" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={onKeyDown}
            placeholder="Search pages, programs, resources, staff…"
            aria-label="Search"
            className="min-w-0 flex-1 bg-transparent text-base text-slate-900 outline-none placeholder:text-slate-400"
          />
          {remoteLoading && (
            <Loader2 className="h-4 w-4 shrink-0 animate-spin text-slate-400" />
          )}
          <button
            type="button"
            onClick={onClose}
            className="shrink-0 rounded-md p-1 text-slate-400 transition-colors duration-150 hover:bg-slate-100 hover:text-slate-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-300"
            aria-label="Close search"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="max-h-[60vh] overflow-y-auto overscroll-contain">
          {showHint && (
            <div className="px-4 py-8 text-center text-xs text-slate-400">
              Type to search. Use{" "}
              <kbd className="rounded border border-slate-200 bg-slate-50 px-1 py-0.5 text-[10px] text-slate-500">
                ↑
              </kbd>{" "}
              <kbd className="rounded border border-slate-200 bg-slate-50 px-1 py-0.5 text-[10px] text-slate-500">
                ↓
              </kbd>{" "}
              to navigate,{" "}
              <kbd className="rounded border border-slate-200 bg-slate-50 px-1 py-0.5 text-[10px] text-slate-500">
                Enter
              </kbd>{" "}
              to open.
            </div>
          )}

          {!showHint && remoteError && (
            <div className="px-4 py-6 text-center text-xs text-red-600">
              {remoteError}
            </div>
          )}

          {!showHint && !hasResults && !remoteLoading && !remoteError && (
            <div className="px-4 py-8 text-center text-sm text-slate-500">
              No results for{" "}
              <span className="font-medium text-slate-700">
                &quot;{query}&quot;
              </span>
              .
            </div>
          )}

          {groups.map((group) => (
            <div key={group.label} className="py-1.5">
              <p className="px-4 pb-1 pt-2 text-[10px] font-semibold uppercase tracking-[0.08em] text-slate-400">
                {group.label}
              </p>
              <ul>
                {group.items.map((hit) => {
                  const globalIndex = flat.findIndex(
                    (f) => f.type === hit.type && f.id === hit.id,
                  );
                  const isActive = globalIndex === activeIndex;
                  const Icon = ICONS[hit.type];

                  return (
                    <li key={`${hit.type}-${hit.id}`}>
                      <Link
                        href={hit.href}
                        onClick={onClose}
                        onMouseEnter={() => setActiveIndex(globalIndex)}
                        className={`group flex items-start gap-3 px-3 py-2.5 text-sm transition-colors duration-150 ${
                          isActive
                            ? "bg-blue-50/80"
                            : "hover:bg-slate-50/80"
                        }`}
                      >
                        {hit.image ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={hit.image}
                            alt=""
                            className={`mt-0.5 h-8 w-8 shrink-0 rounded-md object-cover transition-shadow duration-150 ${
                              isActive ? "ring-2 ring-blue-200" : ""
                            }`}
                          />
                        ) : (
                          <span
                            className={`mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-md transition-colors duration-150 ${
                              isActive
                                ? "bg-blue-100 text-blue-700"
                                : "bg-slate-100 text-slate-500 group-hover:bg-slate-200/70"
                            }`}
                          >
                            <Icon className="h-4 w-4" />
                          </span>
                        )}

                        <div className="min-w-0 flex-1">
                          <p className="truncate font-medium text-slate-900">
                            <Highlight text={hit.title} query={query} />
                          </p>

                          {hit.subtitle && (
                            <p className="truncate text-xs text-slate-500">
                              <Highlight
                                text={hit.subtitle}
                                query={query}
                                className="rounded bg-amber-100/70 px-0.5 text-slate-700"
                              />
                            </p>
                          )}

                          {hit.excerpt && (
                            <p className="mt-0.5 line-clamp-2 text-xs text-slate-500">
                              <Highlight
                                text={hit.excerpt}
                                query={query}
                                maxLength={160}
                                className="rounded bg-amber-100/70 px-0.5 text-slate-700"
                              />
                            </p>
                          )}
                        </div>

                        <CornerDownLeft
                          className={`mt-1.5 h-3.5 w-3.5 shrink-0 text-slate-400 transition-opacity duration-150 ${
                            isActive ? "opacity-100" : "opacity-0"
                          }`}
                        />
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between gap-2 border-t border-slate-100 bg-slate-50/60 px-4 py-2 text-[11px] text-slate-400">
          <span>
            {hasResults
              ? `${flat.length} result${flat.length === 1 ? "" : "s"}`
              : "Search the site"}
          </span>
          <div className="hidden items-center gap-3 sm:flex">
            <span className="flex items-center gap-1">
              <kbd className="rounded border border-slate-200 bg-white px-1 py-0.5 text-[10px]">
                ↑↓
              </kbd>
              navigate
            </span>
            <span className="flex items-center gap-1">
              <kbd className="rounded border border-slate-200 bg-white px-1 py-0.5 text-[10px]">
                Esc
              </kbd>
              close
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
