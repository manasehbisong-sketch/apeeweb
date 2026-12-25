"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Loader2,
  AlertCircle,
  Mail,
  MailOpen,
  Reply,
  Archive,
  Trash2,
  Clock,
  Copy,
  CheckCircle2,
  User,
  Phone,
} from "lucide-react";
import {
  contactMessagesApi,
  type ContactMessageRow,
  type ContactStatus,
} from "@/lib/admin/contact-messages";

const STATUS_OPTIONS: {
  value: ContactStatus;
  label: string;
  icon: React.ReactNode;
}[] = [
  { value: "new", label: "New", icon: <Mail className="h-3.5 w-3.5" /> },
  { value: "read", label: "Read", icon: <MailOpen className="h-3.5 w-3.5" /> },
  {
    value: "replied",
    label: "Replied",
    icon: <Reply className="h-3.5 w-3.5" />,
  },
  {
    value: "archived",
    label: "Archived",
    icon: <Archive className="h-3.5 w-3.5" />,
  },
];

const STATUS_STYLES: Record<ContactStatus, string> = {
  new: "bg-amber-50 text-amber-700 ring-amber-200",
  read: "bg-blue-50 text-blue-700 ring-blue-200",
  replied: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  archived: "bg-slate-100 text-slate-600 ring-slate-200",
};

export default function ContactMessageDetailPage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const id = params.id;

  const [loading, setLoading] = useState(true);
  const [row, setRow] = useState<ContactMessageRow | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busyStatus, setBusyStatus] = useState<ContactStatus | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [copied, setCopied] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      const result = await contactMessagesApi.get(id);
      setLoading(false);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      setRow(result.data.row);
    })();
  }, [id]);

  async function handleStatusChange(next: ContactStatus) {
    if (!row) return;
    setBusyStatus(next);
    setError(null);

    const result = await contactMessagesApi.updateStatus(row.id, next);
    setBusyStatus(null);

    if (!result.ok) {
      setError(result.error);
      return;
    }
    setRow(result.data.row);
  }

  async function handleDelete() {
    if (!row) return;
    if (
      !confirm(
        `Delete this message from ${row.full_name}?\n\nThis cannot be undone.`,
      )
    ) {
      return;
    }

    setDeleting(true);
    setError(null);

    const result = await contactMessagesApi.delete(row.id);
    setDeleting(false);

    if (!result.ok) {
      setError(result.error);
      return;
    }

    router.push("/admin/contact");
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
          href="/admin/contact"
          className="inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-800"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to messages
        </Link>
        <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {error || "Message not found."}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/admin/contact"
          className="inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-800"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to messages
        </Link>
      </div>

      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">{row.subject}</h1>
          <p className="mt-1 text-sm text-slate-500">
            From{" "}
            <span className="font-medium text-slate-700">{row.full_name}</span>{" "}
            ·{" "}
            {new Date(row.created_at).toLocaleDateString("en-GB", {
              day: "numeric",
              month: "long",
              year: "numeric",
              hour: "2-digit",
              minute: "2-digit",
            })}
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
              {busyStatus === s.value ? (
                <Loader2 className="h-3 w-3 animate-spin" />
              ) : (
                s.icon
              )}
              {s.label}
            </button>
          ))}
        </div>
        {row.replied_at && (
          <p className="mt-3 flex items-center gap-1 text-[11px] text-slate-400">
            <Clock className="h-3 w-3" />
            Marked as replied{" "}
            {new Date(row.replied_at).toLocaleDateString("en-GB", {
              day: "numeric",
              month: "short",
              year: "numeric",
            })}
          </p>
        )}
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {/* Left: message */}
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
            </div>
          </div>

          {/* Full message */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <p className="mb-3 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              Message
            </p>
            <div className="rounded-lg border border-slate-100 bg-slate-50 p-4">
              <p className="whitespace-pre-wrap text-sm leading-relaxed text-slate-800">
                {row.message}
              </p>
            </div>
          </div>
        </div>

        {/* Right: actions + meta */}
        <div className="space-y-4">
          {/* Reply */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <p className="mb-3 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              Reply
            </p>
            <a
              href={`mailto:${row.email}?subject=Re: ${encodeURIComponent(row.subject)}`}
              onClick={() => {
                if (row.status !== "replied") {
                  handleStatusChange("replied");
                }
              }}
              className="inline-flex items-center gap-2 w-full justify-center rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-800"
            >
              <Reply className="h-4 w-4" />
              Reply by email
            </a>
            <p className="mt-2 text-[11px] text-slate-400">
              Opens your email client with the subject prefilled. Marks the
              message as replied.
            </p>
          </div>

          {/* Meta */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <p className="mb-3 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              Metadata
            </p>
            <dl className="space-y-2 text-xs">
              <div className="flex justify-between gap-3">
                <dt className="text-slate-400">Received</dt>
                <dd className="text-slate-700 text-right">
                  {new Date(row.created_at).toLocaleDateString("en-GB", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })}
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-slate-400">Last updated</dt>
                <dd className="text-slate-700 text-right">
                  {new Date(row.updated_at).toLocaleDateString("en-GB", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })}
                </dd>
              </div>
              {row.user_agent && (
                <div className="pt-2 border-t border-slate-100">
                  <dt className="text-slate-400 mb-1">User agent</dt>
                  <dd className="text-[10px] text-slate-500 break-all leading-snug">
                    {row.user_agent}
                  </dd>
                </div>
              )}
            </dl>
          </div>

          {/* Danger zone */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <p className="mb-3 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              Danger zone
            </p>
            <button
              type="button"
              onClick={handleDelete}
              disabled={deleting}
              className="inline-flex items-center gap-2 w-full justify-center rounded-lg border border-red-200 bg-white px-4 py-2 text-sm font-medium text-red-600 transition hover:bg-red-50 disabled:opacity-50"
            >
              {deleting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Trash2 className="h-4 w-4" />
              )}
              Delete message
            </button>
          </div>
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
