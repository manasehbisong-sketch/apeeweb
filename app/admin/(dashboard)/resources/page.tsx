"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Plus,
  Search,
  Pencil,
  FileText,
  Star,
  Calendar,
  Loader2,
  Inbox,
  X,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

type Row = {
  id: string;
  slug: string;
  kind: string;
  title: string;
  description: string;
  content_type: "pdf" | "tiptap";
  published_at: string | null;
  featured: boolean;
  author: string | null;
  file_size: string | null;
};

function formatDate(value: string | null) {
  if (!value) return "—";
  return new Date(value).toLocaleDateString("en", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function prettyKind(kind: string) {
  return kind.replace(/_/g, " ");
}

export default function ResourcesPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [rows, setRows] = useState<Row[]>([]);
  const [q, setQ] = useState("");
  const [kind, setKind] = useState<string>("all");

  useEffect(() => {
    let cancelled = false;

    async function load() {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        router.replace("/admin/login");
        return;
      }

      const { data } = await supabase
        .from("resources")
        .select(
          "id, slug, kind, title, description, content_type, published_at, featured, author, file_size",
        )
        .order("published_at", { ascending: false, nullsFirst: false });

      if (cancelled) return;
      setRows((data ?? []) as Row[]);
      setLoading(false);
    }

    load();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const kinds = useMemo(
    () => ["all", ...Array.from(new Set(rows.map((r) => r.kind)))],
    [rows],
  );

  const filtered = useMemo(() => {
    return rows.filter((r) => {
      if (kind !== "all" && r.kind !== kind) return false;
      if (!q) return true;
      const needle = q.toLowerCase();
      return (
        r.title.toLowerCase().includes(needle) ||
        r.slug.toLowerCase().includes(needle) ||
        (r.author ?? "").toLowerCase().includes(needle)
      );
    });
  }, [rows, q, kind]);

  const hasFilters = Boolean(q) || kind !== "all";

  if (loading) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-slate-400" />
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-7xl space-y-5 px-4 py-6 sm:space-y-6 sm:px-6 sm:py-8 lg:px-8">
      {/* Header */}
      <header className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <h1 className="text-xl font-semibold tracking-tight text-slate-900 sm:text-2xl">
            Resources
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Publications, blogs, policy briefs, newsletters and more.
          </p>
        </div>
        <Link
          href="/admin/resources/new"
          className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-800 active:bg-blue-900 sm:w-auto"
        >
          <Plus className="h-4 w-4" />
          New resource
        </Link>
      </header>

      {/* Filters */}
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
        <div className="relative w-full sm:max-w-sm sm:flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search title, slug, author…"
            className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-9 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
          />
          {q && (
            <button
              type="button"
              onClick={() => setQ("")}
              aria-label="Clear search"
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <select
          value={kind}
          onChange={(e) => setKind(e.target.value)}
          aria-label="Filter by kind"
          className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 sm:w-auto"
        >
          {kinds.map((k) => (
            <option key={k} value={k}>
              {k === "all" ? "All kinds" : prettyKind(k)}
            </option>
          ))}
        </select>
      </div>

      {/* Empty (no data at all) */}
      {rows.length === 0 ? (
        <EmptyState />
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-white px-6 py-16 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
            <Search className="h-5 w-5" />
          </div>
          <h3 className="mt-4 text-sm font-medium text-slate-900">
            No matches
          </h3>
          <p className="mt-1 max-w-xs text-xs leading-relaxed text-slate-500">
            Try a different search or clear the filters.
          </p>
          {hasFilters && (
            <button
              type="button"
              onClick={() => {
                setQ("");
                setKind("all");
              }}
              className="mt-3 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
            >
              Clear filters
            </button>
          )}
        </div>
      ) : (
        <>
          {/* Mobile cards */}
          <ul className="space-y-2.5 sm:hidden">
            {filtered.map((r) => (
              <li
                key={r.id}
                className="rounded-xl border border-slate-200 bg-white p-4 transition"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <p className="flex items-center gap-1.5 text-sm font-medium text-slate-900">
                      {r.featured && (
                        <Star className="h-3.5 w-3.5 shrink-0 fill-amber-400 text-amber-400" />
                      )}
                      <span className="truncate">{r.title}</span>
                    </p>
                    <p className="mt-0.5 truncate text-xs text-slate-500">
                      /{r.slug}
                      {r.author ? ` · ${r.author}` : ""}
                    </p>
                  </div>
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-x-2.5 gap-y-1.5 text-xs text-slate-500">
                  <span className="inline-flex items-center rounded-full bg-slate-100 px-2 py-0.5 font-medium capitalize text-slate-700">
                    {prettyKind(r.kind)}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <FileText className="h-3 w-3" />
                    {r.content_type}
                  </span>
                  <span className="inline-flex items-center gap-1 tabular-nums">
                    <Calendar className="h-3 w-3" />
                    {formatDate(r.published_at)}
                  </span>
                </div>

                <div className="mt-3 flex justify-end border-t border-slate-100 pt-2.5">
                  <Link
                    href={`/admin/resources/${r.id}/edit`}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-blue-800 active:bg-blue-900"
                  >
                    <Pencil className="h-3 w-3" />
                    Edit
                  </Link>
                </div>
              </li>
            ))}
          </ul>

          {/* Desktop table */}
          <div className="hidden overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm sm:block">
            <table className="w-full text-sm">
              <thead className="bg-slate-50/80 text-left text-[11px] uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-3 font-medium">Title</th>
                  <th className="px-5 py-3 font-medium">Kind</th>
                  <th className="hidden px-5 py-3 font-medium md:table-cell">
                    Type
                  </th>
                  <th className="hidden px-5 py-3 font-medium lg:table-cell">
                    Published
                  </th>
                  <th className="px-5 py-3 text-right font-medium">
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((r) => (
                  <tr
                    key={r.id}
                    className="group transition-colors hover:bg-slate-50/70"
                  >
                    <td className="max-w-[280px] px-5 py-3">
                      <div className="flex items-center gap-1.5 font-medium text-slate-900">
                        {r.featured && (
                          <Star className="h-3.5 w-3.5 shrink-0 fill-amber-400 text-amber-400" />
                        )}
                        <span className="truncate">{r.title}</span>
                      </div>
                      <div className="truncate text-xs text-slate-500">
                        /{r.slug}
                        {r.author ? ` • ${r.author}` : ""}
                      </div>
                    </td>
                    <td className="px-5 py-3">
                      <span className="inline-flex rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium capitalize text-slate-700">
                        {prettyKind(r.kind)}
                      </span>
                    </td>
                    <td className="hidden px-5 py-3 md:table-cell">
                      <span className="inline-flex items-center gap-1 text-xs text-slate-600">
                        <FileText className="h-3 w-3" />
                        {r.content_type}
                      </span>
                    </td>
                    <td className="hidden px-5 py-3 lg:table-cell">
                      <div className="flex items-center gap-1 whitespace-nowrap text-xs text-slate-500 tabular-nums">
                        <Calendar className="h-3 w-3" />
                        {formatDate(r.published_at)}
                      </div>
                    </td>
                    <td className="px-5 py-3 text-right">
                      <Link
                        href={`/admin/resources/${r.id}/edit`}
                        className="inline-flex items-center gap-1 rounded-lg bg-blue-700 px-2.5 py-1 text-xs font-semibold text-white transition hover:bg-blue-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/40"
                      >
                        <Pencil className="h-3 w-3" />
                        Edit
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Count footer */}
          <p className="text-xs text-slate-400 tabular-nums">
            {filtered.length} resource{filtered.length === 1 ? "" : "s"}
            {hasFilters && ` (of ${rows.length})`}
          </p>
        </>
      )}
    </div>
  );
}

/* ---------------- Empty state ---------------- */

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-white px-6 py-16 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
        <Inbox className="h-5 w-5" />
      </div>
      <h3 className="mt-4 text-sm font-medium text-slate-900">
        No resources yet
      </h3>
      <p className="mt-1 max-w-xs text-xs leading-relaxed text-slate-500">
        Publish your first publication, blog post, or policy brief to get
        started.
      </p>
      <Link
        href="/admin/resources/new"
        className="mt-4 inline-flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-800 active:bg-blue-900"
      >
        <Plus className="h-4 w-4" />
        New resource
      </Link>
    </div>
  );
}
