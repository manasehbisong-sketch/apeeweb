"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Plus,
  Search,
  Pencil,
  MapPin,
  Eye,
  EyeOff,
  Loader2,
  FolderOpen,
  X,
  ExternalLink,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

type Row = {
  id: string;
  slug: string;
  title: string;
  summary: string;
  image: string | null;
  location: string | null;
  status: string;
  category: string | null;
  badge: string | null;
  published: boolean;
  recruiting: boolean;
  display_order: number;
  created_at: string;
};

export default function ProgramsPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [rows, setRows] = useState<Row[]>([]);
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("all");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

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
        .from("programs")
        .select(
          "id, slug, title, summary, image, location, status, category, badge, published, recruiting, display_order, created_at",
        )
        .order("display_order", { ascending: true })
        .order("created_at", { ascending: false });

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

  const statuses = useMemo(
    () => ["all", ...Array.from(new Set(rows.map((r) => r.status)))],
    [rows],
  );

  const filtered = useMemo(() => {
    return rows.filter((r) => {
      if (status !== "all" && r.status !== status) return false;
      if (!q) return true;
      const needle = q.toLowerCase();
      return (
        r.title.toLowerCase().includes(needle) ||
        r.slug.toLowerCase().includes(needle) ||
        (r.category ?? "").toLowerCase().includes(needle)
      );
    });
  }, [rows, q, status]);

  const hasFilters = Boolean(q) || status !== "all";

  /* ---- Quick publish toggle ---- */
  async function handleTogglePublish(row: Row) {
    setBusyId(row.id);
    setError(null);
    const next = !row.published;

    setRows((prev) =>
      prev.map((r) => (r.id === row.id ? { ...r, published: next } : r)),
    );

    /* Direct Supabase update (RLS-respecting). Edge function is create/update only. */
    const supabase = createClient();
    const { error: upErr } = await supabase
      .from("programs")
      .update({ published: next, updated_at: new Date().toISOString() })
      .eq("id", row.id);

    setBusyId(null);

    if (upErr) {
      setRows((prev) =>
        prev.map((r) =>
          r.id === row.id ? { ...r, published: row.published } : r,
        ),
      );
      setError(upErr.message);
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <Loader2 className="h-5 w-5 animate-spin text-slate-400" />
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-7xl space-y-5 px-4 py-6 sm:space-y-6 sm:px-6 sm:py-8 lg:px-8">
      {/* Header */}
      <header className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <h1 className="text-xl font-semibold tracking-tight text-slate-900 sm:text-2xl">
            Projects
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Programs and initiatives run by APEE.
          </p>
        </div>
        <Link
          href="/admin/programs/new"
          className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-800 active:bg-blue-900 sm:w-auto"
        >
          <Plus className="h-4 w-4" />
          New project
        </Link>
      </header>

      {error && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
        <div className="relative w-full sm:max-w-sm sm:flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search title, slug, category…"
            aria-label="Search projects"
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
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          aria-label="Filter by status"
          className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 sm:w-auto"
        >
          {statuses.map((s) => (
            <option key={s} value={s}>
              {s === "all" ? "All statuses" : s}
            </option>
          ))}
        </select>
      </div>

      {/* Empty / Content */}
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
                setStatus("all");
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
            {filtered.map((r) => {
              const isBusy = busyId === r.id;
              return (
                <li
                  key={r.id}
                  className="rounded-xl border border-slate-200 bg-white p-4"
                >
                  <div className="flex items-start gap-3">
                    {r.image ? (
                      <img
                        src={r.image}
                        alt=""
                        className="h-12 w-12 shrink-0 rounded-lg object-cover"
                      />
                    ) : (
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-400">
                        <FolderOpen className="h-5 w-5" />
                      </div>
                    )}

                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-slate-900">
                        {r.title}
                      </p>
                      <div className="mt-0.5 flex items-center gap-1 text-xs text-slate-500">
                        {r.location ? (
                          <>
                            <MapPin className="h-3 w-3 shrink-0" />
                            <span className="truncate">{r.location}</span>
                          </>
                        ) : (
                          <span className="truncate">/{r.slug}</span>
                        )}
                      </div>
                    </div>

                    {r.published ? (
                      <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700 ring-1 ring-inset ring-emerald-200">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                        Live
                      </span>
                    ) : (
                      <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600 ring-1 ring-inset ring-slate-200">
                        <span className="h-1.5 w-1.5 rounded-full bg-slate-400" />
                        Draft
                      </span>
                    )}
                  </div>

                  <div className="mt-3 flex flex-wrap items-center gap-1.5 text-xs">
                    <span className="inline-flex rounded-full bg-blue-50 px-2 py-0.5 font-medium text-blue-700 ring-1 ring-inset ring-blue-200">
                      {r.status}
                    </span>
                    {r.category && (
                      <span className="inline-flex rounded-full bg-slate-100 px-2 py-0.5 font-medium text-slate-600">
                        {r.category}
                      </span>
                    )}
                    {r.recruiting && (
                      <span className="inline-flex rounded-full bg-emerald-50 px-2 py-0.5 font-medium text-emerald-700 ring-1 ring-inset ring-emerald-200">
                        Recruiting
                      </span>
                    )}
                  </div>

                  <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5">
                    <button
                      type="button"
                      onClick={() => handleTogglePublish(r)}
                      disabled={isBusy}
                      className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-100 active:bg-slate-200 disabled:opacity-50"
                      aria-label={r.published ? "Unpublish project" : "Publish project"}
                    >
                      {isBusy ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : r.published ? (
                        <EyeOff className="h-3.5 w-3.5" />
                      ) : (
                        <Eye className="h-3.5 w-3.5" />
                      )}
                      {r.published ? "Unpublish" : "Publish"}
                    </button>

                    <div className="flex items-center gap-1">
                      {r.published && (
                        <Link
                          href={`/programs/${r.slug}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 active:bg-slate-200"
                          aria-label={`View ${r.title} on site`}
                        >
                          <ExternalLink className="h-4 w-4" />
                        </Link>
                      )}
                      <Link
                        href={`/admin/programs/${r.id}/edit`}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-blue-800 active:bg-blue-900"
                        aria-label={`Edit ${r.title}`}
                      >
                        <Pencil className="h-3 w-3" />
                        Edit
                      </Link>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>

          {/* Desktop table */}
          <div className="hidden overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm sm:block">
            <table className="w-full text-sm">
              <thead className="bg-slate-50/80 text-left text-[11px] uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-3 font-medium">Project</th>
                  <th className="hidden px-5 py-3 font-medium md:table-cell">
                    Category
                  </th>
                  <th className="px-5 py-3 font-medium">Status</th>
                  <th className="hidden px-5 py-3 font-medium lg:table-cell">
                    Visibility
                  </th>
                  <th className="px-5 py-3 text-right font-medium">
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((r) => {
                  const isBusy = busyId === r.id;
                  return (
                    <tr
                      key={r.id}
                      className="group transition-colors hover:bg-slate-50/70"
                    >
                      <td className="max-w-[320px] px-5 py-3">
                        <div className="flex items-center gap-3">
                          {r.image ? (
                            <img
                              src={r.image}
                              alt=""
                              className="h-10 w-10 shrink-0 rounded-lg object-cover"
                            />
                          ) : (
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-400">
                              <FolderOpen className="h-4 w-4" />
                            </div>
                          )}
                          <div className="min-w-0">
                            <p className="truncate font-medium text-slate-900">
                              {r.title}
                            </p>
                            <div className="flex items-center gap-1 text-xs text-slate-500">
                              {r.location ? (
                                <>
                                  <MapPin className="h-3 w-3 shrink-0" />
                                  <span className="truncate">{r.location}</span>
                                </>
                              ) : (
                                <span className="truncate">/{r.slug}</span>
                              )}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="hidden px-5 py-3 md:table-cell">
                        {r.category ? (
                          <span className="inline-flex rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700">
                            {r.category}
                          </span>
                        ) : (
                          <span className="text-xs text-slate-400">—</span>
                        )}
                      </td>

                      <td className="px-5 py-3">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="inline-flex rounded-full bg-blue-50 px-2 py-0.5 text-xs font-medium text-blue-700 ring-1 ring-inset ring-blue-200">
                            {r.status}
                          </span>
                          {r.recruiting && (
                            <span className="inline-flex rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-700 ring-1 ring-inset ring-emerald-200">
                              Recruiting
                            </span>
                          )}
                        </div>
                      </td>

                      <td className="hidden px-5 py-3 lg:table-cell">
                        {r.published ? (
                          <span className="inline-flex items-center gap-1 text-xs text-emerald-700">
                            <Eye className="h-3 w-3" />
                            Published
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                            <EyeOff className="h-3 w-3" />
                            Draft
                          </span>
                        )}
                      </td>

                      <td className="px-5 py-3">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => handleTogglePublish(r)}
                            disabled={isBusy}
                            className="rounded-lg p-1.5 text-slate-500 opacity-0 transition hover:bg-slate-100 hover:text-slate-800 focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/40 disabled:opacity-50 group-hover:opacity-100"
                            aria-label={r.published ? "Unpublish" : "Publish"}
                            title={r.published ? "Unpublish" : "Publish"}
                          >
                            {isBusy ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : r.published ? (
                              <EyeOff className="h-4 w-4" />
                            ) : (
                              <Eye className="h-4 w-4" />
                            )}
                          </button>
                          <Link
                            href={`/admin/programs/${r.id}/edit`}
                            className="inline-flex items-center gap-1 rounded-lg bg-blue-700 px-2.5 py-1 text-xs font-semibold text-white transition hover:bg-blue-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/40"
                            aria-label={`Edit ${r.title}`}
                          >
                            <Pencil className="h-3 w-3" />
                            Edit
                          </Link>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <p className="text-xs text-slate-400 tabular-nums">
            {filtered.length} project{filtered.length === 1 ? "" : "s"}
            {hasFilters && ` (of ${rows.length})`}
            {" · "}
            {filtered.filter((r) => r.published).length} live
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
        <FolderOpen className="h-5 w-5" />
      </div>
      <h3 className="mt-4 text-sm font-medium text-slate-900">
        No projects yet
      </h3>
      <p className="mt-1 max-w-xs text-xs leading-relaxed text-slate-500">
        Create your first project to feature it on the public site.
      </p>
      <Link
        href="/admin/programs/new"
        className="mt-4 inline-flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-800 active:bg-blue-900"
      >
        <Plus className="h-4 w-4" />
        New project
      </Link>
    </div>
  );
}
