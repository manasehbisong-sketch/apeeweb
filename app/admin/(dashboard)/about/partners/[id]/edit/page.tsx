"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Loader2,
  AlertCircle,
  CheckCircle2,
  ImagePlus,
  Trash2,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { partnersApi } from "@/lib/admin/partners";

export default function EditPartnerPage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const id = params.id;

  const [loading, setLoading] = useState(true);
  const [name, setName] = useState("");
  const [short, setShort] = useState("");
  const [websiteUrl, setWebsiteUrl] = useState("");
  const [published, setPublished] = useState(false);

  const [existingLogoUrl, setExistingLogoUrl] = useState<string | null>(null);
  const [newLogoFile, setNewLogoFile] = useState<File | null>(null);
  const [newLogoPreview, setNewLogoPreview] = useState("");

  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    (async () => {
      const supabase = createClient();
      const { data } = await supabase
        .from("partners")
        .select("*")
        .eq("id", id)
        .single();

      if (data) {
        setName(data.name ?? "");
        setShort(data.short ?? "");
        setWebsiteUrl(data.website_url ?? "");
        setPublished(data.published ?? false);
        setExistingLogoUrl(data.logo_url ?? null);
      }
      setLoading(false);
    })();
  }, [id]);

  function handleLogoSelect(f: File | null) {
    setNewLogoFile(f);
    if (f) setNewLogoPreview(URL.createObjectURL(f));
  }

  function handleLogoRemove() {
    setNewLogoPreview("");
    setNewLogoFile(null);
  }

  async function handleSubmit() {
    setError(null);
    setSuccess(false);
    if (!name.trim()) {
      setError("Name is required");
      return;
    }
    setBusy(true);

    const result = await partnersApi.update(
      id,
      {
        name: name.trim(),
        short: short.trim() || null,
        website_url: websiteUrl.trim() || null,
        published,
      },
      newLogoFile ?? undefined,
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
    }, 700);
  }

  const displayedLogo = newLogoPreview || existingLogoUrl;

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-slate-200 border-t-blue-600" />
      </div>
    );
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
              Edit partner
            </p>
            <p className="truncate text-xs text-slate-500">
              {short || name || "—"}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleSubmit}
          disabled={busy}
          className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-800 disabled:opacity-60"
        >
          {busy ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <CheckCircle2 className="h-4 w-4" />
          )}
          {busy ? "Saving…" : "Save changes"}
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
              <span>Saved. Redirecting…</span>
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
            />

            <input
              value={short}
              onChange={(e) => setShort(e.target.value)}
              placeholder="Short name or acronym (optional)"
              className="mt-4 w-full border-0 bg-transparent p-0 text-base text-slate-600 outline-none placeholder:text-slate-400 lg:text-lg"
            />

            <input
              value={websiteUrl}
              onChange={(e) => setWebsiteUrl(e.target.value)}
              placeholder="https://example.org (optional)"
              type="url"
              className="mt-3 w-full border-0 bg-transparent p-0 text-sm text-slate-500 outline-none placeholder:text-slate-300"
            />

            <div className="mt-10">
              <p className="mb-3 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                Logo
              </p>
              {displayedLogo ? (
                <div className="relative inline-block overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
                  <img
                    src={displayedLogo}
                    alt="Logo"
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
                    {newLogoFile && (
                      <button
                        type="button"
                        onClick={handleLogoRemove}
                        className="rounded-lg bg-white/90 p-1.5 text-slate-600 shadow-sm transition hover:bg-white"
                        title="Cancel new logo"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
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
                {newLogoFile
                  ? "A new logo will replace the current one on save."
                  : "Upload a new file to replace the current logo."}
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
