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
  Building2,
  ArrowUp,
  ArrowDown,
  X,
  ExternalLink,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { partnersApi, type PartnerRow } from "@/lib/admin/partners";

function initials(name: string) {
  return (
    name
      .replace(/\(.*\)/g, "")
      .trim()
      .split(/\s+/)
      .filter((w) => w.length > 2)
      .map((w) => w[0])
      .slice(0, 2)
      .join("")
      .toUpperCase() || "??"
  );
}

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

function Logo({ name, url }: { name: string; url: string | null }) {
  if (url) {
    // eslint-disable-next-line @next/next/no-img-element
    return (
      <img
        src={url}
        alt={name}
        className="h-10 w-10 shrink-0 rounded-lg border border-slate-100 bg-slate-50 object-contain"
      />
    );
  }
  return (
    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-blue-500 to-blue-700 text-xs font-semibold text-white">
      {initials(name)}
    </div>
  );
}

export default function PartnersAdminPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [rows, setRows] = useState<PartnerRow[]>([]);
  const [q, setQ] = useState("");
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
      .from("partners")
      .select("*")
      .order("display_order", { ascending: true })
      .order("name", { ascending: true });

    setRows((data ?? []) as PartnerRow[]);
    setLoading(false);
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filtered = useMemo(() => {
    if (!q) return rows;
    const needle = q.toLowerCase();
    return rows.filter(
      (r) =>
        r.name.toLowerCase().includes(needle) ||
        (r.short ?? "").toLowerCase().includes(needle),
    );
  }, [rows, q]);

  async function handleTogglePublish(row: PartnerRow) {
    setBusyId(row.id);
    setError(null);
    const next = !row.published;

    setRows((prev) =>
      prev.map((r) => (r.id === row.id ? { ...r, published: next } : r)),
    );

    const result = await partnersApi.update(row.id, { published: next });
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

  async function handleDelete(row: PartnerRow) {
    if (!confirm(`Delete "${row.name}"?\n\nThis cannot be undone.`)) return;

    setBusyId(row.id);
    setError(null);

    const snapshot = rows;
    setRows((prev) => prev.filter((r) => r.id !== row.id));

    const result = await partnersApi.delete(row.id);
    setBusyId(null);

    if (!result.ok) {
      setRows(snapshot);
      setError(result.error);
    }
  }

  async function handleMove(row: PartnerRow, direction: "up" | "down") {
    const sorted = [...rows].sort((a, b) => {
      if (a.display_order !== b.display_order)
        return a.display_order - b.display_order;
      return a.name.localeCompare(b.name);
    });

    const idx = sorted.findIndex((r) => r.id === row.id);
    if (idx === -1) return;

    const swapIdx = direction === "up" ? idx - 1 : idx + 1;
    if (swapIdx < 0 || swapIdx >= sorted.length) return;

    const next = [...sorted];
    [next[idx], next[swapIdx]] = [next[swapIdx], next[idx]];

    const reordered = next.map((r, i) => ({ ...r, display_order: i }));

    setBusyId(row.id);
    setError(null);
    setRows(reordered);

    const result = await partnersApi.reorder(reordered.map((r) => r.id));
    setBusyId(null);

    if (!result.ok) {
      setRows(rows);
      setError(result.error);
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-slate-400" />
      </div>
    );
  }

  const hasSearch = Boolean(q);
  const canReorder = !hasSearch;

  return (
    <div className="mx-auto w-full max-w-7xl space-y-5 px-4 py-6 sm:space-y-6 sm:px-6 sm:py-8 lg:px-8">
      {/* Header */}
      <header className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <h1 className="text-xl font-semibold tracking-tight text-slate-900 sm:text-2xl">
            Partners
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Schools, institutes, and organizations shown on the public About
            page.
          </p>
        </div>
        <Link
          href="/admin/about/partners/new"
          className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-800 active:bg-blue-900 sm:w-auto"
        >
          <Plus className="h-4 w-4" />
          Add partner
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

      {/* Search */}
      <div className="relative w-full sm:max-w-sm">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search name or short code…"
          aria-label="Search partners"
          className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-9 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
        />
        {hasSearch && (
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

      {/* Content */}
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
            Try a different search term.
          </p>
          {hasSearch && (
            <button
              type="button"
              onClick={() => setQ("")}
              className="mt-3 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
            >
              Clear search
            </button>
          )}
        </div>
      ) : (
        <>
          {/* Mobile cards */}
          <ul className="space-y-2.5 sm:hidden">
            {filtered.map((r, idx) => {
              const isBusy = busyId === r.id;
              const isFirst = idx === 0;
              const isLast = idx === filtered.length - 1;
              return (
                <li
                  key={r.id}
                  className="rounded-xl border border-slate-200 bg-white p-4 transition"
                >
                  <div className="flex items-start gap-3">
                    <Logo name={r.name} url={r.logo_url} />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-slate-900">
                            {r.name}
                          </p>
                          {r.short && (
                            <p className="mt-0.5 truncate text-xs text-slate-500">
                              {r.short}
                            </p>
                          )}
                        </div>
                        <StatusBadge published={r.published} />
                      </div>

                      {r.website_url && (
                        <a
                          href={r.website_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-1.5 inline-flex max-w-full items-center gap-1 truncate text-xs text-blue-700 hover:underline"
                        >
                          <span className="truncate">
                            {r.website_url.replace(/^https?:\/\//, "")}
                          </span>
                          <ExternalLink className="h-3 w-3 shrink-0" />
                        </a>
                      )}
                    </div>
                  </div>

                  <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5">
                    {/* Reorder */}
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => handleMove(r, "up")}
                        disabled={isBusy || isFirst || !canReorder}
                        className="rounded-md border border-slate-200 p-1.5 text-slate-600 transition hover:bg-slate-50 active:bg-slate-100 disabled:opacity-40"
                        aria-label={`Move ${r.name} up`}
                        title={canReorder ? "Move up" : "Clear search to reorder"}
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleMove(r, "down")}
                        disabled={isBusy || isLast || !canReorder}
                        className="rounded-md border border-slate-200 p-1.5 text-slate-600 transition hover:bg-slate-50 active:bg-slate-100 disabled:opacity-40"
                        aria-label={`Move ${r.name} down`}
                        title={canReorder ? "Move down" : "Clear search to reorder"}
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                      <span className="ml-1 text-[11px] text-slate-400 tabular-nums">
                        #{r.display_order}
                      </span>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => handleTogglePublish(r)}
                        disabled={isBusy}
                        className="rounded-lg p-2 text-slate-600 transition hover:bg-slate-100 active:bg-slate-200 disabled:opacity-50"
                        aria-label={
                          r.published
                            ? `Unpublish ${r.name}`
                            : `Publish ${r.name}`
                        }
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
                        href={`/admin/about/partners/${r.id}/edit`}
                        className="rounded-lg p-2 text-blue-700 transition hover:bg-blue-50 active:bg-blue-100"
                        aria-label={`Edit ${r.name}`}
                      >
                        <Pencil className="h-4 w-4" />
                      </Link>
                      <button
                        type="button"
                        onClick={() => handleDelete(r)}
                        disabled={isBusy}
                        className="rounded-lg p-2 text-red-500 transition hover:bg-red-50 hover:text-red-700 active:bg-red-100 disabled:opacity-50"
                        aria-label={`Delete ${r.name}`}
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
                  <th className="px-5 py-3 font-medium">Partner</th>
                  <th className="hidden px-5 py-3 font-medium md:table-cell">
                    Website
                  </th>
                  <th className="px-5 py-3 font-medium">Status</th>
                  <th className="px-5 py-3 text-right font-medium">
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((r, idx) => {
                  const isBusy = busyId === r.id;
                  const isFirst = idx === 0;
                  const isLast = idx === filtered.length - 1;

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
                              disabled={isBusy || isFirst || !canReorder}
                              className="rounded p-0.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-800 disabled:opacity-30"
                              title="Move up"
                              aria-label={`Move ${r.name} up`}
                            >
                              <ArrowUp className="h-3 w-3" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleMove(r, "down")}
                              disabled={isBusy || isLast || !canReorder}
                              className="rounded p-0.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-800 disabled:opacity-30"
                              title="Move down"
                              aria-label={`Move ${r.name} down`}
                            >
                              <ArrowDown className="h-3 w-3" />
                            </button>
                          </div>
                        </div>
                      </td>

                      <td className="max-w-[300px] px-5 py-3">
                        <div className="flex items-center gap-3">
                          <Logo name={r.name} url={r.logo_url} />
                          <div className="min-w-0">
                            <p className="truncate font-medium text-slate-900">
                              {r.name}
                            </p>
                            {r.short && (
                              <p className="truncate text-xs text-slate-500">
                                {r.short}
                              </p>
                            )}
                          </div>
                        </div>
                      </td>

                      <td className="hidden px-5 py-3 md:table-cell">
                        {r.website_url ? (
                          <a
                            href={r.website_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-block max-w-[180px] truncate text-xs text-blue-700 hover:underline"
                          >
                            {r.website_url.replace(/^https?:\/\//, "")}
                          </a>
                        ) : (
                          <span className="text-xs text-slate-400">—</span>
                        )}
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
                            href={`/admin/about/partners/${r.id}/edit`}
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
            {filtered.length} partner{filtered.length === 1 ? "" : "s"} ·{" "}
            {hasSearch ? "clear search to reorder" : "use ↑ ↓ to reorder"}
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
        <Building2 className="h-5 w-5" />
      </div>
      <h3 className="mt-4 text-sm font-medium text-slate-900">
        No partners yet
      </h3>
      <p className="mt-1 max-w-xs text-xs leading-relaxed text-slate-500">
        Add your first partner organization to get started.
      </p>
      <Link
        href="/admin/about/partners/new"
        className="mt-4 inline-flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-800 active:bg-blue-900"
      >
        <Plus className="h-4 w-4" />
        Add partner
      </Link>
    </div>
  );
}
