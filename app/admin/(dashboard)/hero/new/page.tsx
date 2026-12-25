"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Loader2,
  AlertCircle,
  CheckCircle2,
  ImagePlus,
  Trash2,
  Plus,
  Eye,
  EyeOff,
} from "lucide-react";
import { heroApi } from "@/lib/admin/hero";
import { PagePicker } from "@/components/admin/page-picker";

const ALLOWED_MIME = ["image/png", "image/jpeg", "image/webp"];
const MAX_BYTES = 6 * 1024 * 1024;

export default function NewHeroPage() {
  const router = useRouter();

  /* ---- Fields ---- */
  const [eyebrow, setEyebrow] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [ctaLabel, setCtaLabel] = useState("Discover our work");
  const [ctaHref, setCtaHref] = useState("/projects");
  const [ctaSecondaryLabel, setCtaSecondaryLabel] = useState("");
  const [ctaSecondaryHref, setCtaSecondaryHref] = useState("");
  const [displayOrder, setDisplayOrder] = useState(0);
  const [published, setPublished] = useState(false);

  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imageUrl, setImageUrl] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [busy, setBusy] = useState(false);

  /* Clean up object URL */
  useEffect(() => {
    return () => {
      if (imageUrl.startsWith("blob:")) URL.revokeObjectURL(imageUrl);
    };
  }, [imageUrl]);

  const canSubmit =
    !busy &&
    !success &&
    !!eyebrow.trim() &&
    !!title.trim() &&
    !!description.trim() &&
    !!imageFile &&
    !!ctaLabel.trim() &&
    !!ctaHref.trim();

  const missing = useMemo(() => {
    const list: string[] = [];
    if (!eyebrow.trim()) list.push("eyebrow");
    if (!title.trim()) list.push("title");
    if (!description.trim()) list.push("description");
    if (!imageFile) list.push("image");
    if (!ctaLabel.trim()) list.push("CTA label");
    if (!ctaHref.trim()) list.push("CTA URL");
    return list;
  }, [eyebrow, title, description, imageFile, ctaLabel, ctaHref]);

  function onPickImage(file: File) {
    setError(null);
    if (!ALLOWED_MIME.includes(file.type)) {
      setError("Choose a PNG, JPEG, or WebP image.");
      return;
    }
    if (file.size > MAX_BYTES) {
      setError("Image too large (max 6 MB).");
      return;
    }
    if (imageUrl.startsWith("blob:")) URL.revokeObjectURL(imageUrl);
    setImageFile(file);
    setImageUrl(URL.createObjectURL(file));
  }

  function removeImage() {
    if (imageUrl.startsWith("blob:")) URL.revokeObjectURL(imageUrl);
    setImageFile(null);
    setImageUrl("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  async function handleSubmit() {
    if (!canSubmit || !imageFile) return;
    setError(null);
    setBusy(true);

    const result = await heroApi.create(
      {
        eyebrow: eyebrow.trim(),
        title: title.trim(),
        description: description.trim(),
        cta_label: ctaLabel.trim(),
        cta_href: ctaHref.trim(),
        cta_secondary_label: ctaSecondaryLabel.trim() || null,
        cta_secondary_href: ctaSecondaryHref.trim() || null,
        display_order: displayOrder,
        published,
      },
      imageFile,
    );

    setBusy(false);

    if (!result.ok) {
      setError(result.error);
      return;
    }

    setSuccess(true);
    setTimeout(() => {
      router.push("/admin/hero");
      router.refresh();
    }, 700);
  }

  return (
    <div className="-m-6 flex min-h-[calc(100vh-4rem)] flex-col lg:-m-8">
      {/* ---- Top bar ---- */}
      <div className="sticky top-0 z-20 flex shrink-0 items-center justify-between gap-3 border-b border-slate-200 bg-white/95 px-4 py-3 backdrop-blur lg:px-6">
        <div className="flex min-w-0 items-center gap-2 sm:gap-3">
          <Link
            href="/admin/hero"
            className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
            aria-label="Back to hero slides"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-slate-900">
              New hero slide
            </p>
            <p className="truncate text-xs text-slate-500">
              {eyebrow.trim() || "Untitled"} ·{" "}
              <span
                className={published ? "text-emerald-600" : "text-slate-500"}
              >
                {published ? "Published" : "Draft"}
              </span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setPublished((p) => !p)}
            className={`hidden items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium transition sm:inline-flex ${
              published
                ? "border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
            }`}
            aria-label={published ? "Mark as draft" : "Mark as published"}
          >
            {published ? (
              <Eye className="h-3.5 w-3.5" />
            ) : (
              <EyeOff className="h-3.5 w-3.5" />
            )}
            {published ? "Live" : "Draft"}
          </button>

          <button
            type="button"
            onClick={handleSubmit}
            disabled={!canSubmit}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-3.5 py-2 text-sm font-semibold text-white transition hover:bg-blue-800 active:bg-blue-900 disabled:cursor-not-allowed disabled:opacity-60 sm:px-4"
            title={
              canSubmit
                ? published
                  ? "Publish slide"
                  : "Save as draft"
                : `Missing: ${missing.join(", ")}`
            }
          >
            {busy ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <CheckCircle2 className="h-4 w-4" />
            )}
            <span className="hidden sm:inline">
              {busy ? "Saving…" : published ? "Publish" : "Save draft"}
            </span>
            <span className="sm:hidden">{busy ? "…" : "Save"}</span>
          </button>
        </div>
      </div>

      {/* ---- Banners ---- */}
      {(error || success) && (
        <div className="shrink-0 space-y-2 border-b border-slate-200 bg-slate-50 px-4 py-3 lg:px-6">
          {error && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}
          {success && (
            <div className="flex items-start gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
              <span>Slide created. Redirecting…</span>
            </div>
          )}
        </div>
      )}

      {/* ---- Body ---- */}
      <div className="flex-1 overflow-y-auto bg-slate-50">
        <div className="mx-auto max-w-6xl px-4 py-6 sm:py-8 lg:px-8">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,420px)]">
            {/* ============ LEFT: Form ============ */}
            <div className="space-y-5">
              {/* Image */}
              <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
                <SectionLabel>Background image *</SectionLabel>

                {imageUrl ? (
                  <div className="relative mt-3 overflow-hidden rounded-xl border border-slate-200">
                    <img
                      src={imageUrl}
                      alt="Hero preview"
                      className="aspect-[16/9] w-full object-cover"
                    />
                    <div className="absolute bottom-2 right-2 flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="rounded-lg bg-white/95 px-2.5 py-1.5 text-xs font-medium text-slate-700 shadow-sm backdrop-blur transition hover:bg-white"
                      >
                        Change
                      </button>
                      <button
                        type="button"
                        onClick={removeImage}
                        className="inline-flex items-center gap-1 rounded-lg bg-white/95 px-2.5 py-1.5 text-xs font-medium text-red-600 shadow-sm backdrop-blur transition hover:bg-white"
                      >
                        <Trash2 className="h-3 w-3" />
                        Remove
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="mt-3 flex aspect-[16/9] w-full cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-300 bg-white text-sm text-slate-500 transition hover:border-blue-400 hover:bg-blue-50/40"
                  >
                    <ImagePlus className="h-6 w-6 text-slate-400" />
                    <span>Click to upload a hero image</span>
                    <span className="text-xs text-slate-400">
                      Recommended: 2400×1350 · PNG/JPEG/WebP · under 6 MB
                    </span>
                  </button>
                )}

                <input
                  ref={fileInputRef}
                  type="file"
                  accept={ALLOWED_MIME.join(",")}
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) onPickImage(f);
                  }}
                  className="hidden"
                />
              </section>

              {/* Content */}
              <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
                <SectionLabel>Content</SectionLabel>
                <div className="mt-3 space-y-4">
                  <div>
                    <FieldLabel required>Eyebrow</FieldLabel>
                    <input
                      value={eyebrow}
                      onChange={(e) => setEyebrow(e.target.value)}
                      placeholder="e.g. Education"
                      maxLength={100}
                      className={inputCls}
                    />
                    <Hint>Short uppercase label shown above the title</Hint>
                  </div>

                  <div>
                    <FieldLabel required>Title</FieldLabel>
                    <input
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="Every child deserves a chance to learn"
                      maxLength={200}
                      className={inputCls}
                    />
                  </div>

                  <div>
                    <FieldLabel required>Description</FieldLabel>
                    <textarea
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      rows={3}
                      maxLength={500}
                      placeholder="A short paragraph that sets the tone."
                      className={`${inputCls} resize-y`}
                    />
                    <Hint>{description.length}/500</Hint>
                  </div>
                </div>
              </section>

              {/* CTAs */}
              <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
                <SectionLabel>Call to action</SectionLabel>

                <div className="mt-3 space-y-4">
                  <div>
                    <div className="mb-2 flex items-center justify-between">
                      <p className="text-xs font-semibold text-slate-700">
                        Primary <span className="text-red-500">*</span>
                      </p>
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <div>
                        <FieldLabel>Label</FieldLabel>
                        <input
                          value={ctaLabel}
                          onChange={(e) => setCtaLabel(e.target.value)}
                          maxLength={60}
                          className={inputCls}
                        />
                      </div>
                      <div>
                        <PagePicker
                          label="URL"
                          value={ctaHref}
                          onChange={setCtaHref}
                          context="hero"
                          hint="Pick a page from the site, or paste a custom URL below."
                        />
                        <input
                          value={ctaHref}
                          onChange={(e) => setCtaHref(e.target.value)}
                          maxLength={300}
                          placeholder="/projects or https://…"
                          aria-label="Custom URL for primary CTA"
                          className={`${inputCls} mt-1.5 text-xs`}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="border-t border-slate-100 pt-4">
                    <div className="mb-2 flex items-center justify-between">
                      <p className="text-xs font-semibold text-slate-700">
                        Secondary{" "}
                        <span className="font-normal text-slate-400">
                          (optional)
                        </span>
                      </p>
                      {(ctaSecondaryLabel || ctaSecondaryHref) && (
                        <button
                          type="button"
                          onClick={() => {
                            setCtaSecondaryLabel("");
                            setCtaSecondaryHref("");
                          }}
                          className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 transition hover:text-red-600"
                        >
                          <Trash2 className="h-3 w-3" />
                          Clear
                        </button>
                      )}
                    </div>

                    {ctaSecondaryLabel || ctaSecondaryHref ? (
                      <div className="grid gap-3 sm:grid-cols-2">
                        <div>
                          <FieldLabel>Label</FieldLabel>
                          <input
                            value={ctaSecondaryLabel}
                            onChange={(e) =>
                              setCtaSecondaryLabel(e.target.value)
                            }
                            maxLength={60}
                            placeholder="Support us"
                            className={inputCls}
                          />
                        </div>
                        <div>
                          <PagePicker
                            label="URL"
                            value={ctaSecondaryHref}
                            onChange={setCtaSecondaryHref}
                            context="hero"
                            hint="Pick a page from the site, or paste a custom URL below."
                          />
                          <input
                            value={ctaSecondaryHref}
                            onChange={(e) =>
                              setCtaSecondaryHref(e.target.value)
                            }
                            maxLength={300}
                            placeholder="/donate or https://…"
                            aria-label="Custom URL for secondary CTA"
                            className={`${inputCls} mt-1.5 text-xs`}
                          />
                        </div>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setCtaSecondaryLabel("Support us");
                          setCtaSecondaryHref("/donate");
                        }}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-dashed border-slate-300 px-3 py-2 text-xs font-medium text-slate-600 transition hover:border-blue-400 hover:bg-blue-50/40 hover:text-blue-700"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        Add secondary CTA
                      </button>
                    )}
                  </div>
                </div>
              </section>

              {/* Settings */}
              <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
                <SectionLabel>Settings</SectionLabel>
                <div className="mt-3 space-y-4">
                  <div>
                    <FieldLabel>Display order</FieldLabel>
                    <input
                      type="number"
                      value={displayOrder}
                      onChange={(e) =>
                        setDisplayOrder(Number(e.target.value) || 0)
                      }
                      className={inputCls}
                    />
                    <Hint>Lower numbers appear first in the carousel</Hint>
                  </div>

                  <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-slate-200 p-3 transition hover:bg-slate-50">
                    <input
                      type="checkbox"
                      checked={published}
                      onChange={(e) => setPublished(e.target.checked)}
                      className="mt-0.5 h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                    />
                    <div>
                      <p className="text-sm font-medium text-slate-800">
                        Publish immediately
                      </p>
                      <p className="mt-0.5 text-[11px] text-slate-500">
                        {published
                          ? "Visible on the public homepage once saved"
                          : "Saved as draft — not visible publicly"}
                      </p>
                    </div>
                  </label>
                </div>
              </section>

              {/* Mobile action bar */}
              <div className="flex items-center justify-between gap-2 pt-2 lg:hidden">
                <Link
                  href="/admin/hero"
                  className="rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
                >
                  Cancel
                </Link>
                <button
                  type="button"
                  onClick={handleSubmit}
                  disabled={!canSubmit}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-800 active:bg-blue-900 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {busy ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <CheckCircle2 className="h-4 w-4" />
                  )}
                  {busy ? "Saving…" : published ? "Publish" : "Save draft"}
                </button>
              </div>
            </div>

            {/* ============ RIGHT: Live preview ============ */}
            <aside className="lg:sticky lg:top-20 lg:self-start">
              <div className="rounded-2xl border border-slate-200 bg-white p-3 shadow-sm sm:p-4">
                <div className="mb-2 flex items-center justify-between">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                    Live preview
                  </p>
                  <span className="text-[10px] text-slate-400">
                    Homepage hero
                  </span>
                </div>

                <div className="relative aspect-[4/5] w-full overflow-hidden rounded-xl bg-[#0b4da2] sm:aspect-[16/10]">
                  {imageUrl ? (
                    <div
                      className="absolute inset-0 bg-cover bg-center"
                      style={{ backgroundImage: `url(${imageUrl})` }}
                    />
                  ) : (
                    <div className="absolute inset-0 flex items-center justify-center text-xs text-white/50">
                      No image yet
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/55 to-black/25" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />

                  <div className="relative flex h-full items-center p-4 sm:p-6">
                    <div className="max-w-lg text-white">
                      {eyebrow.trim() && (
                        <p className="mb-2 inline-flex items-center text-[0.6rem] font-bold uppercase tracking-[0.2em] text-[#8ec1ff] sm:text-[0.68rem]">
                          <span className="mr-2 inline-block h-[2px] w-5 bg-[#8ec1ff]" />
                          {eyebrow}
                        </p>
                      )}
                      <h2 className="mb-2 text-lg font-extrabold leading-tight tracking-tight sm:text-xl md:text-2xl">
                        {title.trim() || (
                          <span className="text-white/40">Your title here</span>
                        )}
                      </h2>
                      <p className="mb-3 line-clamp-3 text-xs leading-relaxed text-white/85 sm:text-sm">
                        {description.trim() || (
                          <span className="text-white/40">
                            Description will appear here…
                          </span>
                        )}
                      </p>

                      <div className="flex flex-wrap gap-1.5">
                        {ctaLabel.trim() && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1.5 text-[11px] font-bold text-[#0b4da2] shadow">
                            {ctaLabel}
                            <svg
                              width="10"
                              height="10"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2.4"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              aria-hidden
                            >
                              <line x1="5" y1="12" x2="19" y2="12" />
                              <polyline points="12 5 19 12 12 19" />
                            </svg>
                          </span>
                        )}
                        {ctaSecondaryLabel.trim() && (
                          <span className="inline-flex items-center rounded-full border border-white/40 bg-white/10 px-3 py-1.5 text-[11px] font-semibold text-white backdrop-blur">
                            {ctaSecondaryLabel}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                <p className="mt-2 text-[10px] leading-relaxed text-slate-400">
                  On the homepage this renders full-width. Text and buttons
                  scale to viewport.
                </p>
              </div>

              {/* Missing checklist — desktop only, helps guide filling */}
              {missing.length > 0 && (
                <div className="mt-3 hidden rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800 lg:block">
                  <p className="mb-1.5 font-semibold">Still needed:</p>
                  <ul className="space-y-0.5">
                    {missing.map((m) => (
                      <li key={m} className="flex items-center gap-1.5">
                        <span className="h-1 w-1 rounded-full bg-amber-500" />
                        {m}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </aside>
          </div>
        </div>
      </div>

      {/* Global dark safe-area bottom spacing on mobile (optional) */}
      <div className="h-2 lg:h-0" />
    </div>
  );
}

/* ---------- Small helpers ---------- */

const inputCls =
  "w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20";

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
      {children}
    </p>
  );
}

function FieldLabel({
  children,
  required,
}: {
  children: React.ReactNode;
  required?: boolean;
}) {
  return (
    <label className="mb-1.5 block text-xs font-medium text-slate-600">
      {children} {required && <span className="text-red-500">*</span>}
    </label>
  );
}

function Hint({ children }: { children: React.ReactNode }) {
  return <p className="mt-1 text-[11px] text-slate-400">{children}</p>;
}
