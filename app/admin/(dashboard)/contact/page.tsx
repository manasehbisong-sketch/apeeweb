"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Search,
  Loader2,
  Mail,
  MailOpen,
  Inbox,
  ChevronLeft,
  ChevronRight,
  Eye,
  Trash2,
} from "lucide-react";
import {
  contactMessagesApi,
  type ContactMessageRow,
  type ContactStatus,
  type ContactCounts,
} from "@/lib/admin/contact-messages";

const STATUS_LABELS: Record<ContactStatus, string> = {
  new: "New",
  read: "Read",
  replied: "Replied",
  archived: "Archived",
};

const STATUS_STYLES: Record<ContactStatus, string> = {
  new: "bg-amber-50 text-amber-700 ring-amber-200",
  read: "bg-blue-50 text-blue-700 ring-blue-200",
  replied: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  archived: "bg-slate-100 text-slate-600 ring-slate-200",
};

const PAGE_SIZE = 25;

function formatDate(value: string) {
  return new Date(value).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function StatusBadge({ status }: { status: ContactStatus }) {
  return (
    <span
      className={`inline-flex shrink-0 items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${
        STATUS_STYLES[status] ?? "bg-slate-100 text-slate-600 ring-slate-200"
      }`}
    >
      {STATUS_LABELS[status] ?? status}
    </span>
  );
}

export default function ContactAdminPage() {
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [rows, setRows] = useState<ContactMessageRow[]>([]);
  const [counts, setCounts] = useState<ContactCounts | null>(null);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [page, setPage] = useState(1);

  const [statusFilter, setStatusFilter] = useState<ContactStatus | "all">(
    "all",
  );
  const [search, setSearch] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function loadRows() {
    setLoading(true);
    setError(null);

    const result = await contactMessagesApi.list({
      status: statusFilter === "all" ? null : statusFilter,
      search: search.trim() || null,
      page,
      pageSize: PAGE_SIZE,
    });

    setLoading(false);

    if (!result.ok) {
      setError(result.error);
      return;
    }

    setRows(result.data.rows);
    setTotal(result.data.total);
    setTotalPages(result.data.totalPages);
  }

  async function loadCounts() {
    const result = await contactMessagesApi.counts();
    if (result.ok) setCounts(result.data.counts);
  }

  useEffect(() => {
    (async () => {
      const { createClient } = await import("@/lib/supabase/client");
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        router.replace("/admin/login");
        return;
      }
      await loadRows();
      await loadCounts();
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    loadRows();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [statusFilter, page]);

  useEffect(() => {
    const t = setTimeout(() => {
      setPage(1);
      loadRows();
    }, 350);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  async function handleDelete(row: ContactMessageRow) {
    if (
      !confirm(
        `Delete this message from ${row.full_name}?\n\nThis cannot be undone.`,
      )
    ) {
      return;
    }

    setBusyId(row.id);
    setError(null);
    const snapshot = rows;
    setRows((prev) => prev.filter((r) => r.id !== row.id));

    const result = await contactMessagesApi.delete(row.id);
    setBusyId(null);

    if (!result.ok) {
      setRows(snapshot);
      setError(result.error);
      return;
    }

    loadCounts();
  }

  const showingFrom = total === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
  const showingTo = Math.min(page * PAGE_SIZE, total);
  const hasFilters = Boolean(search) || statusFilter !== "all";

  const filterOptions: {
    value: ContactStatus | "all";
    label: string;
    count?: number;
  }[] = [
    { value: "all", label: "All", count: counts?.all },
    { value: "new", label: "New", count: counts?.new },
    { value: "read", label: "Read", count: counts?.read },
    { value: "replied", label: "Replied", count: counts?.replied },
    { value: "archived", label: "Archived", count: counts?.archived },
  ];

  return (
    <div className="mx-auto w-full max-w-7xl space-y-5 px-4 py-6 sm:space-y-6 sm:px-6 sm:py-8 lg:px-8">
      {/* Header */}
      <header className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <h1 className="text-xl font-semibold tracking-tight text-slate-900 sm:text-2xl">
            Contact messages
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Incoming messages from the public contact form.
          </p>
        </div>
        {counts && counts.new > 0 && (
          <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-xs font-medium text-amber-700 ring-1 ring-inset ring-amber-200">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-amber-500" />
            {counts.new} unread
          </span>
        )}
      </header>

      {error && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      {/* Filter pills — horizontally scrollable on small screens */}
      <div className="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
        <div className="flex items-center gap-2 whitespace-nowrap pb-1">
          {filterOptions.map((f) => {
            const isActive = f.value === statusFilter;
            return (
              <button
                key={f.value}
                type="button"
                onClick={() => {
                  setStatusFilter(f.value);
                  setPage(1);
                }}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                  isActive
                    ? "border-blue-700 bg-blue-700 text-white"
                    : "border-slate-200 bg-white text-slate-700 hover:border-blue-300 hover:bg-blue-50"
                }`}
              >
                {f.label}
                {typeof f.count === "number" && (
                  <span
                    className={`tabular-nums ${
                      isActive ? "text-white/70" : "text-slate-400"
                    }`}
                  >
                    {f.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Search */}
      <div className="relative w-full sm:max-w-sm">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search name, email, subject, message…"
          className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
        />
      </div>

      {/* Content */}
      {loading ? (
        <div className="flex min-h-[40vh] items-center justify-center">
          <Loader2 className="h-5 w-5 animate-spin text-slate-400" />
        </div>
      ) : rows.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-white px-6 py-16 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
            <Inbox className="h-5 w-5" />
          </div>
          <h3 className="mt-4 text-sm font-medium text-slate-900">
            No messages
          </h3>
          <p className="mt-1 max-w-xs text-xs leading-relaxed text-slate-500">
            {hasFilters
              ? "No matches for the current filters."
              : "When someone uses the contact form, their message will appear here."}
          </p>
        </div>
      ) : (
        <>
          {/* Mobile: cards */}
          <ul className="space-y-2.5 sm:hidden">
            {rows.map((r) => {
              const isBusy = busyId === r.id;
              const isNew = r.status === "new";
              return (
                <li
                  key={r.id}
                  className="rounded-xl border border-slate-200 bg-white p-4 transition"
                >
                  <Link
                    href={`/admin/contact/${r.id}`}
                    className="block active:opacity-70"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex min-w-0 flex-1 items-center gap-2">
                        {isNew ? (
                          <Mail className="h-4 w-4 shrink-0 text-amber-500" />
                        ) : (
                          <MailOpen className="h-4 w-4 shrink-0 text-slate-400" />
                        )}
                        <div className="min-w-0">
                          <p
                            className={`truncate text-sm ${
                              isNew
                                ? "font-semibold text-slate-900"
                                : "font-medium text-slate-800"
                            }`}
                          >
                            {r.full_name}
                          </p>
                          <p className="truncate text-xs text-slate-500">
                            {r.email}
                          </p>
                        </div>
                      </div>
                      <StatusBadge status={r.status} />
                    </div>

                    <div className="mt-3 min-w-0">
                      <p className="truncate text-sm text-slate-800">
                        {r.subject}
                      </p>
                      <p className="mt-0.5 line-clamp-1 text-xs text-slate-500">
                        {r.message}
                      </p>
                    </div>
                  </Link>

                  <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5">
                    <span className="text-xs text-slate-500 tabular-nums">
                      {formatDate(r.created_at)}
                    </span>
                    <div className="flex items-center gap-1">
                      <Link
                        href={`/admin/contact/${r.id}`}
                        className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-blue-700 transition hover:bg-blue-50 active:bg-blue-100"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        View
                      </Link>
                      <button
                        type="button"
                        onClick={() => handleDelete(r)}
                        disabled={isBusy}
                        className="rounded-lg p-2 text-red-500 transition hover:bg-red-50 hover:text-red-700 active:bg-red-100 disabled:opacity-50"
                        aria-label={`Delete message from ${r.full_name}`}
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

          {/* Desktop / tablet: table */}
          <div className="hidden overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm sm:block">
            <table className="w-full text-sm">
              <thead className="bg-slate-50/80 text-left text-[11px] uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-3 font-medium">From</th>
                  <th className="px-5 py-3 font-medium">Subject</th>
                  <th className="hidden px-5 py-3 font-medium md:table-cell">
                    Status
                  </th>
                  <th className="hidden px-5 py-3 font-medium lg:table-cell">
                    Received
                  </th>
                  <th className="px-5 py-3 text-right font-medium">
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {rows.map((r) => {
                  const isBusy = busyId === r.id;
                  const isNew = r.status === "new";
                  return (
                    <tr
                      key={r.id}
                      className="group transition-colors hover:bg-slate-50/70"
                    >
                      <td className="max-w-[220px] px-5 py-3">
                        <div className="flex items-center gap-2">
                          {isNew ? (
                            <Mail className="h-3.5 w-3.5 shrink-0 text-amber-500" />
                          ) : (
                            <MailOpen className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                          )}
                          <div className="min-w-0">
                            <p
                              className={`truncate ${
                                isNew
                                  ? "font-semibold text-slate-900"
                                  : "font-medium text-slate-800"
                              }`}
                            >
                              {r.full_name}
                            </p>
                            <p className="truncate text-xs text-slate-500">
                              {r.email}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="max-w-md px-5 py-3">
                        <p className="truncate text-slate-800">{r.subject}</p>
                        <p className="mt-0.5 line-clamp-1 text-xs text-slate-500">
                          {r.message}
                        </p>
                      </td>
                      <td className="hidden px-5 py-3 md:table-cell">
                        <StatusBadge status={r.status} />
                      </td>
                      <td className="hidden whitespace-nowrap px-5 py-3 text-xs text-slate-500 tabular-nums lg:table-cell">
                        {formatDate(r.created_at)}
                      </td>
                      <td className="px-5 py-3">
                        <div className="flex items-center justify-end gap-1">
                          <Link
                            href={`/admin/contact/${r.id}`}
                            className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-blue-700 opacity-0 transition hover:bg-blue-50 focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/40 group-hover:opacity-100"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            View
                          </Link>
                          <button
                            type="button"
                            onClick={() => handleDelete(r)}
                            disabled={isBusy}
                            className="rounded-lg p-1.5 text-red-500 opacity-0 transition hover:bg-red-50 hover:text-red-700 focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500/40 disabled:opacity-50 group-hover:opacity-100"
                            aria-label={`Delete message from ${r.full_name}`}
                            title="Delete"
                          >
                            {isBusy ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            ) : (
                              <Trash2 className="h-3.5 w-3.5" />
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

          {/* Pagination */}
          <div className="flex flex-col gap-3 pt-1 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between">
            <span className="tabular-nums">
              Showing{" "}
              <span className="font-medium text-slate-700">{showingFrom}</span>–
              <span className="font-medium text-slate-700">{showingTo}</span> of{" "}
              <span className="font-medium text-slate-700">{total}</span>
            </span>

            <div className="flex items-center justify-between gap-1 sm:justify-end">
              <button
                type="button"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                Prev
              </button>

              <span className="px-3 tabular-nums">
                <span className="font-medium text-slate-700">{page}</span>
                <span className="mx-0.5 text-slate-400">/</span>
                {totalPages}
              </span>

              <button
                type="button"
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
