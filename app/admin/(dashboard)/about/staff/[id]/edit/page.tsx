"use client";

import { useEffect, useState, use } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Loader2,
  AlertCircle,
  CheckCircle2,
  Settings,
  X,
  ImagePlus,
  Plus,
  Trash2,
  Crown,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { staffApi } from "@/lib/admin/staff";

type StaffRow = {
  id: string;
  name: string;
  role: string;
  credentials: string | null;
  image: string | null;
  tags: string[];
  is_founder: boolean;
  display_order: number;
  published: boolean;
};

export default function EditStaffPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  /* ---- Fields ---- */
  const [name, setName] = useState("");
  const [role, setRole] = useState("");
  const [credentials, setCredentials] = useState("");
  const [tagInput, setTagInput] = useState("");
  const [tags, setTags] = useState<string[]>([]);
  const [isFounder, setIsFounder] = useState(false);
  const [displayOrder, setDisplayOrder] = useState(0);
  const [published, setPublished] = useState(false);

  const [imageUrl, setImageUrl] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);

  /* ---- Panel state (mobile) ---- */
  const [panelOpen, setPanelOpen] = useState(false);

  /* ---- Status ---- */
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [busy, setBusy] = useState(false);

  /* ---- Load ---- */
  useEffect(() => {
    let cancelled = false;

    async function load() {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        router.replace("/admin/login");
        return;
      }

      const { data, error: fetchErr } = await supabase
        .from("staff")
        .select(
          "id, name, role, credentials, image, tags, is_founder, display_order, published",
        )
        .eq("id", id)
        .maybeSingle();

      if (cancelled) return;

      if (fetchErr || !data) {
        setNotFound(true);
        setLoading(false);
        return;
      }

      const row = data as StaffRow;
      setName(row.name);
      setRole(row.role);
      setCredentials(row.credentials ?? "");
      setTags(row.tags ?? []);
      setIsFounder(row.is_founder);
      setDisplayOrder(row.display_order);
      setPublished(row.published);
      setImageUrl(row.image ?? "");
      setLoading(false);
    }

    load();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const canSubmit = !busy && !!name.trim() && !!role.trim();

  /* ---- Image handlers ---- */
  function handleImageSelect(f: File | null) {
    setImageFile(f);
    if (f) setImageUrl(URL.createObjectURL(f));
  }

  function handleImageRemove() {
    setImageUrl("");
    setImageFile(null);
  }

  /* ---- Tag handlers ---- */
  function addTag() {
    const t = tagInput.trim().toLowerCase();
    if (!t) return;
    if (tags.includes(t)) {
      setTagInput("");
      return;
    }
    setTags((prev) => [...prev, t]);
    setTagInput("");
  }

  function removeTag(t: string) {
    setTags((prev) => prev.filter((x) => x !== t));
  }

  /* ---- Submit ---- */
  async function handleSubmit() {
    setError(null);
    setSuccess(false);

    if (!canSubmit) return;
    setBusy(true);

    const result = await staffApi.update(
      id,
      {
        name: name.trim(),
        role: role.trim(),
        credentials: credentials.trim() || null,
        tags,
        is_founder: isFounder,
        display_order: displayOrder,
        published,
      },
      imageFile ?? undefined,
    );

    setBusy(false);

    if (!result.ok) {
      setError(result.error);
      return;
    }

    setSuccess(true);
    setTimeout(() => {
      router.push("/admin/about/staff");
      router.refresh();
    }, 900);
  }

  /* ---------- States ---------- */
  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-slate-200 border-t-blue-600" />
      </div>
    );
  }

  if (notFound) {
    return (
      <div className="mx-auto max-w-3xl space-y-6">
        <Link
          href="/admin/about/staff"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 transition hover:text-slate-800"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to staff
        </Link>
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          Staff member not found.
        </div>
      </div>
    );
  }

  /* ---------- Form ---------- */
  return (
    <div className="-m-6 flex h-[calc(100vh-4rem)] flex-col lg:-m-8">
      {/* Top bar */}
      <div className="flex shrink-0 items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 py-3 lg:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <Link
            href="/admin/about/staff"
            className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
            aria-label="Back to staff"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-slate-900">
              Edit staff
            </p>
            <p className="truncate text-xs text-slate-500">
              {role || "Role not set"}
              {isFounder && " · Founder"} · {published ? "Published" : "Draft"}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setPanelOpen(true)}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50 lg:hidden"
          >
            <Settings className="h-4 w-4" />
            <span className="hidden sm:inline">Details</span>
          </button>

          <button
            type="button"
            onClick={handleSubmit}
            disabled={!canSubmit || success}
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
      </div>

      {/* Banners */}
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

      {/* Body */}
      <div className="flex flex-1 overflow-hidden">
        {/* Editor column */}
        <div className="flex-1 overflow-y-auto bg-white">
          <div className="mx-auto max-w-7xl px-6 py-5 lg:px-10 lg:py-8">
            {/* Name */}
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Full name"
              className="w-full border-0 bg-transparent p-0 text-2xl font-bold tracking-tight text-slate-900 outline-none placeholder:text-slate-300 lg:text-4xl"
            />

            {/* Role */}
            <input
              value={role}
              onChange={(e) => setRole(e.target.value)}
              placeholder="Role — e.g. Executive Director"
              className="mt-4 w-full resize-none border-0 bg-transparent p-0 text-base text-slate-600 outline-none placeholder:text-slate-400 lg:text-lg"
            />

            {/* Credentials */}
            <input
              value={credentials}
              onChange={(e) => setCredentials(e.target.value)}
              placeholder="Credentials — e.g. PhD, Public Health"
              className="mt-3 w-full border-0 bg-transparent p-0 text-sm text-slate-500 outline-none placeholder:text-slate-300"
            />

            {/* Tags */}
            <div className="mt-8">
              <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                Tags
              </p>
              <div className="flex flex-wrap items-center gap-1.5">
                {tags.map((t) => (
                  <span
                    key={t}
                    className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700"
                  >
                    {t}
                    <button
                      type="button"
                      onClick={() => removeTag(t)}
                      className="rounded-full p-0.5 text-slate-400 transition hover:bg-slate-200 hover:text-slate-700"
                      aria-label={`Remove ${t}`}
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}
                <div className="flex items-center gap-1 rounded-full border border-dashed border-slate-300 pl-2 pr-1">
                  <input
                    value={tagInput}
                    onChange={(e) => setTagInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        addTag();
                      }
                    }}
                    placeholder="Add tag"
                    className="w-24 border-0 bg-transparent py-1 text-xs outline-none placeholder:text-slate-400"
                  />
                  <button
                    type="button"
                    onClick={addTag}
                    className="rounded-full p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                    aria-label="Add tag"
                  >
                    <Plus className="h-3 w-3" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Metadata panel — desktop */}
        <aside className="hidden w-80 shrink-0 overflow-y-auto border-l border-slate-200 bg-slate-50 lg:block">
          <MetadataPanel
            imageUrl={imageUrl}
            onImageSelect={handleImageSelect}
            onImageRemove={handleImageRemove}
            isFounder={isFounder}
            setIsFounder={setIsFounder}
            displayOrder={displayOrder}
            setDisplayOrder={setDisplayOrder}
            published={published}
            setPublished={setPublished}
          />
        </aside>

        {/* Metadata panel — mobile slide-over */}
        {panelOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <div
              className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
              onClick={() => setPanelOpen(false)}
            />
            <div className="absolute right-0 top-0 flex h-full w-80 max-w-[85vw] flex-col bg-slate-50 shadow-2xl">
              <button
                type="button"
                onClick={() => setPanelOpen(false)}
                aria-label="Close details"
                className="absolute right-3 top-3 z-10 rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
              <div className="flex-1 overflow-y-auto">
                <MetadataPanel
                  imageUrl={imageUrl}
                  onImageSelect={handleImageSelect}
                  onImageRemove={handleImageRemove}
                  isFounder={isFounder}
                  setIsFounder={setIsFounder}
                  displayOrder={displayOrder}
                  setDisplayOrder={setDisplayOrder}
                  published={published}
                  setPublished={setPublished}
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/* ============================================================
   MetadataPanel — identical to new/page.tsx
   ============================================================ */
function MetadataPanel({
  imageUrl,
  onImageSelect,
  onImageRemove,
  isFounder,
  setIsFounder,
  displayOrder,
  setDisplayOrder,
  published,
  setPublished,
}: {
  imageUrl: string;
  onImageSelect: (f: File | null) => void;
  onImageRemove: () => void;
  isFounder: boolean;
  setIsFounder: (b: boolean) => void;
  displayOrder: number;
  setDisplayOrder: (n: number) => void;
  published: boolean;
  setPublished: (b: boolean) => void;
}) {
  return (
    <div className="space-y-6 p-5">
      <Field label="Photo">
        {imageUrl ? (
          <div className="relative overflow-hidden rounded-xl border border-slate-200">
            <img
              src={imageUrl}
              alt="headshot"
              className="aspect-square w-full object-cover"
            />
            <div className="absolute right-2 top-2 flex gap-1">
              <label className="cursor-pointer rounded-lg bg-white/90 p-1.5 text-slate-600 shadow-sm transition hover:bg-white hover:text-slate-900">
                <Plus className="h-3.5 w-3.5" />
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => onImageSelect(e.target.files?.[0] ?? null)}
                  className="hidden"
                />
              </label>
              <button
                type="button"
                onClick={onImageRemove}
                className="rounded-lg bg-white/90 p-1.5 text-red-600 shadow-sm transition hover:bg-white"
                aria-label="Remove photo"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ) : (
          <label className="flex aspect-square w-full cursor-pointer flex-col items-center justify-center gap-1.5 rounded-xl border border-dashed border-slate-300 bg-white text-xs text-slate-500 transition hover:border-blue-400 hover:bg-blue-50/40">
            <ImagePlus className="h-5 w-5 text-slate-400" />
            <span>Upload photo</span>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => onImageSelect(e.target.files?.[0] ?? null)}
              className="hidden"
            />
          </label>
        )}
      </Field>

      <label className="flex cursor-pointer items-start gap-2.5 rounded-lg border border-slate-200 bg-white p-3 transition hover:border-slate-300">
        <input
          type="checkbox"
          checked={isFounder}
          onChange={(e) => setIsFounder(e.target.checked)}
          className="mt-0.5 h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
        />
        <div>
          <p className="flex items-center gap-1.5 text-sm font-medium text-slate-800">
            <Crown className="h-3.5 w-3.5 text-amber-500" />
            Founder
          </p>
          <p className="mt-0.5 text-[11px] text-slate-500">
            Highlighted on the public team page
          </p>
        </div>
      </label>

      <Field label="Display order" hint="Lower numbers appear first">
        <input
          type="number"
          value={displayOrder}
          onChange={(e) => setDisplayOrder(Number(e.target.value) || 0)}
          className={inputCls}
        />
      </Field>

      <div className="space-y-3 border-t border-slate-200 pt-5">
        <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-700">
          <input
            type="checkbox"
            checked={published}
            onChange={(e) => setPublished(e.target.checked)}
            className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
          />
          Published
        </label>
        <p className="-mt-2 text-[11px] text-slate-400">
          {published
            ? "Visible on the public site"
            : "Saved as draft — not visible publicly"}
        </p>
      </div>
    </div>
  );
}

/* ============================================================
   Primitives
   ============================================================ */
const inputCls =
  "w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20";

function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wide text-slate-500">
        {label}
      </label>
      {children}
      {hint && <p className="mt-1 text-[11px] text-slate-400">{hint}</p>}
    </div>
  );
}
