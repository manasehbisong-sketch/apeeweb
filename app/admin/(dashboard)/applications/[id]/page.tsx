"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Loader2,
  AlertCircle,
  CheckCircle2,
  FileText,
  Download,
  Clock,
  User,
  Mail,
  Phone,
  Building2,
  ExternalLink,
  Copy,
} from "lucide-react";
import {
  applicationsApi,
  type ApplicationRow,
  type ApplicationStatus,
} from "@/lib/admin/applications";

const STATUS_OPTIONS: {
  value: ApplicationStatus;
  label: string;
  color: string;
}[] = [
  { value: "pending", label: "Pending", color: "bg-amber-500" },
  { value: "reviewing", label: "Reviewing", color: "bg-blue-500" },
  { value: "accepted", label: "Accepted", color: "bg-emerald-500" },
  { value: "rejected", label: "Rejected", color: "bg-red-500" },
  { value: "archived", label: "Archived", color: "bg-slate-400" },
];

const STATUS_STYLES: Record<ApplicationStatus, string> = {
  pending: "bg-amber-50 text-amber-700 ring-amber-200",
  reviewing: "bg-blue-50 text-blue-700 ring-blue-200",
  accepted: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  rejected: "bg-red-50 text-red-700 ring-red-200",
  archived: "bg-slate-100 text-slate-600 ring-slate-200",
};

const KIND_LABELS: Record<string, string> = {
  internship: "Internship",
  program: "Program",
  volunteer: "Volunteer",
};

