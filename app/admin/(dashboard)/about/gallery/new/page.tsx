"use client";

import { useRef, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Loader2,
  Upload,
  X,
  AlertCircle,
  CheckCircle2,
  ImagePlus,
} from "lucide-react";
import { galleryApi } from "@/lib/admin/gallery";

const CATEGORIES = [
  "Field Work",
  "Events",
  "Team",
  "Community",
  "Facilities",
  "Programs",
];

type StagedFile = {
  id: string;
  file: File;
  previewUrl: string;
  alt: string;
};

export default function NewGalleryPage() {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);

  /* ---- Shared metadata ---- */
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [caption, setCaption] = useState("");
  const [published, setPublished] = useState(true);

  /* ---- Files ---- */
  const [files, setFiles] = useState<StagedFile[]>([]);

  /* ---- Drag state ---- */
  const [dragging, setDragging] = useState(false);

  /* ---- Status ---- */
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  /* ---- Add files ---- */
  const handleSelect = useCallback((fileList: FileList | null) => {
    if (!fileList) return;
    const next: StagedFile[] = [];
    for (const file of Array.from(fileList)) {
      if (!file.type.startsWith("image/")) continue;
      next.push({
        id: crypto.randomUUID(),
        file,
        previewUrl: URL.createObjectURL(file),
        alt: file.name.replace(/\.[^.]+$/, "").replace(/[-_]/g, " "),
      });
    }
    setFiles((prev) => [...prev, ...next]);
  }, []);

  function removeFile(id: string) {
    setFiles((prev) => {
      const target = prev.find((f) => f.id === id);
      if (target) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((f) => f.id !== id);
    });
  }

  function updateAlt(id: string, alt: string) {
    setFiles((prev) => prev.map((f) => (f.id === id ? { ...f, alt } : f)));
  }

  function clearAll() {
    files.forEach((f) => URL.revokeObjectURL(f.previewUrl));
    setFiles([]);
  }

  /* ---- Upload ---- */
  async function handleUpload() {
    setError(null);

    if (files.length === 0) return;

    if (files.some((f) => !f.alt.trim())) {
      setError("Every image needs alt text.");
      return;
    }

    setBusy(true);

    const result = await galleryApi.createMany(
      files.map((f, i) => ({
        data: {
          alt: f.alt.trim(),
          caption: caption.trim() || null,
          category,
          aspect: 1,
          display_order: i,
          published,
        },
        file: f.file,
      })),
    );

    setBusy(false);

    if (!result.ok) {
      setError(result.error);
      return;
    }

    /* Batch fields are top-level — matches the edge function response */
    if (result.failed > 0) {
      setError(
        `${result.succeeded} uploaded, ${result.failed} failed: ` +
          result.errors.map((e) => `#${e.index + 1}: ${e.error}`).join("; "),
      );
      return;
    }

    setDone(true);
    setTimeout(() => {
      router.push("/admin/about/gallery");
      router.refresh();
    }, 900);
  }

  return (
    <div className="min-h-screen pb-28">
      <div className="mx-auto max-w-5xl space-y-6 px-4 py-6 lg:px-8">
        {/* ---- Header ---- */}
        <div>
          <Link
            href="/admin/gallery"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 transition hover:text-slate-800"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to gallery
          </Link>
          <h1 className="mt-2 text-2xl font-bold text-slate-900">Add images</h1>
          <p className="mt-1 text-sm text-slate-500">
            Upload one or many images. Category and caption apply to the whole
            batch.
          </p>
        </div>

        {/* ---- Batch details ---- */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="mb-3 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
            Batch details
          </p>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className={inputCls}
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Visibility
              </label>
              <label className="flex h-[38px] cursor-pointer items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 transition hover:bg-slate-50">
                <input
                  type="checkbox"
                  checked={published}
                  onChange={(e) => setPublished(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                />
                Publish immediately
              </label>
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Caption{" "}
                <span className="text-slate-400">(optional, shared)</span>
              </label>
              <textarea
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                rows={2}
                placeholder="A short caption shown on hover or in the lightbox."
                className={`${inputCls} resize-none`}
              />
            </div>
          </div>
        </div>

        {/* ---- Drop zone ---- */}
        <label
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={(e) => {
            e.preventDefault();
            setDragging(false);
          }}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            handleSelect(e.dataTransfer.files);
          }}
          className={`flex cursor-pointer flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed py-16 text-sm transition-all duration-200 ${
            dragging
              ? "border-blue-500 bg-blue-50 scale-[1.01]"
              : "border-slate-300 bg-slate-50 hover:border-blue-400 hover:bg-blue-50/40"
          }`}
        >
          <div
            className={`flex h-14 w-14 items-center justify-center rounded-full shadow-sm transition-all duration-200 ${
              dragging
                ? "bg-blue-600 text-white scale-110"
                : "bg-white text-slate-400"
            }`}
          >
            <Upload className="h-6 w-6" />
          </div>
          <div className="text-center">
            <p className="text-sm font-medium text-slate-700">
              {dragging
                ? "Drop to add images"
                : "Drop images here or click to browse"}
            </p>
            <p className="mt-0.5 text-xs text-slate-400">
              PNG, JPG, WebP, GIF — up to 8 MB each
            </p>
          </div>
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            multiple
            onChange={(e) => handleSelect(e.target.files)}
            className="hidden"
          />
        </label>

        {/* ---- Banners ---- */}
        {error && (
          <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}
        {done && (
          <div className="flex items-start gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
            <span>
              {files.length} image{files.length === 1 ? "" : "s"} uploaded.
              Redirecting…
            </span>
          </div>
        )}

        {/* ---- Preview grid ---- */}
        {files.length > 0 && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                {files.length} image{files.length === 1 ? "" : "s"} ready
              </p>
              <button
                type="button"
                onClick={clearAll}
                disabled={busy}
                className="text-xs font-medium text-slate-500 transition hover:text-red-600 disabled:opacity-50"
              >
                Clear all
              </button>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {files.map((f) => (
                <div
                  key={f.id}
                  className="group overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition-all duration-200 hover:border-slate-300 hover:shadow-md"
                >
                  {/* Preview */}
                  <div className="relative aspect-square bg-slate-100">
                    <img
                      src={f.previewUrl}
                      alt={f.alt}
                      className="h-full w-full object-cover"
                    />

                    {/* Remove — always visible on mobile, hover on desktop */}
                    <button
                      type="button"
                      onClick={() => removeFile(f.id)}
                      disabled={busy}
                      className="absolute right-2 top-2 rounded-lg bg-white/90 p-1.5 text-red-600 opacity-100 shadow-sm transition hover:bg-white hover:scale-105 disabled:opacity-50 sm:opacity-0 sm:group-hover:opacity-100"
                      aria-label="Remove"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  {/* Alt input */}
                  <div className="space-y-2 p-3">
                    <label className="block text-[11px] font-medium uppercase tracking-wide text-slate-500">
                      Alt text
                    </label>
                    <input
                      value={f.alt}
                      onChange={(e) => updateAlt(f.id, e.target.value)}
                      disabled={busy}
                      placeholder="Describe the image"
                      className={`${inputCls} text-xs`}
                    />
                    <p className="truncate text-[10px] text-slate-400">
                      {f.file.name} · {(f.file.size / 1024 / 1024).toFixed(1)}{" "}
                      MB
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ---- Empty hint when no files but has been scrolled past dropzone ---- */}
        {files.length === 0 && !dragging && (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white py-10 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
              <ImagePlus className="h-5 w-5" />
            </div>
            <p className="mt-3 text-sm font-medium text-slate-900">
              No images staged
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Drag images into the drop zone above to get started.
            </p>
          </div>
        )}
      </div>

      {/* ---- Sticky action bar ---- */}
      <div className="fixed bottom-0 left-0 right-0 z-20 border-t border-slate-200 bg-white/95 backdrop-blur-md md:left-72">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-3 lg:px-8">
          <Link
            href="/admin/gallery"
            className="text-sm font-medium text-slate-500 transition hover:text-slate-800"
          >
            Cancel
          </Link>

          <div className="flex items-center gap-3">
            {files.length > 0 && (
              <span className="hidden text-xs text-slate-400 sm:inline">
                {files.length} image{files.length === 1 ? "" : "s"}
              </span>
            )}
            <button
              type="button"
              onClick={handleUpload}
              disabled={files.length === 0 || busy || done}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-800 hover:shadow disabled:cursor-not-allowed disabled:opacity-60"
            >
              {busy ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Upload className="h-4 w-4" />
              )}
              {busy
                ? "Uploading…"
                : `Upload ${files.length} image${
                    files.length === 1 ? "" : "s"
                  }`}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

const inputCls =
  "w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 disabled:opacity-60";
