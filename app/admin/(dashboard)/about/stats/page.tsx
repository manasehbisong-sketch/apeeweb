"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Plus,
  Trash2,
  Pencil,
  Eye,
  EyeOff,
  Loader2,
  BarChart3,
  ArrowUp,
  ArrowDown,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { statsApi, type StatRow } from "@/lib/admin/stats";

function StatusBadge({ published }: { published: boolean }) {
  return published ? (
    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-700 ring-1 ring-inset ring-emerald-200">
      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
      Live
    </span>
  ) : (
    <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600 ring-1 ring-inset ring-slate-200">
      <span className="h-1.5 w-1.5 rounded-full bg-slate-400" />
      Draft
    </span>
  );
}

export default function StatsAdminPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [rows, setRows] = useState<StatRow[]>([]);
  const [busyId, setBusyId] = useState<string | null>(null);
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
      .from("stats")
      .select("*")
      .order("display_order", { ascending: true })
      .order("label", { ascending: true });

    setRows((data ?? []) as StatRow[]);
    setLoading(false);
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleTogglePublish(row: StatRow) {
    setBusyId(row.id);
    setError(null);
    const next = !row.published;

    setRows((prev) =>
      prev.map((r) => (r.id === row.id ? { ...r, published: next } : r)),
    );

    const result = await statsApi.update(row.id, { published: next });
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

  async function handleDelete(row: StatRow) {
    if (!confirm(`Delete stat "${row.label}"?\n\nThis cannot be undone.`)) {
      return;
    }

    setBusyId(row.id);
    setError(null);
    const snapshot = rows;
    setRows((prev) => prev.filter((r) => r.id !== row.id));

    const result = await statsApi.delete(row.id);
    setBusyId(null);

    if (!result.ok) {
      setRows(snapshot);
      setError(result.error);
    }
  }

  async function handleMove(row: StatRow, direction: "up" | "down") {
    const idx = rows.findIndex((r) => r.id === row.id);
    if (idx === -1) return;

    const swapIdx = direction === "up" ? idx - 1 : idx + 1;
    if (swapIdx < 0 || swapIdx >= rows.length) return;

    const next = [...rows];
    [next[idx], next[swapIdx]] = [next[swapIdx], next[idx]];
    const reordered = next.map((r, i) => ({ ...r, display_order: i }));

    setBusyId(row.id);
    setError(null);
    setRows(reordered);

    const result = await statsApi.reorder(reordered.map((r) => r.id));
    setBusyId(null);

    if (!result.ok) {
      setRows(rows);
      setError(result.error);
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
    <div className="mx-auto w-full max-w-5xl space-y-5 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      {/* Header */}
      <header className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <h1 className="text-xl font-semibold tracking-tight text-slate-900 sm:text-2xl">
            Stats
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Editable counters shown on the home and About pages.
          </p>
        </div>
        <Link
          href="/admin/about/stats/new"
          className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-800 active:bg-blue-900 sm:w-auto"
        >
          <Plus className="h-4 w-4" />
          Add stat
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

      {rows.length === 0 ? (
        <EmptyState />
      ) : (
        <>
          {/* Mobile cards */}
          <ul className="space-y-2.5 sm:hidden">
            {rows.map((r, idx) => {
              const isBusy = busyId === r.id;
              const isFirst = idx === 0;
              const isLast = idx === rows.length - 1;
              return (
                <li
                  key={r.id}
                  className="rounded-xl border border-slate-200 bg-white p-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <p className="text-2xl font-bold leading-none tabular-nums text-slate-900">
                        {r.value}
                      </p>
                      <p className="mt-1.5 text-sm font-medium text-slate-900">
                        {r.label}
                      </p>
                      {r.description && (
                        <p className="mt-0.5 line-clamp-2 text-xs text-slate-500">
                          {r.description}
                        </p>
                      )}
                    </div>
                    <StatusBadge published={r.published} />
                  </div>

                  <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5">
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => handleMove(r, "up")}
                        disabled={isBusy || isFirst}
                        className="rounded-md border border-slate-200 p-1.5 text-slate-600 transition hover:bg-slate-50 active:bg-slate-100 disabled:opacity-40"
                        aria-label={`Move ${r.label} up`}
                        title="Move up"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleMove(r, "down")}
                        disabled={isBusy || isLast}
                        className="rounded-md border border-slate-200 p-1.5 text-slate-600 transition hover:bg-slate-50 active:bg-slate-100 disabled:opacity-40"
                        aria-label={`Move ${r.label} down`}
                        title="Move down"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                      <span className="ml-1 text-[11px] text-slate-400 tabular-nums">
                        #{r.display_order}
                      </span>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => handleTogglePublish(r)}
                        disabled={isBusy}
                        className="rounded-lg p-2 text-slate-600 transition hover:bg-slate-100 active:bg-slate-200 disabled:opacity-50"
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
                        href={`/admin/about/stats/${r.id}/edit`}
                        className="rounded-lg p-2 text-blue-700 transition hover:bg-blue-50 active:bg-blue-100"
                        aria-label={`Edit ${r.label}`}
                      >
                        <Pencil className="h-4 w-4" />
                      </Link>
                      <button
                        type="button"
                        onClick={() => handleDelete(r)}
                        disabled={isBusy}
                        className="rounded-lg p-2 text-red-500 transition hover:bg-red-50 hover:text-red-700 active:bg-red-100 disabled:opacity-50"
                        aria-label={`Delete ${r.label}`}
                      >
                        {isBusy ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Trash2 className="h-4 w-4" />
                        )}
                      </button>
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
                  <th className="w-14 px-3 py-3 font-medium">Order</th>
                  <th className="px-5 py-3 font-medium">Stat</th>
                  <th className="hidden px-5 py-3 font-medium lg:table-cell">
                    Key
                  </th>
                  <th className="px-5 py-3 font-medium">Status</th>
                  <th className="px-5 py-3 text-right font-medium">
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {rows.map((r, idx) => {
                  const isBusy = busyId === r.id;
                  const isFirst = idx === 0;
                  const isLast = idx === rows.length - 1;

                  return (
                    <tr
                      key={r.id}
                      className="group transition-colors hover:bg-slate-50/70"
                    >
                      <td className="px-3 py-3">
                        <div className="flex items-center gap-1">
                          <span className="w-5 text-xs tabular-nums text-slate-500">
                            {r.display_order}
                          </span>
                          <div className="flex flex-col">
                            <button
                              type="button"
                              onClick={() => handleMove(r, "up")}
                              disabled={isBusy || isFirst}
                              className="rounded p-0.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-800 disabled:opacity-30"
                              title="Move up"
                              aria-label={`Move ${r.label} up`}
                            >
                              <ArrowUp className="h-3 w-3" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleMove(r, "down")}
                              disabled={isBusy || isLast}
                              className="rounded p-0.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-800 disabled:opacity-30"
                              title="Move down"
                              aria-label={`Move ${r.label} down`}
                            >
                              <ArrowDown className="h-3 w-3" />
                            </button>
                          </div>
                        </div>
                      </td>

                      <td className="max-w-md px-5 py-3">
                        <div className="flex items-baseline gap-3">
                          <span className="text-lg font-bold leading-none tabular-nums text-slate-900">
                            {r.value}
                          </span>
                          <div className="min-w-0">
                            <p className="truncate font-medium text-slate-900">
                              {r.label}
                            </p>
                            {r.description && (
                              <p className="mt-0.5 line-clamp-1 text-xs text-slate-500">
                                {r.description}
                              </p>
                            )}
                          </div>
                        </div>
                      </td>

                      <td className="hidden px-5 py-3 lg:table-cell">
                        <code className="rounded bg-slate-100 px-1.5 py-0.5 text-[11px] text-slate-600">
                          {r.key}
                        </code>
                      </td>

                      <td className="px-5 py-3">
                        <StatusBadge published={r.published} />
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
                            href={`/admin/about/stats/${r.id}/edit`}
                            className="rounded-lg p-1.5 text-slate-500 opacity-0 transition hover:bg-slate-100 hover:text-slate-800 focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/40 group-hover:opacity-100"
                            aria-label="Edit"
                            title="Edit"
                          >
                            <Pencil className="h-4 w-4" />
                          </Link>
                          <button
                            type="button"
                            onClick={() => handleDelete(r)}
                            disabled={isBusy}
                            className="rounded-lg p-1.5 text-red-500 opacity-0 transition hover:bg-red-50 hover:text-red-700 focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500/40 disabled:opacity-50 group-hover:opacity-100"
                            aria-label="Delete"
                            title="Delete"
                          >
                            {isBusy ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                              <Trash2 className="h-4 w-4" />
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <p className="text-xs text-slate-400 tabular-nums">
            {rows.length} stat{rows.length === 1 ? "" : "s"} ·{" "}
            <span className="text-emerald-600">
              {rows.filter((r) => r.published).length} live
            </span>{" "}
            · reorder using ↑ ↓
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
        <BarChart3 className="h-5 w-5" />
      </div>
      <h3 className="mt-4 text-sm font-medium text-slate-900">
        No stats yet
      </h3>
      <p className="mt-1 max-w-xs text-xs leading-relaxed text-slate-500">
        Add your first stat to feature it on the public site.
      </p>
      <Link
        href="/admin/about/stats/new"
        className="mt-4 inline-flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-800 active:bg-blue-900"
      >
        <Plus className="h-4 w-4" />
        Add stat
      </Link>
    </div>
  );
}
