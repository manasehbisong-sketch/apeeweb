"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Search,
  Loader2,
  Inbox,
  Eye,
  ChevronLeft,
  ChevronRight,
  ArrowUpRight,
} from "lucide-react";
import {
  applicationsApi,
  type ApplicationRow,
  type ApplicationKind,
  type ApplicationStatus,
} from "@/lib/admin/applications";

const KIND_LABELS: Record<ApplicationKind, string> = {
  internship: "Internship",
  program: "Program",
  volunteer: "Volunteer",
};

const STATUS_LABELS: Record<ApplicationStatus, string> = {
  pending: "Pending",
  reviewing: "Reviewing",
  accepted: "Accepted",
  rejected: "Rejected",
  archived: "Archived",
};

const STATUS_STYLES: Record<ApplicationStatus, string> = {
  pending: "bg-amber-50 text-amber-700 ring-amber-200",
  reviewing: "bg-blue-50 text-blue-700 ring-blue-200",
  accepted: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  rejected: "bg-red-50 text-red-700 ring-red-200",
  archived: "bg-slate-100 text-slate-600 ring-slate-200",
};

const PAGE_SIZE = 25;

function getProgramSlug(r: ApplicationRow): string | null {
  return typeof r.metadata?.programSlug === "string"
    ? r.metadata.programSlug
    : null;
}

function formatDate(value: string) {
  return new Date(value).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function StatusBadge({ status }: { status: ApplicationStatus }) {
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

function KindBadge({ kind }: { kind: ApplicationKind }) {
  return (
    <span className="inline-flex items-center rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
      {KIND_LABELS[kind] ?? kind}
    </span>
  );
}

export default function ApplicationsAdminPage() {
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [rows, setRows] = useState<ApplicationRow[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [page, setPage] = useState(1);

  const [kindFilter, setKindFilter] = useState<ApplicationKind | "all">("all");
  const [statusFilter, setStatusFilter] = useState<ApplicationStatus | "all">(
    "all",
  );
  const [search, setSearch] = useState("");
  const [error, setError] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    setError(null);

    const result = await applicationsApi.list({
      kind: kindFilter === "all" ? null : kindFilter,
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
      load();
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [kindFilter, statusFilter, page]);

  useEffect(() => {
    const t = setTimeout(() => {
      setPage(1);
      load();
    }, 350);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  const showingFrom = total === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
  const showingTo = Math.min(page * PAGE_SIZE, total);
  const hasFilters =
    Boolean(search) || kindFilter !== "all" || statusFilter !== "all";

  return (
    <div className="mx-auto w-full max-w-7xl space-y-5 px-4 py-6 sm:space-y-6 sm:px-6 sm:py-8 lg:px-8">
      {/* Header */}
      <header className="flex flex-col gap-1.5 sm:gap-2">
        <h1 className="text-xl font-semibold tracking-tight text-slate-900 sm:text-2xl">
          Applications
        </h1>
        <p className="text-sm text-slate-500">
          Incoming internship, program, and volunteer applications.
        </p>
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
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, email, organization…"
            className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
          />
        </div>

        <div className="grid grid-cols-2 gap-2 sm:flex sm:gap-2">
          <select
            aria-label="Filter by type"
            value={kindFilter}
            onChange={(e) => {
              setKindFilter(e.target.value as ApplicationKind | "all");
              setPage(1);
            }}
            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 sm:w-auto"
          >
            <option value="all">All types</option>
            <option value="internship">Internship</option>
            <option value="program">Program</option>
            <option value="volunteer">Volunteer</option>
          </select>

          <select
            aria-label="Filter by status"
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value as ApplicationStatus | "all");
              setPage(1);
            }}
            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 sm:w-auto"
          >
            <option value="all">All statuses</option>
            <option value="pending">Pending</option>
            <option value="reviewing">Reviewing</option>
            <option value="accepted">Accepted</option>
            <option value="rejected">Rejected</option>
            <option value="archived">Archived</option>
          </select>
        </div>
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
            No applications
          </h3>
          <p className="mt-1 max-w-xs text-xs leading-relaxed text-slate-500">
            {hasFilters
              ? "No matches for the current filters."
              : "When someone applies, they'll appear here."}
          </p>
        </div>
      ) : (
        <>
          {/* Mobile: cards */}
          <ul className="space-y-2.5 sm:hidden">
            {rows.map((r) => {
              const programSlug = getProgramSlug(r);
              return (
                <li key={r.id}>
                  <Link
                    href={`/admin/applications/${r.id}`}
                    className="block rounded-xl border border-slate-200 bg-white p-4 transition active:bg-slate-50"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-slate-900">
                          {r.full_name}
                        </p>
                        <p className="mt-0.5 truncate text-xs text-slate-500">
                          {r.email}
                        </p>
                      </div>
                      <StatusBadge status={r.status} />
                    </div>

                    <div className="mt-3 flex flex-wrap items-center gap-x-2.5 gap-y-1.5 text-xs text-slate-500">
                      <KindBadge kind={r.kind} />
                      {programSlug && (
                        <span className="truncate text-slate-600">
                          {programSlug}
                        </span>
                      )}
                      <span className="tabular-nums">
                        {formatDate(r.created_at)}
                      </span>
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>

          {/* Desktop / tablet: table */}
          <div className="hidden overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm sm:block">
            <table className="w-full text-sm">
              <thead className="bg-slate-50/80 text-left text-[11px] uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-3 font-medium">Applicant</th>
                  <th className="px-5 py-3 font-medium">Type</th>
                  <th className="hidden px-5 py-3 font-medium md:table-cell">
                    Program
                  </th>
                  <th className="px-5 py-3 font-medium">Status</th>
                  <th className="px-5 py-3 font-medium">Received</th>
                  <th className="px-5 py-3 text-right font-medium">
                    <span className="sr-only">Open</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {rows.map((r) => {
                  const programSlug = getProgramSlug(r);
                  return (
                    <tr
                      key={r.id}
                      className="group transition-colors hover:bg-slate-50/70"
                    >
                      <td className="max-w-[220px] px-5 py-3">
                        <p className="truncate font-medium text-slate-900">
                          {r.full_name}
                        </p>
                        <p className="truncate text-xs text-slate-500">
                          {r.email}
                        </p>
                      </td>
                      <td className="px-5 py-3">
                        <KindBadge kind={r.kind} />
                      </td>
                      <td className="hidden px-5 py-3 md:table-cell">
                        {programSlug ? (
                          <span className="truncate text-xs text-slate-600">
                            {programSlug}
                          </span>
                        ) : (
                          <span className="text-xs text-slate-400">—</span>
                        )}
                      </td>
                      <td className="px-5 py-3">
                        <StatusBadge status={r.status} />
                      </td>
                      <td className="whitespace-nowrap px-5 py-3 text-xs text-slate-500 tabular-nums">
                        {formatDate(r.created_at)}
                      </td>
                      <td className="px-5 py-3 text-right">
                        <Link
                          href={`/admin/applications/${r.id}`}
                          className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-blue-700 opacity-0 transition hover:bg-blue-50 focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/40 group-hover:opacity-100"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          View
                        </Link>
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
