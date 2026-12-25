"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Plus,
  Pencil,
  Trash2,
  Eye,
  EyeOff,
  Loader2,
  ImageIcon,
  ArrowRight,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { heroApi } from "@/lib/admin/hero";

type Row = {
  id: string;
  eyebrow: string;
  title: string;
  description: string;
  image: string;
  cta_label: string;
  cta_href: string;
  cta_secondary_label: string | null;
  cta_secondary_href: string | null;
  display_order: number;
  published: boolean;
};

export default function HeroPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [rows, setRows] = useState<Row[]>([]);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  /* ---- Load ---- */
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
      .from("hero_slides")
      .select(
        "id, eyebrow, title, description, image, cta_label, cta_href, cta_secondary_label, cta_secondary_href, display_order, published",
      )
      .order("display_order", { ascending: true })
      .order("created_at", { ascending: false });

    setRows((data ?? []) as Row[]);
    setLoading(false);
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* ---- Toggle publish ---- */
  async function handleTogglePublish(row: Row) {
    setBusyId(row.id);
    setError(null);

    const next = !row.published;

    setRows((prev) =>
      prev.map((r) => (r.id === row.id ? { ...r, published: next } : r)),
    );

    const result = await heroApi.togglePublish(row.id, next);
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

  /* ---- Delete ---- */
  async function handleDelete(row: Row) {
    if (
      !confirm(
        `Delete slide "${row.title}"?\n\nThis will also remove its image from storage.`,
      )
    ) {
      return;
    }

    setBusyId(row.id);
    setError(null);

    const snapshot = rows;
    setRows((prev) => prev.filter((r) => r.id !== row.id));

    const result = await heroApi.delete(row.id);
    setBusyId(null);

    if (!result.ok) {
      setRows(snapshot);
      setError(result.error);
    }
  }

  /* ---- Loading ---- */
  if (loading) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-slate-400" />
      </div>
    );
  }

  const liveCount = rows.filter((r) => r.published).length;
  const draftCount = rows.length - liveCount;

  return (
    <div className="mx-auto w-full max-w-7xl space-y-5 px-4 py-6 sm:space-y-6 sm:px-6 sm:py-8 lg:px-8">
      {/* ---- Header ---- */}
      <header className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <h1 className="text-xl font-semibold tracking-tight text-slate-900 sm:text-2xl">
            Hero slides
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Slides shown in the homepage carousel.
          </p>
        </div>
        <Link
          href="/admin/hero/new"
          className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-800 active:bg-blue-900 sm:w-auto"
        >
          <Plus className="h-4 w-4" />
          New slide
        </Link>
      </header>

      {/* ---- Error ---- */}
      {error && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      {/* ---- Content ---- */}
      {rows.length === 0 ? (
        <EmptyState />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {rows.map((r) => {
            const isBusy = busyId === r.id;

            return (
              <article
                key={r.id}
                className="group relative flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-shadow duration-200 hover:shadow-md"
              >
                {/* Image */}
                <div className="relative aspect-[16/9] w-full overflow-hidden bg-slate-100">
                  <img
                    src={r.image}
                    alt={r.title}
                    className={`h-full w-full object-cover transition-all duration-500 ${
                      r.published ? "" : "saturate-50 opacity-90"
                    }`}
                  />

                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />

                  {/* Status badge — top-left */}
                  <div className="absolute left-2 top-2">
                    {r.published ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-white/90 px-2 py-0.5 text-[10px] font-medium text-emerald-700 shadow-sm backdrop-blur">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                        Live
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full bg-white/90 px-2 py-0.5 text-[10px] font-medium text-slate-600 shadow-sm backdrop-blur">
                        <span className="h-1.5 w-1.5 rounded-full bg-slate-400" />
                        Draft
                      </span>
                    )}
                  </div>

                  {/* Order badge — top-right */}
                  <div className="absolute right-2 top-2">
                    <span className="inline-flex items-center rounded-full bg-slate-900/70 px-2 py-0.5 text-[10px] font-medium text-white backdrop-blur">
                      #{r.display_order}
                    </span>
                  </div>

                  {/*
                   * Action buttons — bottom-right.
                   * Always visible on touch / small screens.
                   * Fade in on hover only on md+ where hover is reliable.
                   */}
                  <div
                    className="absolute bottom-2 right-2 flex gap-1 opacity-100 transition-opacity duration-200 focus-within:opacity-100 md:opacity-0 md:group-hover:opacity-100"
                  >
                    <button
                      type="button"
                      onClick={() => handleTogglePublish(r)}
                      disabled={isBusy}
                      className="rounded-lg bg-white/90 p-2 text-slate-700 shadow-sm backdrop-blur transition hover:bg-white hover:text-slate-900 active:bg-slate-100 disabled:opacity-60 md:p-1.5"
                      aria-label={r.published ? "Unpublish slide" : "Publish slide"}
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
                      href={`/admin/hero/${r.id}/edit`}
                      className="rounded-lg bg-white/90 p-2 text-slate-700 shadow-sm backdrop-blur transition hover:bg-white hover:text-slate-900 active:bg-slate-100 md:p-1.5"
                      aria-label="Edit slide"
                      title="Edit"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </Link>

                    <button
                      type="button"
                      onClick={() => handleDelete(r)}
                      disabled={isBusy}
                      className="rounded-lg bg-white/90 p-2 text-red-600 shadow-sm backdrop-blur transition hover:bg-white active:bg-red-50 disabled:opacity-60 md:p-1.5"
                      aria-label="Delete slide"
                      title="Delete"
                    >
                      {isBusy ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Trash2 className="h-3.5 w-3.5" />
                      )}
                    </button>
                  </div>
                </div>

                {/* Content preview */}
                <div className="flex flex-1 flex-col space-y-2 p-4">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-blue-600">
                    {r.eyebrow}
                  </p>
                  <p className="line-clamp-2 text-sm font-semibold text-slate-900">
                    {r.title}
                  </p>
                  <p className="line-clamp-2 text-xs text-slate-500">
                    {r.description}
                  </p>

                  <div className="flex flex-wrap items-center gap-1.5 pt-1">
                    <span className="inline-flex items-center gap-1 rounded bg-blue-50 px-2 py-0.5 text-[10px] font-medium text-blue-700">
                      {r.cta_label}
                      <ArrowRight className="h-2.5 w-2.5" />
                    </span>
                    {r.cta_secondary_label && (
                      <span className="inline-flex items-center rounded bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-600">
                        {r.cta_secondary_label}
                      </span>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* ---- Footer count ---- */}
      {rows.length > 0 && (
        <p className="text-xs text-slate-400">
          {rows.length} slide{rows.length === 1 ? "" : "s"} ·{" "}
          <span className="text-emerald-600">{liveCount} live</span>
          {draftCount > 0 && (
            <>
              {" · "}
              <span>
                {draftCount} draft{draftCount === 1 ? "" : "s"}
              </span>
            </>
          )}
        </p>
      )}
    </div>
  );
}

/* ============================================================
   EmptyState
   ============================================================ */
function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-white px-6 py-16 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
        <ImageIcon className="h-5 w-5" />
      </div>
      <h3 className="mt-4 text-sm font-medium text-slate-900">
        No hero slides yet
      </h3>
      <p className="mt-1 max-w-xs text-xs leading-relaxed text-slate-500">
        The homepage carousel is empty. Add your first slide to get started.
      </p>
      <Link
        href="/admin/hero/new"
        className="mt-4 inline-flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-800 active:bg-blue-900"
      >
        <Plus className="h-4 w-4" />
        New slide
      </Link>
    </div>
  );
}
