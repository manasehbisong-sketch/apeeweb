"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Loader2,
  AlertCircle,
  CheckCircle2,
  ImagePlus,
  Trash2,
  Plus,
  Save,
  Eye,
  EyeOff,
  ExternalLink,
  RotateCcw,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { heroApi } from "@/lib/admin/hero";
import { PagePicker } from "@/components/admin/page-picker";

/* ---------------------------------------------------------------- */

type SlideRow = {
  id: string;
  eyebrow: string;
  title: string;
  description: string;
  image: string;
  cta_label: string;
  cta_href: string;
  cta_secondary_label: string | null;
  cta_secondary_href: string | null;
  display_order: number;
  published: boolean;
};

type FormState = {
  eyebrow: string;
  title: string;
  description: string;
  image: string;
  cta_label: string;
  cta_href: string;
  cta_secondary_label: string;
  cta_secondary_href: string;
  display_order: number;
  published: boolean;
};

type PendingFile = {
  file: File;
  previewUrl: string;
};

const ALLOWED_MIME = ["image/png", "image/jpeg", "image/webp"];
const MAX_BYTES = 6 * 1024 * 1024;

const toForm = (r: SlideRow): FormState => ({
  eyebrow: r.eyebrow ?? "",
  title: r.title ?? "",
  description: r.description ?? "",
  image: r.image ?? "",
  cta_label: r.cta_label ?? "",
  cta_href: r.cta_href ?? "",
  cta_secondary_label: r.cta_secondary_label ?? "",
  cta_secondary_href: r.cta_secondary_href ?? "",
  display_order: r.display_order ?? 0,
  published: Boolean(r.published),
});

/* ---------------------------------------------------------------- */

