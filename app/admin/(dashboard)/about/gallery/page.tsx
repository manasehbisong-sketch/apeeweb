"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Plus,
  Search,
  Trash2,
  Pencil,
  Eye,
  EyeOff,
  Loader2,
  Image as ImageIcon,
  X,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { galleryApi } from "@/lib/admin/gallery";

type Row = {
  id: string;
  src: string;
  alt: string;
  caption: string | null;
  category: string;
  aspect: number;
  display_order: number;
  published: boolean;
};

export default function GalleryPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [rows, setRows] = useState<Row[]>([]);
  const [q, setQ] = useState("");
  const [category, setCategory] = useState("all");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [bulkBusy, setBulkBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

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
      .from("gallery")
      .select(
        "id, src, alt, caption, category, aspect, display_order, published",
      )
      .order("category", { ascending: true })
      .order("display_order", { ascending: true })
      .order("created_at", { ascending: false });

    setRows((data ?? []) as Row[]);
    setLoading(false);
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const categories = useMemo(
    () => Array.from(new Set(rows.map((r) => r.category))).sort(),
    [rows],
  );

  const filtered = useMemo(() => {
    return rows.filter((r) => {
      if (category !== "all" && r.category !== category) return false;
      if (!q) return true;
      const needle = q.toLowerCase();
      return (
        r.alt.toLowerCase().includes(needle) ||
        (r.caption ?? "").toLowerCase().includes(needle) ||
        r.category.toLowerCase().includes(needle)
      );
    });
  }, [rows, q, category]);

  const stats = useMemo(() => {
    const total = filtered.length;
    const live = filtered.filter((r) => r.published).length;
    return { total, live, draft: total - live };
  }, [filtered]);

  const hasFilters = Boolean(q) || category !== "all";

  async function handleTogglePublish(row: Row) {
    setBusyId(row.id);
    setError(null);
    const next = !row.published;

    setRows((prev) =>
      prev.map((r) => (r.id === row.id ? { ...r, published: next } : r)),
    );

    const result = await galleryApi.togglePublish(row.id, next);
    setBusyId(null);

    if (!result.ok) {
      setRows((prev) =>
        prev.map((r) =>
          r.id === row.id ? { ...r, published: row.published } : r,
        ),
      );
      setError(result.error);
    }
  }

  async function handleDelete(row: Row) {
    if (
      !confirm(`Delete this image?\n\n"${row.alt}"\n\nThis cannot be undone.`)
    ) {
      return;
    }

    setBusyId(row.id);
    setError(null);
    const snapshot = rows;
    setRows((prev) => prev.filter((r) => r.id !== row.id));

    const result = await galleryApi.delete(row.id);
    setBusyId(null);

    if (!result.ok) {
      setRows(snapshot);
      setError(result.error);
    }
  }

  async function handleBulkPublish(publish: boolean) {
    const targets = filtered.filter((r) => r.published !== publish);
    if (targets.length === 0) return;

    if (
      !confirm(
        `${publish ? "Publish" : "Unpublish"} ${targets.length} image${
          targets.length === 1 ? "" : "s"
        }?`,
      )
    ) {
      return;
    }

    setBulkBusy(true);
    setError(null);

    const snapshot = rows;
    const targetIds = new Set(targets.map((r) => r.id));
    setRows((prev) =>
      prev.map((r) => (targetIds.has(r.id) ? { ...r, published: publish } : r)),
    );

    const results = await Promise.all(
      targets.map((r) => galleryApi.togglePublish(r.id, publish)),
    );

    setBulkBusy(false);

    const failed = results.filter((r) => !r.ok);
    if (failed.length > 0) {
      setRows(snapshot);
      setError(
        `${failed.length} update${failed.length === 1 ? "" : "s"} failed.`,
      );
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
    <div className="mx-auto w-full max-w-7xl space-y-5 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      {/* Header */}
      <header className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-slate-900 sm:text-2xl">
            Gallery
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Photos and images shown on the public site.
          </p>
        </div>
        <Link
          href="/admin/about/gallery/new"
          className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-800 active:bg-blue-900 sm:w-auto"
        >
          <Plus className="h-4 w-4" />
          Add images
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

      {/* Toolbar: search + category dropdown + bulk (only when filtered) */}
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
        <div className="relative w-full sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search…"
            aria-label="Search gallery"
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

        {categories.length > 0 && (
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            aria-label="Filter by category"
            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 sm:w-auto"
          >
            <option value="all">All categories ({rows.length})</option>
            {categories.map((c) => (
              <option key={c} value={c}>
                {c} ({rows.filter((r) => r.category === c).length})
              </option>
            ))}
          </select>
        )}

        {filtered.length > 0 && (
          <div className="flex items-center gap-2 sm:ml-auto">
            <button
              type="button"
              onClick={() => handleBulkPublish(true)}
              disabled={bulkBusy || stats.draft === 0}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-600 transition hover:bg-slate-50 active:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40 sm:flex-initial"
              title={
                stats.draft === 0
                  ? "All filtered images are already live"
                  : `Publish ${stats.draft} draft image(s)`
              }
            >
              {bulkBusy ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Eye className="h-3.5 w-3.5" />
              )}
              Publish {stats.draft > 0 ? `(${stats.draft})` : "all"}
            </button>
            <button
              type="button"
              onClick={() => handleBulkPublish(false)}
              disabled={bulkBusy || stats.live === 0}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-600 transition hover:bg-slate-50 active:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40 sm:flex-initial"
              title={
                stats.live === 0
                  ? "No live images in this view"
                  : `Unpublish ${stats.live} image(s)`
              }
            >
              <EyeOff className="h-3.5 w-3.5" />
              Unpublish
            </button>
          </div>
        )}
      </div>

      {/* Grid */}
      {rows.length === 0 ? (
        <EmptyState />
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-white px-6 py-16 text-center">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-slate-400">
            <Search className="h-4 w-4" />
          </div>
          <h3 className="mt-3 text-sm font-medium text-slate-900">
            No matches
          </h3>
          <p className="mt-1 max-w-xs text-xs text-slate-500">
            Try a different search or category.
          </p>
          {hasFilters && (
            <button
              type="button"
              onClick={() => {
                setQ("");
                setCategory("all");
              }}
              className="mt-3 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
            >
              Clear filters
            </button>
          )}
        </div>
      ) : (
        <div className="columns-2 gap-3 sm:columns-3 sm:gap-3 lg:columns-4 xl:columns-5">
          {filtered.map((r) => {
            const isBusy = busyId === r.id;
            return (
              <figure
                key={r.id}
                className="group relative mb-3 block w-full break-inside-avoid overflow-hidden rounded-lg bg-slate-100"
              >
                <img
                  src={r.src}
                  alt={r.alt}
                  loading="lazy"
                  className={`block h-auto w-full object-cover transition-opacity duration-200 ${
                    r.published ? "" : "opacity-70"
                  }`}
                />

                {/* Draft marker — small dot, only when draft */}
                {!r.published && (
                  <span
                    className="absolute left-2 top-2 h-1.5 w-1.5 rounded-full bg-amber-400 ring-2 ring-white/80"
                    aria-label="Draft"
                    title="Draft"
                  />
                )}

                {/* Actions — always visible on mobile, hover-reveal on desktop */}
                <div className="absolute right-1.5 top-1.5 flex gap-1 opacity-100 transition-opacity focus-within:opacity-100 md:opacity-0 md:group-hover:opacity-100">
                  <button
                    type="button"
                    onClick={() => handleTogglePublish(r)}
                    disabled={isBusy || bulkBusy}
                    className="grid h-8 w-8 place-items-center rounded-md bg-white/95 text-slate-700 shadow-sm transition hover:bg-white hover:text-slate-900 active:bg-slate-100 disabled:opacity-50"
                    aria-label={r.published ? "Unpublish" : "Publish"}
                    title={r.published ? "Unpublish" : "Publish"}
                  >
                    {isBusy ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : r.published ? (
                      <EyeOff className="h-3.5 w-3.5" />
                    ) : (
                      <Eye className="h-3.5 w-3.5" />
                    )}
                  </button>
                  <Link
                    href={`/admin/gallery/${r.id}/edit`}
                    className="grid h-8 w-8 place-items-center rounded-md bg-white/95 text-slate-700 shadow-sm transition hover:bg-white hover:text-slate-900 active:bg-slate-100"
                    aria-label={`Edit ${r.alt}`}
                    title="Edit"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </Link>
                  <button
                    type="button"
                    onClick={() => handleDelete(r)}
                    disabled={isBusy || bulkBusy}
                    className="grid h-8 w-8 place-items-center rounded-md bg-white/95 text-red-600 shadow-sm transition hover:bg-white active:bg-red-50 disabled:opacity-50"
                    aria-label={`Delete ${r.alt}`}
                    title="Delete"
                  >
                    {isBusy ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Trash2 className="h-3.5 w-3.5" />
                    )}
                  </button>
                </div>

                {/* Caption overlay — only if there's a caption, only on hover at md+ */}
                {r.caption && (
                  <figcaption className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-900/80 to-transparent p-2.5 pt-6 text-[11px] leading-snug text-white opacity-100 transition-opacity md:opacity-0 md:group-hover:opacity-100">
                    <p className="line-clamp-2">{r.caption}</p>
                  </figcaption>
                )}
              </figure>
            );
          })}
        </div>
      )}

      {/* Footer count — quiet */}
      {filtered.length > 0 && (
        <p className="text-xs text-slate-400 tabular-nums">
          {stats.total} image{stats.total === 1 ? "" : "s"}
          {stats.draft > 0 && ` · ${stats.draft} draft`}
          {category !== "all" && ` · ${category}`}
        </p>
      )}
    </div>
  );
}

/* ---------------- Empty state ---------------- */

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-white px-6 py-16 text-center">
      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-slate-400">
        <ImageIcon className="h-4 w-4" />
      </div>
      <h3 className="mt-3 text-sm font-medium text-slate-900">
        No images yet
      </h3>
      <p className="mt-1 max-w-xs text-xs text-slate-500">
        Add your first gallery images to get started.
      </p>
      <Link
        href="/admin/about/gallery/new"
        className="mt-4 inline-flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-800 active:bg-blue-900"
      >
        <Plus className="h-4 w-4" />
        Add images
      </Link>
    </div>
  );
}
