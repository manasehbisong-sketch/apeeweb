"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Loader2,
  AlertCircle,
  CheckCircle2,
  ImagePlus,
  Trash2,
} from "lucide-react";
import { partnersApi } from "@/lib/admin/partners";

export default function NewPartnerPage() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [short, setShort] = useState("");
  const [websiteUrl, setWebsiteUrl] = useState("");
  const [published, setPublished] = useState(true);

  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState("");

  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [busy, setBusy] = useState(false);

  const canSubmit = !busy && !!name.trim();

  function handleLogoSelect(f: File | null) {
    setLogoFile(f);
    if (f) setLogoPreview(URL.createObjectURL(f));
  }

  function handleLogoRemove() {
    setLogoPreview("");
    setLogoFile(null);
  }

  async function handleSubmit() {
    setError(null);
    setSuccess(false);
    if (!canSubmit) return;
    setBusy(true);

    const result = await partnersApi.create(
      {
        name: name.trim(),
        short: short.trim() || null,
        website_url: websiteUrl.trim() || null,
        published,
      },
      logoFile ?? undefined,
    );

    setBusy(false);

    if (!result.ok) {
      setError(result.error);
      return;
    }

    setSuccess(true);
    setTimeout(() => {
      router.push("/admin/about/partners");
      router.refresh();
    }, 800);
  }

  return (
    <div className="-m-6 flex h-[calc(100vh-4rem)] flex-col lg:-m-8">
      <div className="flex shrink-0 items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 py-3 lg:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <Link
            href="/admin/about/partners"
            className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
            aria-label="Back to partners"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-slate-900">
              New partner
            </p>
            <p className="truncate text-xs text-slate-500">
              {short || name || "Not named yet"}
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
              <span>Partner created. Redirecting…</span>
            </div>
          )}
        </div>
      )}

      <div className="flex flex-1 overflow-hidden">
        <div className="flex-1 overflow-y-auto bg-white">
          <div className="mx-auto max-w-3xl px-6 py-8 lg:px-10 lg:py-12">
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Partner name"
              className="w-full border-0 bg-transparent p-0 text-2xl font-bold tracking-tight text-slate-900 outline-none placeholder:text-slate-300 lg:text-4xl"
              autoFocus
            />

            <input
              value={short}
              onChange={(e) => setShort(e.target.value)}
              placeholder="Short name or acronym — e.g. CSHS (optional)"
              className="mt-4 w-full border-0 bg-transparent p-0 text-base text-slate-600 outline-none placeholder:text-slate-400 lg:text-lg"
            />

            <input
              value={websiteUrl}
              onChange={(e) => setWebsiteUrl(e.target.value)}
              placeholder="https://example.org (optional)"
              type="url"
              className="mt-3 w-full border-0 bg-transparent p-0 text-sm text-slate-500 outline-none placeholder:text-slate-300"
            />

            {/* Logo */}
            <div className="mt-10">
              <p className="mb-3 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                Logo
              </p>
              {logoPreview ? (
                <div className="relative inline-block overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
                  <img
                    src={logoPreview}
                    alt="Logo preview"
                    className="h-40 w-40 object-contain p-3"
                  />
                  <div className="absolute right-2 top-2 flex gap-1">
                    <label className="cursor-pointer rounded-lg bg-white/90 p-1.5 text-slate-600 shadow-sm transition hover:bg-white hover:text-slate-900">
                      <ImagePlus className="h-3.5 w-3.5" />
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) =>
                          handleLogoSelect(e.target.files?.[0] ?? null)
                        }
                        className="hidden"
                      />
                    </label>
                    <button
                      type="button"
                      onClick={handleLogoRemove}
                      className="rounded-lg bg-white/90 p-1.5 text-red-600 shadow-sm transition hover:bg-white"
                      aria-label="Remove logo"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ) : (
                <label className="flex h-40 w-40 cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 bg-white text-xs text-slate-500 transition hover:border-blue-400 hover:bg-blue-50/40">
                  <ImagePlus className="h-6 w-6 text-slate-400" />
                  <span>Upload logo</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) =>
                      handleLogoSelect(e.target.files?.[0] ?? null)
                    }
                    className="hidden"
                  />
                </label>
              )}
              <p className="mt-2 text-[11px] text-slate-400">
                PNG, JPG, WebP, or SVG · max 4 MB · square works best
              </p>
            </div>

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
    </div>
  );
}
