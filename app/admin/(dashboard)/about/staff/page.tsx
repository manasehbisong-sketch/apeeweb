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
  Crown,
  UserCircle,
  X,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { staffApi } from "@/lib/admin/staff";

type Row = {
  id: string;
  name: string;
  role: string;
  credentials: string | null;
  image: string | null;
  tags: string[];
  is_founder: boolean;
  display_order: number;
  published: boolean;
};

function initials(name: string) {
  return name
    .split(/\s+/)
    .map((w) => w[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

function Avatar({ name, image }: { name: string; image: string | null }) {
  if (image) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={image}
        alt={name}
        className="h-10 w-10 shrink-0 rounded-full object-cover"
      />
    );
  }
  return (
    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-blue-700 text-xs font-semibold text-white">
      {initials(name)}
    </div>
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

export default function StaffPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [rows, setRows] = useState<Row[]>([]);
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
      .from("staff")
      .select(
        "id, name, role, credentials, image, tags, is_founder, display_order, published",
      )
      .order("display_order", { ascending: true })
      .order("name", { ascending: true });

    setRows((data ?? []) as Row[]);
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
        r.role.toLowerCase().includes(needle) ||
        (r.credentials ?? "").toLowerCase().includes(needle) ||
        r.tags.some((t) => t.toLowerCase().includes(needle)),
    );
  }, [rows, q]);

  async function handleTogglePublish(row: Row) {
    setBusyId(row.id);
    setError(null);

    const next = !row.published;

    setRows((prev) =>
      prev.map((r) => (r.id === row.id ? { ...r, published: next } : r)),
    );

    const result = await staffApi.update(row.id, { published: next });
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
      !confirm(`Delete "${row.name}"?\n\nThis cannot be undone.`)
    ) {
      return;
    }

    setBusyId(row.id);
    setError(null);

    const snapshot = rows;
    setRows((prev) => prev.filter((r) => r.id !== row.id));

    const result = await staffApi.delete(row.id);
    setBusyId(null);

    if (!result.ok) {
      setRows(snapshot);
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

  return (
    <div className="mx-auto w-full max-w-7xl space-y-5 px-4 py-6 sm:space-y-6 sm:px-6 sm:py-8 lg:px-8">
      {/* Header */}
      <header className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <h1 className="text-xl font-semibold tracking-tight text-slate-900 sm:text-2xl">
            Staff
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Team members shown on the public About page.
          </p>
        </div>
        <Link
          href="/admin/about/staff/new"
          className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-800 active:bg-blue-900 sm:w-auto"
        >
          <Plus className="h-4 w-4" />
          Add staff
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
          placeholder="Search name, role, tags…"
          aria-label="Search staff"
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
            {filtered.map((r) => {
              const isBusy = busyId === r.id;
              return (
                <li
                  key={r.id}
                  className="rounded-xl border border-slate-200 bg-white p-4 transition"
                >
                  <div className="flex items-start gap-3">
                    <Avatar name={r.name} image={r.image} />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <p className="truncate text-sm font-medium text-slate-900">
                          {r.name}
                        </p>
                        {r.is_founder && (
                          <Crown
                            className="h-3.5 w-3.5 shrink-0 text-amber-500"
                            aria-label="Founder"
                          />
                        )}
                      </div>
                      <p className="mt-0.5 truncate text-xs text-slate-500">
                        {r.role}
                        {r.credentials ? ` · ${r.credentials}` : ""}
                      </p>
                    </div>
                    <StatusBadge published={r.published} />
                  </div>

                  {r.tags.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1">
                      {r.tags.slice(0, 4).map((t) => (
                        <span
                          key={t}
                          className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium capitalize text-slate-600"
                        >
                          {t}
                        </span>
                      ))}
                      {r.tags.length > 4 && (
                        <span className="text-[10px] text-slate-400">
                          +{r.tags.length - 4}
                        </span>
                      )}
                    </div>
                  )}

                  <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5">
                    <span className="text-[11px] text-slate-400 tabular-nums">
                      Order #{r.display_order}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => handleTogglePublish(r)}
                        disabled={isBusy}
                        className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-100 active:bg-slate-200 disabled:opacity-50"
                        aria-label={
                          r.published ? "Unpublish member" : "Publish member"
                        }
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
                      <Link
                        href={`/admin/about/staff/${r.id}/edit`}
                        className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-blue-700 transition hover:bg-blue-50 active:bg-blue-100"
                        aria-label={`Edit ${r.name}`}
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        Edit
                      </Link>
                      <button
                        type="button"
                        onClick={() => handleDelete(r)}
                        disabled={isBusy}
                        className="rounded-lg p-2 text-red-500 transition hover:bg-red-50 hover:text-red-700 active:bg-red-100 disabled:opacity-50"
                        aria-label={`Delete ${r.name}`}
                      >
                        {isBusy ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Trash2 className="h-3.5 w-3.5" />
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
                  <th className="px-5 py-3 font-medium">Member</th>
                  <th className="hidden px-5 py-3 font-medium md:table-cell">
                    Tags
                  </th>
                  <th className="hidden px-5 py-3 font-medium lg:table-cell">
                    Order
                  </th>
                  <th className="px-5 py-3 font-medium">Status</th>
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
                      <td className="max-w-[280px] px-5 py-3">
                        <div className="flex items-center gap-3">
                          <Avatar name={r.name} image={r.image} />
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <p className="truncate font-medium text-slate-900">
                                {r.name}
                              </p>
                              {r.is_founder && (
                                <Crown
                                  className="h-3.5 w-3.5 shrink-0 text-amber-500"
                                  aria-label="Founder"
                                />
                              )}
                            </div>
                            <p className="flex items-center gap-1 text-xs text-slate-500">
                              <span className="truncate">{r.role}</span>
                              {r.credentials && (
                                <>
                                  <span className="shrink-0 text-slate-300">
                                    ·
                                  </span>
                                  <span
                                    className="max-w-[180px] truncate"
                                    title={r.credentials}
                                  >
                                    {r.credentials}
                                  </span>
                                </>
                              )}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="hidden px-5 py-3 md:table-cell">
                        {r.tags.length === 0 ? (
                          <span className="text-xs text-slate-400">—</span>
                        ) : (
                          <div className="flex flex-wrap gap-1">
                            {r.tags.slice(0, 3).map((t) => (
                              <span
                                key={t}
                                className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium capitalize text-slate-600"
                              >
                                {t}
                              </span>
                            ))}
                            {r.tags.length > 3 && (
                              <span className="text-[10px] text-slate-400">
                                +{r.tags.length - 3}
                              </span>
                            )}
                          </div>
                        )}
                      </td>

                      <td className="hidden px-5 py-3 lg:table-cell">
                        <span className="tabular-nums text-xs text-slate-500">
                          {r.display_order}
                        </span>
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
                            aria-label={
                              r.published ? "Unpublish" : "Publish"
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
                            href={`/admin/about/staff/${r.id}/edit`}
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
            {filtered.length} member{filtered.length === 1 ? "" : "s"}
            {hasSearch && ` (of ${rows.length})`}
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
        <UserCircle className="h-5 w-5" />
      </div>
      <h3 className="mt-4 text-sm font-medium text-slate-900">
        No staff yet
      </h3>
      <p className="mt-1 max-w-xs text-xs leading-relaxed text-slate-500">
        Add your first team member to get started.
      </p>
      <Link
        href="/admin/about/staff/new"
        className="mt-4 inline-flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-800 active:bg-blue-900"
      >
        <Plus className="h-4 w-4" />
        Add staff
      </Link>
    </div>
  );
}
