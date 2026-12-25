"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Loader2, AlertCircle, CheckCircle2 } from "lucide-react";
import { statsApi } from "@/lib/admin/stats";

function slugify(s: string): string {
  return s
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

export default function NewStatPage() {
  const router = useRouter();

  const [label, setLabel] = useState("");
  const [key, setKey] = useState("");
  const [keyTouched, setKeyTouched] = useState(false);
  const [value, setValue] = useState("");
  const [description, setDescription] = useState("");
  const [icon, setIcon] = useState("");
  const [published, setPublished] = useState(true);

  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [busy, setBusy] = useState(false);

  // Auto-derive key from label until the user edits it directly
  function handleLabelChange(v: string) {
    setLabel(v);
    if (!keyTouched) setKey(slugify(v));
  }

  const canSubmit = !busy && !!label.trim() && !!key.trim() && !!value.trim();

  async function handleSubmit() {
    setError(null);
    setSuccess(false);
    if (!canSubmit) return;

    setBusy(true);
    const result = await statsApi.create({
      key: key.trim(),
      label: label.trim(),
      value: value.trim(),
      description: description.trim() || null,
      icon: icon.trim() || null,
      published,
    });
    setBusy(false);

    if (!result.ok) {
      setError(result.error);
      return;
    }

    setSuccess(true);
    setTimeout(() => {
      router.push("/admin/about/stats");
      router.refresh();
    }, 800);
  }

  return (
    <div className="-m-6 flex h-[calc(100vh-4rem)] flex-col lg:-m-8">
      <div className="flex shrink-0 items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 py-3 lg:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <Link
            href="/admin/about/stats"
            className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
            aria-label="Back to stats"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-slate-900">
              New stat
            </p>
            <p className="truncate text-xs text-slate-500">
              {label || "Not labelled yet"}
              {value && ` · ${value}`}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleSubmit}
          disabled={!canSubmit}
          className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-800 disabled:opacity-60"
        >
          {busy ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <CheckCircle2 className="h-4 w-4" />
          )}
          {busy ? "Saving…" : published ? "Create" : "Save draft"}
        </button>
      </div>

      {(error || success) && (
        <div className="shrink-0 space-y-2 border-b border-slate-200 bg-slate-50 px-4 py-3 lg:px-6">
          {error && (
            <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}
          {success && (
            <div className="flex items-start gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
              <span>Stat created. Redirecting…</span>
            </div>
          )}
        </div>
      )}

      <div className="flex-1 overflow-y-auto bg-white">
        <div className="mx-auto max-w-2xl px-6 py-8 lg:px-10 lg:py-12">
          {/* Value — big */}
          <div>
            <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              Value
            </p>
            <input
              value={value}
              onChange={(e) => setValue(e.target.value)}
              placeholder="e.g. 9,000+"
              className="w-full border-0 bg-transparent p-0 text-4xl font-extrabold tracking-tight text-slate-900 outline-none placeholder:text-slate-300 lg:text-5xl"
              autoFocus
            />
            <p className="mt-1 text-[11px] text-slate-400">
              Shown as-is. Use a compact format like "9,000+" or "12".
            </p>
          </div>

          {/* Label */}
          <div className="mt-8">
            <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              Label
            </p>
            <input
              value={label}
              onChange={(e) => handleLabelChange(e.target.value)}
              placeholder="e.g. Youths Reached"
              className="w-full border-0 bg-transparent p-0 text-xl font-semibold text-slate-800 outline-none placeholder:text-slate-300"
            />
          </div>

          {/* Description */}
          <div className="mt-6">
            <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              Description
              <span className="ml-1.5 normal-case tracking-normal text-slate-400 font-normal">
                (optional)
              </span>
            </p>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Short explanation shown under the stat, e.g. through school initiatives and community outreach."
              rows={3}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 resize-y"
            />
          </div>

          {/* Key */}
          <div className="mt-6">
            <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              Key
            </p>
            <input
              value={key}
              onChange={(e) => {
                setKeyTouched(true);
                setKey(slugify(e.target.value));
              }}
              placeholder="youths-reached"
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-mono text-slate-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
            />
            <p className="mt-1 text-[11px] text-slate-400">
              Stable identifier used in code. Lowercase, numbers, hyphens only.
              Must be unique.
            </p>
          </div>

          {/* Icon */}
          <div className="mt-6">
            <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              Icon
              <span className="ml-1.5 normal-case tracking-normal text-slate-400 font-normal">
                (optional)
              </span>
            </p>
            <input
              value={icon}
              onChange={(e) => setIcon(e.target.value)}
              placeholder="e.g. users, graduation-cap, megaphone"
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
            />
            <p className="mt-1 text-[11px] text-slate-400">
              A lucide-react icon name. Leave blank to render the value without
              an icon.
            </p>
          </div>

          {/* Published */}
          <label className="mt-10 flex cursor-pointer items-center gap-2 text-sm text-slate-700">
            <input
              type="checkbox"
              checked={published}
              onChange={(e) => setPublished(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
            />
            Published
          </label>
          <p className="mt-1 text-[11px] text-slate-400">
            {published
              ? "Visible on the public site"
              : "Saved as draft — not visible publicly"}
          </p>
        </div>
      </div>
    </div>
  );
}