export default function EditHeroPage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const id = params?.id;

  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [saving, setSaving] = useState(false);
  const [toggling, setToggling] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const [form, setForm] = useState<FormState | null>(null);
  const [initial, setInitial] = useState<FormState | null>(null);
  const [pendingFile, setPendingFile] = useState<PendingFile | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const successTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  /* ---------- Load ---------- */
  useEffect(() => {
    if (!id) return;
    (async () => {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        router.replace("/admin/login");
        return;
      }

      const { data, error } = await supabase
        .from("hero_slides")
        .select(
          "id, eyebrow, title, description, image, cta_label, cta_href, cta_secondary_label, cta_secondary_href, display_order, published",
        )
        .eq("id", id)
        .maybeSingle();

      if (error || !data) {
        setNotFound(true);
        setLoading(false);
        return;
      }

      const f = toForm(data as SlideRow);
      setForm(f);
      setInitial(f);
      setLoading(false);
    })();
  }, [id, router]);

  /* ---------- Cleanup object URL + timer ---------- */
  useEffect(() => {
    return () => {
      if (pendingFile) URL.revokeObjectURL(pendingFile.previewUrl);
      if (successTimerRef.current) clearTimeout(successTimerRef.current);
    };
  }, [pendingFile]);

  /* ---------- Dirty ---------- */
  const dirty = useMemo(() => {
    if (!form || !initial) return false;
    if (pendingFile) return true;
    return JSON.stringify(form) !== JSON.stringify(initial);
  }, [form, initial, pendingFile]);

  /* ---------- Unsaved-changes guard ---------- */
  useEffect(() => {
    if (!dirty) return;
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [dirty]);

  /* ---------- In-page link guard ---------- */
  const handleCancel = () => {
    if (dirty && !confirm("Discard unsaved changes?")) return;
    router.push("/admin/hero");
  };

  /* ---------- Field helper ---------- */
  const set = <K extends keyof FormState>(key: K, value: FormState[K]) =>
    setForm((f) => (f ? { ...f, [key]: value } : f));

  /* ---------- Validation ---------- */
  const missing = useMemo(() => {
    if (!form) return [];
    const list: string[] = [];
    if (!form.eyebrow.trim()) list.push("eyebrow");
    if (!form.title.trim()) list.push("title");
    if (!form.description.trim()) list.push("description");
    if (!form.image && !pendingFile) list.push("image");
    if (!form.cta_label.trim()) list.push("CTA label");
    if (!form.cta_href.trim()) list.push("CTA URL");
    return list;
  }, [form, pendingFile]);

  const canSave = !!form && missing.length === 0 && dirty && !saving;

  /* ---------- Image pick ---------- */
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
    if (pendingFile) URL.revokeObjectURL(pendingFile.previewUrl);
    setPendingFile({ file, previewUrl: URL.createObjectURL(file) });
  }

  function clearPendingFile() {
    if (pendingFile) URL.revokeObjectURL(pendingFile.previewUrl);
    setPendingFile(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  /* ---------- Save ---------- */
  async function handleSave() {
    if (!form || !id || !canSave) return;
    setSaving(true);
    setError(null);
    setSuccess(false);

    const payload = {
      eyebrow: form.eyebrow.trim(),
      title: form.title.trim(),
      description: form.description.trim(),
      cta_label: form.cta_label.trim(),
      cta_href: form.cta_href.trim(),
      cta_secondary_label: form.cta_secondary_label.trim() || null,
      cta_secondary_href: form.cta_secondary_href.trim() || null,
      display_order: form.display_order,
      published: form.published,
    };

    const result = await heroApi.update(id, payload, pendingFile?.file);
    setSaving(false);

    if (!result.ok) {
      setError(result.error);
      return;
    }

    /* Re-fetch to pick up the new public image URL */
    const supabase = createClient();
    const { data } = await supabase
      .from("hero_slides")
      .select(
        "id, eyebrow, title, description, image, cta_label, cta_href, cta_secondary_label, cta_secondary_href, display_order, published",
      )
      .eq("id", id)
      .maybeSingle();

    if (data) {
      const f = toForm(data as SlideRow);
      setForm(f);
      setInitial(f);
    } else {
      setInitial(form);
    }

    if (pendingFile) {
      URL.revokeObjectURL(pendingFile.previewUrl);
      setPendingFile(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }

    setSuccess(true);
    if (successTimerRef.current) clearTimeout(successTimerRef.current);
    successTimerRef.current = setTimeout(() => setSuccess(false), 2400);
  }

  /* ---------- Publish toggle ---------- */
  async function handleTogglePublish() {
    if (!form || !id) return;
    setToggling(true);
    setError(null);
    const next = !form.published;
    setForm((f) => (f ? { ...f, published: next } : f));

    const result = await heroApi.togglePublish(id, next);
    setToggling(false);

    if (!result.ok) {
      setForm((f) => (f ? { ...f, published: !next } : f));
      setError(result.error);
      return;
    }

    setInitial((s) => (s ? { ...s, published: next } : s));
  }

  /* ---------- Reset form to initial ---------- */
  function handleReset() {
    if (!initial) return;
    if (!confirm("Revert all changes to the last saved version?")) return;
    clearPendingFile();
    setForm(initial);
    setError(null);
  }

  /* ---------- Loading / not-found ---------- */
  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-slate-400" />
      </div>
    );
  }

  if (notFound || !form) {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center justify-center px-4 py-24 text-center">
        <AlertCircle className="h-10 w-10 text-amber-500" />
        <h1 className="mt-4 text-lg font-semibold text-slate-900">
          Slide not found
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          It may have been deleted, or you may not have access to it.
        </p>
        <Link
          href="/admin/hero"
          className="mt-6 inline-flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-800"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to hero slides
        </Link>
      </div>
    );
  }

  const previewImage = pendingFile?.previewUrl ?? form.image;

  return (
    <div className="-m-6 flex min-h-[calc(100vh-4rem)] flex-col lg:-m-8">
      {/* ============ Top bar ============ */}
      <div className="sticky top-0 z-30 flex shrink-0 items-center justify-between gap-3 border-b border-slate-200 bg-white/95 px-4 py-3 backdrop-blur lg:px-6">
        <div className="flex min-w-0 items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={handleCancel}
            className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
            aria-label="Back to hero slides"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-slate-900">
              {form.title.trim() || "Untitled slide"}
            </p>
            <p className="truncate text-xs text-slate-500">
              {dirty ? (
                <span className="text-amber-600">Unsaved changes</span>
              ) : (
                <span>All changes saved</span>
              )}
              {" · "}
              <span
                className={
                  form.published ? "text-emerald-600" : "text-slate-500"
                }
              >
                {form.published ? "Live" : "Draft"}
              </span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleTogglePublish}
            disabled={toggling}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-2 text-xs font-medium transition disabled:opacity-60 ${
              form.published
                ? "border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
            }`}
            aria-label={form.published ? "Unpublish slide" : "Publish slide"}
          >
            {toggling ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : form.published ? (
              <Eye className="h-3.5 w-3.5" />
            ) : (
              <EyeOff className="h-3.5 w-3.5" />
            )}
            <span className="hidden sm:inline">
              {form.published ? "Live" : "Draft"}
            </span>
          </button>

          <button
            type="button"
            onClick={handleSave}
            disabled={!canSave}
            title={
              missing.length > 0
                ? `Missing: ${missing.join(", ")}`
                : !dirty
                  ? "No changes to save"
                  : "Save changes"
            }
            className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-3.5 py-2 text-sm font-semibold text-white transition hover:bg-blue-800 active:bg-blue-900 disabled:cursor-not-allowed disabled:opacity-50 sm:px-4"
          >
            {saving ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            <span className="hidden sm:inline">
              {saving ? "Saving…" : "Save"}
            </span>
          </button>
        </div>
      </div>

      {/* ============ Banners ============ */}
      {(error || success) && (
        <div className="shrink-0 space-y-2 border-b border-slate-200 bg-slate-50 px-4 py-2.5 lg:px-6">
          {error && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span className="min-w-0 flex-1">{error}</span>
            </div>
          )}
          {success && (
            <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>Changes saved</span>
            </div>
          )}
        </div>
      )}

      {/* ============ Body ============ */}
      <div className="flex-1 overflow-y-auto bg-slate-50">
        <div className="mx-auto max-w-6xl px-4 py-6 sm:py-8 lg:px-8">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,420px)]">
            {/* ---------- LEFT: Form ---------- */}
            <div className="space-y-5 lg:order-1">
              {/* Image */}
              <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
                <SectionLabel>Background image *</SectionLabel>

                {previewImage ? (
                  <div className="relative mt-3 overflow-hidden rounded-xl border border-slate-200">
                    <img
                      src={previewImage}
                      alt="Hero preview"
                      className="aspect-[16/9] w-full object-cover"
                    />
                    {pendingFile && (
                      <span className="absolute left-2 top-2 rounded-full bg-amber-500 px-2 py-0.5 text-[10px] font-semibold text-white shadow">
                        New image pending
                      </span>
                    )}
                    <div className="absolute bottom-2 right-2 flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="rounded-lg bg-white/95 px-2.5 py-1.5 text-xs font-medium text-slate-700 shadow-sm backdrop-blur transition hover:bg-white"
                      >
                        Change
                      </button>
                      {pendingFile && (
                        <button
                          type="button"
                          onClick={clearPendingFile}
                          className="inline-flex items-center gap-1 rounded-lg bg-white/95 px-2.5 py-1.5 text-xs font-medium text-slate-700 shadow-sm backdrop-blur transition hover:bg-white"
                        >
                          <RotateCcw className="h-3 w-3" />
                          Revert
                        </button>
                      )}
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
                      value={form.eyebrow}
                      onChange={(e) => set("eyebrow", e.target.value)}
                      placeholder="e.g. Education"
                      maxLength={100}
                      className={inputCls}
                    />
                    <Hint>Short uppercase label shown above the title</Hint>
                  </div>

                  <div>
                    <FieldLabel required>Title</FieldLabel>
                    <input
                      value={form.title}
                      onChange={(e) => set("title", e.target.value)}
                      placeholder="Every child deserves a chance to learn"
                      maxLength={200}
                      className={inputCls}
                    />
                  </div>

                  <div>
                    <FieldLabel required>Description</FieldLabel>
                    <textarea
                      value={form.description}
                      onChange={(e) => set("description", e.target.value)}
                      rows={3}
                      maxLength={500}
                      placeholder="A short paragraph that sets the tone."
                      className={`${inputCls} resize-y`}
                    />
                    <Hint>{form.description.length}/500</Hint>
                  </div>
                </div>
              </section>

              {/* CTAs */}
              <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
                <SectionLabel>Call to action</SectionLabel>

                <div className="mt-3 space-y-4">
                  <div>
                    <p className="mb-2 text-xs font-semibold text-slate-700">
                      Primary <span className="text-red-500">*</span>
                    </p>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <div>
                        <FieldLabel>Label</FieldLabel>
                        <input
                          value={form.cta_label}
                          onChange={(e) => set("cta_label", e.target.value)}
                          maxLength={60}
                          className={inputCls}
                        />
                      </div>
                      <div>
                        <PagePicker
                          label="URL"
                          value={form.cta_href}
                          onChange={(href) => set("cta_href", href)}
                          context="hero"
                          hint="Pick a page from the site, or paste a custom URL below."
                        />
                        {/* Raw fallback so editors can enter external URLs or detail pages */}
                        <input
                          value={form.cta_href}
                          onChange={(e) => set("cta_href", e.target.value)}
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
                      {(form.cta_secondary_label ||
                        form.cta_secondary_href) && (
                        <button
                          type="button"
                          onClick={() => {
                            set("cta_secondary_label", "");
                            set("cta_secondary_href", "");
                          }}
                          className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 transition hover:text-red-600"
                        >
                          <Trash2 className="h-3 w-3" />
                          Clear
                        </button>
                      )}
                    </div>

                    {form.cta_secondary_label || form.cta_secondary_href ? (
                      <div className="grid gap-3 sm:grid-cols-2">
                        <div>
                          <FieldLabel>Label</FieldLabel>
                          <input
                            value={form.cta_secondary_label}
                            onChange={(e) =>
                              set("cta_secondary_label", e.target.value)
                            }
                            maxLength={60}
                            placeholder="Support us"
                            className={inputCls}
                          />
                        </div>
                        <div>
                          <PagePicker
                            label="URL"
                            value={form.cta_secondary_href}
                            onChange={(href) =>
                              set("cta_secondary_href", href)
                            }
                            context="hero"
                            hint="Pick a page from the site, or paste a custom URL below."
                          />
                          <input
                            value={form.cta_secondary_href}
                            onChange={(e) =>
                              set("cta_secondary_href", e.target.value)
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
                          set("cta_secondary_label", "Support us");
                          set("cta_secondary_href", "/donate");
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
                      value={form.display_order}
                      onChange={(e) =>
                        set("display_order", Number(e.target.value) || 0)
                      }
                      className={inputCls}
                    />
                    <Hint>Lower numbers appear first in the carousel</Hint>
                  </div>

                  <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-slate-200 p-3 transition hover:bg-slate-50">
                    <input
                      type="checkbox"
                      checked={form.published}
                      onChange={(e) => set("published", e.target.checked)}
                      className="mt-0.5 h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                    />
                    <div>
                      <p className="text-sm font-medium text-slate-800">
                        Published
                      </p>
                      <p className="mt-0.5 text-[11px] text-slate-500">
                        {form.published
                          ? "Visible on the public homepage once saved"
                          : "Saved as draft — not visible publicly"}
                      </p>
                    </div>
                  </label>
                </div>
              </section>

              {/* Actions */}
              <div className="flex flex-col gap-2 pt-2 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleCancel}
                    className="rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                  {dirty && (
                    <button
                      type="button"
                      onClick={handleReset}
                      className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      Revert
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-2 sm:justify-end">
                  <a
                    href="/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hidden items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 sm:inline-flex"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    Preview site
                  </a>
                  <button
                    type="button"
                    onClick={handleSave}
                    disabled={!canSave}
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-800 active:bg-blue-900 disabled:cursor-not-allowed disabled:opacity-60 sm:flex-initial"
                  >
                    {saving ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Save className="h-4 w-4" />
                    )}
                    {saving ? "Saving…" : "Save changes"}
                  </button>
                </div>
              </div>
            </div>

            {/* ---------- RIGHT: Live preview ---------- */}
            <aside className="lg:order-2 lg:sticky lg:top-20 lg:self-start">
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
                  {previewImage ? (
                    <div
                      className="absolute inset-0 bg-cover bg-center"
                      style={{ backgroundImage: `url(${previewImage})` }}
                    />
                  ) : (
                    <div className="absolute inset-0 flex items-center justify-center text-xs text-white/50">
                      No image
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/55 to-black/25" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />

                  <div className="relative flex h-full items-center p-4 sm:p-6">
                    <div className="max-w-lg text-white">
                      {form.eyebrow.trim() && (
                        <p className="mb-2 inline-flex items-center text-[0.6rem] font-bold uppercase tracking-[0.2em] text-[#8ec1ff] sm:text-[0.68rem]">
                          <span className="mr-2 inline-block h-[2px] w-5 bg-[#8ec1ff]" />
                          {form.eyebrow}
                        </p>
                      )}
                      <h2 className="mb-2 text-lg font-extrabold leading-tight tracking-tight sm:text-xl md:text-2xl">
                        {form.title.trim() || (
                          <span className="text-white/40">Your title here</span>
                        )}
                      </h2>
                      <p className="mb-3 line-clamp-3 text-xs leading-relaxed text-white/85 sm:text-sm">
                        {form.description.trim() || (
                          <span className="text-white/40">
                            Description will appear here…
                          </span>
                        )}
                      </p>

                      <div className="flex flex-wrap gap-1.5">
                        {form.cta_label.trim() && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1.5 text-[11px] font-bold text-[#0b4da2] shadow">
                            {form.cta_label}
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
                        {form.cta_secondary_label.trim() && (
                          <span className="inline-flex items-center rounded-full border border-white/40 bg-white/10 px-3 py-1.5 text-[11px] font-semibold text-white backdrop-blur">
                            {form.cta_secondary_label}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                <p className="mt-2 text-[10px] leading-relaxed text-slate-400">
                  On the homepage this renders full-width. Text scales with
                  viewport.
                </p>
              </div>

              {/* Checklist */}
              {missing.length > 0 ? (
                <div className="mt-3 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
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
              ) : (
                <div className="mt-3 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-800">
                  <p className="flex items-center gap-1.5 font-medium">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    All required fields complete
                  </p>
                </div>
              )}
            </aside>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- */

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