export default function ApplicationDetailPage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const id = params.id;

  const [loading, setLoading] = useState(true);
  const [row, setRow] = useState<ApplicationRow | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busyStatus, setBusyStatus] = useState<ApplicationStatus | null>(null);
  const [cvSignedUrl, setCvSignedUrl] = useState<string | null>(null);
  const [cvLoading, setCvLoading] = useState(false);
  const [copied, setCopied] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      const result = await applicationsApi.get(id);
      setLoading(false);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      setRow(result.data.row);
    })();
  }, [id]);

  async function handleStatusChange(next: ApplicationStatus) {
    if (!row) return;
    setBusyStatus(next);
    setError(null);

    const result = await applicationsApi.updateStatus(row.id, next);
    setBusyStatus(null);

    if (!result.ok) {
      setError(result.error);
      return;
    }
    setRow(result.data.row);
  }

  async function handleCvClick(path: string) {
    setCvLoading(true);
    setError(null);

    const result = await applicationsApi.cvUrl(path);
    setCvLoading(false);

    if (!result.ok) {
      setError(result.error);
      return;
    }

    setCvSignedUrl(result.data.signedUrl);
    window.open(result.data.signedUrl, "_blank", "noopener,noreferrer");
  }

  async function handleCopy(text: string, key: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(key);
      setTimeout(() => setCopied(null), 1500);
    } catch {
      // ignore
    }
  }

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-slate-400" />
      </div>
    );
  }

  if (!row) {
    return (
      <div className="space-y-4">
        <Link
          href="/admin/applications"
          className="inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-800"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to applications
        </Link>
        <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {error || "Application not found."}
        </div>
      </div>
    );
  }

  const md = row.metadata as Record<string, unknown>;
  const programSlug =
    typeof md.programSlug === "string" ? md.programSlug : null;
  const cvPath = typeof md.cvPath === "string" ? md.cvPath : null;
  const cvFileName = typeof md.cvFileName === "string" ? md.cvFileName : null;

  return (
    <div className="space-y-6">
      {/* Back + header */}
      <div>
        <Link
          href="/admin/applications"
          className="inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-800"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to applications
        </Link>
      </div>

      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">{row.full_name}</h1>
          <p className="mt-1 text-sm text-slate-500">
            {KIND_LABELS[row.kind] ?? row.kind}
            {programSlug && ` · ${programSlug}`}
            {" · "}
            <span className="text-slate-400">
              Received{" "}
              {new Date(row.created_at).toLocaleDateString("en-GB", {
                day: "numeric",
                month: "short",
                year: "numeric",
                hour: "2-digit",
                minute: "2-digit",
              })}
            </span>
          </p>
        </div>

        <span
          className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold ring-1 ${STATUS_STYLES[row.status]}`}
        >
          {row.status.charAt(0).toUpperCase() + row.status.slice(1)}
        </span>
      </div>

      {error && (
        <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Status changer */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4">
        <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
          Change status
        </p>
        <div className="flex flex-wrap gap-2">
          {STATUS_OPTIONS.map((s) => (
            <button
              key={s.value}
              type="button"
              onClick={() => handleStatusChange(s.value)}
              disabled={busyStatus !== null || row.status === s.value}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                row.status === s.value
                  ? "border-slate-300 bg-slate-100 text-slate-500"
                  : "border-slate-200 bg-white text-slate-700 hover:border-blue-300 hover:bg-blue-50"
              } disabled:cursor-not-allowed disabled:opacity-60`}
            >
              <span className={`h-1.5 w-1.5 rounded-full ${s.color}`} />
              {busyStatus === s.value ? (
                <Loader2 className="h-3 w-3 animate-spin" />
              ) : null}
              {s.label}
            </button>
          ))}
        </div>
        {row.reviewed_at && (
          <p className="mt-3 flex items-center gap-1 text-[11px] text-slate-400">
            <Clock className="h-3 w-3" />
            Last reviewed{" "}
            {new Date(row.reviewed_at).toLocaleDateString("en-GB", {
              day: "numeric",
              month: "short",
              year: "numeric",
            })}
          </p>
        )}
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {/* Left: applicant + cover letter */}
        <div className="md:col-span-2 space-y-4">
          {/* Contact */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <p className="mb-3 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              Contact
            </p>
            <div className="space-y-2.5">
              <Row
                icon={<User className="h-4 w-4" />}
                label="Name"
                value={row.full_name}
                onCopy={() => handleCopy(row.full_name, "name")}
                copied={copied === "name"}
              />
              <Row
                icon={<Mail className="h-4 w-4" />}
                label="Email"
                value={row.email}
                href={`mailto:${row.email}`}
                onCopy={() => handleCopy(row.email, "email")}
                copied={copied === "email"}
              />
              {row.phone && (
                <Row
                  icon={<Phone className="h-4 w-4" />}
                  label="Phone"
                  value={row.phone}
                  href={`tel:${row.phone}`}
                  onCopy={() => handleCopy(row.phone!, "phone")}
                  copied={copied === "phone"}
                />
              )}
              {row.organization && (
                <Row
                  icon={<Building2 className="h-4 w-4" />}
                  label="Organization"
                  value={row.organization}
                />
              )}
            </div>
          </div>

          {/* Message / cover letter */}
          {row.message && (
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <p className="mb-3 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                Cover letter / motivation
              </p>
              <p className="whitespace-pre-wrap text-sm leading-relaxed text-slate-700">
                {row.message}
              </p>
            </div>
          )}

          {/* Metadata — structured fields from the application form */}
          <MetadataView metadata={md} />
        </div>

        {/* Right: CV + summary */}
        <div className="space-y-4">
          {/* CV */}
          {cvPath && (
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <p className="mb-3 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                CV / Résumé
              </p>
              <div className="flex items-start gap-3 rounded-lg border border-slate-200 bg-slate-50 p-3">
                <div className="shrink-0 grid h-9 w-9 place-items-center rounded-lg bg-white text-slate-500 border border-slate-200">
                  <FileText className="h-4 w-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-medium text-slate-800">
                    {cvFileName || cvPath.split("/").pop() || "CV"}
                  </p>
                  <button
                    type="button"
                    onClick={() => handleCvClick(cvPath)}
                    disabled={cvLoading}
                    className="mt-1.5 inline-flex items-center gap-1 text-xs font-medium text-blue-700 hover:underline disabled:opacity-50"
                  >
                    {cvLoading ? (
                      <Loader2 className="h-3 w-3 animate-spin" />
                    ) : (
                      <Download className="h-3 w-3" />
                    )}
                    Download
                  </button>
                  {cvSignedUrl && (
                    <a
                      href={cvSignedUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="ml-3 inline-flex items-center gap-1 text-xs text-slate-500 hover:underline"
                    >
                      <ExternalLink className="h-3 w-3" />
                      Open in new tab
                    </a>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Raw metadata for debugging / edge cases */}
          <details className="rounded-2xl border border-slate-200 bg-white p-5">
            <summary className="cursor-pointer text-[11px] font-semibold uppercase tracking-wide text-slate-500 select-none">
              All form answers
            </summary>
            <pre className="mt-3 max-h-96 overflow-auto rounded-lg bg-slate-50 p-3 text-[11px] leading-relaxed text-slate-700">
              {JSON.stringify(row.metadata, null, 2)}
            </pre>
          </details>
        </div>
      </div>
    </div>
  );
}

/* ---- Small primitives ---- */

function Row({
  icon,
  label,
  value,
  href,
  onCopy,
  copied,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  href?: string;
  onCopy?: () => void;
  copied?: boolean;
}) {
  return (
    <div className="flex items-center gap-3">
      <span className="grid h-7 w-7 place-items-center rounded-lg bg-slate-100 text-slate-500">
        {icon}
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-[11px] uppercase tracking-wide text-slate-400">
          {label}
        </p>
        {href ? (
          <a
            href={href}
            className="truncate text-sm text-blue-700 hover:underline"
          >
            {value}
          </a>
        ) : (
          <p className="truncate text-sm text-slate-800">{value}</p>
        )}
      </div>
      {onCopy && (
        <button
          type="button"
          onClick={onCopy}
          className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          aria-label={`Copy ${label}`}
          title={copied ? "Copied!" : `Copy ${label}`}
        >
          {copied ? (
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
          ) : (
            <Copy className="h-3.5 w-3.5" />
          )}
        </button>
      )}
    </div>
  );
}

function MetadataView({ metadata }: { metadata: Record<string, unknown> }) {
  // Extract the fields the form actually writes — everything else falls
  // into the raw JSON at the bottom of the page.
  const interesting: { label: string; key: string }[] = [
    { label: "Address", key: "address" },
    { label: "Age range", key: "ageRange" },
    { label: "Gender", key: "gender" },
    { label: "Occupation", key: "occupation" },
    { label: "Previous participation", key: "previousParticipation" },
    { label: "Previous description", key: "previousDescription" },
    { label: "Application / contribution", key: "application" },
    { label: "Unique contribution", key: "uniqueContribution" },
    { label: "Commitment", key: "commitment" },
    { label: "Willing for practical", key: "willingForPractical" },
    { label: "Questions from applicant", key: "question" },
    { label: "LinkedIn", key: "linkedin" },
    { label: "Facebook", key: "facebook" },
    { label: "Twitter", key: "twitter" },
    { label: "TikTok", key: "tiktok" },
    { label: "Other social", key: "otherSocial" },
  ];

  const interestAreas = Array.isArray(metadata.interestAreas)
    ? (metadata.interestAreas as unknown[]).filter(
        (v): v is string => typeof v === "string",
      )
    : [];

  const filled = interesting.filter(({ key }) => {
    const v = metadata[key];
    return typeof v === "string" && v.trim().length > 0;
  });

  if (filled.length === 0 && interestAreas.length === 0) return null;

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5">
      <p className="mb-3 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
        Application details
      </p>
      <dl className="space-y-3">
        {filled.map(({ label, key }) => (
          <div key={key}>
            <dt className="text-[11px] uppercase tracking-wide text-slate-400">
              {label}
            </dt>
            <dd className="whitespace-pre-wrap text-sm text-slate-800">
              {String(metadata[key])}
            </dd>
          </div>
        ))}

        {interestAreas.length > 0 && (
          <div>
            <dt className="text-[11px] uppercase tracking-wide text-slate-400">
              Areas of interest
            </dt>
            <dd className="mt-1 flex flex-wrap gap-1.5">
              {interestAreas.map((area, i) => (
                <span
                  key={i}
                  className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs text-slate-700"
                >
                  {area}
                </span>
              ))}
            </dd>
          </div>
        )}
      </dl>
    </div>
  );
}
