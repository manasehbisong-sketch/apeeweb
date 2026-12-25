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
  Image as ImageIcon,
  ChevronDown,
  Plus,
  Trash2,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { programApi } from "@/lib/admin/programs";
import { SimpleEditor } from "@/components/tiptap-templates/simple/simple-editor";

const STATUSES = ["Active", "Completed", "Planned", "Paused"];
const CATEGORIES = [
  "Health",
  "Education",
  "Environment",
  "Community",
  "Agriculture",
  "Youth",
];

type ProgramRow = {
  id: string;
  slug: string;
  title: string;
  summary: string;
  image: string | null;
  location: string | null;
  status: string;
  category: string | null;
  badge: string | null;
  highlight: string | null;
  body: string | null;
  published: boolean;
  recruiting: boolean;
  display_order: number;
};

export default function EditProgramPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  /* ---- Fields ---- */
  const [title, setTitle] = useState("");
  const [summary, setSummary] = useState("");
  const [location, setLocation] = useState("");
  const [status, setStatus] = useState("Active");
  const [category, setCategory] = useState("");
  const [badge, setBadge] = useState("");
  const [highlight, setHighlight] = useState("");
  const [body, setBody] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [published, setPublished] = useState(false);
  const [recruiting, setRecruiting] = useState(true);
  const [displayOrder, setDisplayOrder] = useState(0);

  /* ---- Summary collapsed by default ---- */
  const [summaryOpen, setSummaryOpen] = useState(false);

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
        .from("programs")
        .select(
          "id, slug, title, summary, image, location, status, category, badge, highlight, body, published, recruiting, display_order",
        )
        .eq("id", id)
        .maybeSingle();

      if (cancelled) return;

      if (fetchErr || !data) {
        setNotFound(true);
        setLoading(false);
        return;
      }

      const row = data as ProgramRow;
      setTitle(row.title);
      setSummary(row.summary);
      setLocation(row.location ?? "");
      setStatus(row.status);
      setCategory(row.category ?? "");
      setBadge(row.badge ?? "");
      setHighlight(row.highlight ?? "");
      setBody(row.body ?? "");
      setImageUrl(row.image ?? "");
      setPublished(row.published);
      setRecruiting(row.recruiting);
      setDisplayOrder(row.display_order);
      setLoading(false);
    }

    load();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const canSubmit = !busy && !!title.trim() && !!summary.trim();

  /* ---- Submit ---- */
  async function handleSubmit() {
    setError(null);
    setSuccess(false);

    if (!canSubmit) return;
    setBusy(true);

    const result = await programApi.update(
      id,
      {
        title,
        summary,
        location: location || null,
        status,
        category: category || null,
        badge: badge || null,
        highlight: highlight || null,
        body: body || null,
        published,
        recruiting,
        display_order: displayOrder,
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
      router.push("/admin/programs");
      router.refresh();
    }, 900);
  }

  /* ---- Image handlers ---- */
  function handleImageSelect(f: File | null) {
    setImageFile(f);
    if (f) setImageUrl(URL.createObjectURL(f));
  }

  function handleImageRemove() {
    setImageUrl("");
    setImageFile(null);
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
          href="/admin/programs"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 transition hover:text-slate-800"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to programs
        </Link>
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          Program not found.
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
            href="/admin/programs"
            className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
            aria-label="Back to programs"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-slate-900">
              Edit program
            </p>
            <p className="truncate text-xs text-slate-500">
              {category || "Uncategorized"} · {published ? status : "Draft"}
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
            {/* Title */}
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Untitled program"
              className="w-full border-0 bg-transparent p-0 text-2xl font-bold tracking-tight text-slate-900 outline-none placeholder:text-slate-300 lg:text-4xl"
            />

            {/* Collapsible summary */}
            <div className="mt-4">
              <button
                type="button"
                onClick={() => setSummaryOpen((v) => !v)}
                className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
              >
                <ChevronDown
                  className={`h-3.5 w-3.5 transition-transform ${
                    summaryOpen ? "rotate-180" : ""
                  }`}
                />
                {summary.trim() ? "Edit summary" : "Add a summary"}
              </button>

              {summaryOpen && (
                <textarea
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                  placeholder="A short summary — one or two sentences."
                  rows={2}
                  autoFocus
                  className="mt-2 w-full resize-none border-0 bg-transparent p-0 text-base text-slate-700 outline-none placeholder:text-slate-400"
                />
              )}

              {/* Collapsed preview */}
              {!summaryOpen && summary.trim() && (
                <p className="mt-2 text-sm text-slate-500 line-clamp-1">
                  {summary}
                </p>
              )}
            </div>

            {/* Body */}
            <div className="mt-8">
              <SimpleEditor
                content={body}
                onChange={setBody}
                placeholder="Describe the program — goals, activities, impact…"
              />
            </div>
          </div>
        </div>

        {/* Metadata panel — desktop */}
        <aside className="hidden w-80 shrink-0 overflow-y-auto border-l border-slate-200 bg-slate-50 lg:block">
          <MetadataPanel
            imageUrl={imageUrl}
            imageFile={imageFile}
            onImageSelect={handleImageSelect}
            onImageRemove={handleImageRemove}
            location={location}
            setLocation={setLocation}
            status={status}
            setStatus={setStatus}
            category={category}
            setCategory={setCategory}
            badge={badge}
            setBadge={setBadge}
            highlight={highlight}
            setHighlight={setHighlight}
            published={published}
            setPublished={setPublished}
            recruiting={recruiting}
            setRecruiting={setRecruiting}
            displayOrder={displayOrder}
            setDisplayOrder={setDisplayOrder}
            bodyCharacterCount={countTextFromJson(body)}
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
                  imageFile={imageFile}
                  onImageSelect={handleImageSelect}
                  onImageRemove={handleImageRemove}
                  location={location}
                  setLocation={setLocation}
                  status={status}
                  setStatus={setStatus}
                  category={category}
                  setCategory={setCategory}
                  badge={badge}
                  setBadge={setBadge}
                  highlight={highlight}
                  setHighlight={setHighlight}
                  published={published}
                  setPublished={setPublished}
                  recruiting={recruiting}
                  setRecruiting={setRecruiting}
                  displayOrder={displayOrder}
                  setDisplayOrder={setDisplayOrder}
                  bodyCharacterCount={countTextFromJson(body)}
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
   MetadataPanel
   ============================================================ */
function MetadataPanel({
  imageUrl,
  imageFile,
  onImageSelect,
  onImageRemove,
  location,
  setLocation,
  status,
  setStatus,
  category,
  setCategory,
  badge,
  setBadge,
  highlight,
  setHighlight,
  published,
  setPublished,
  recruiting,
  setRecruiting,
  displayOrder,
  setDisplayOrder,
  bodyCharacterCount,
}: {
  imageUrl: string;
  imageFile: File | null;
  onImageSelect: (f: File | null) => void;
  onImageRemove: () => void;
  location: string;
  setLocation: (s: string) => void;
  status: string;
  setStatus: (s: string) => void;
  category: string;
  setCategory: (s: string) => void;
  badge: string;
  setBadge: (s: string) => void;
  highlight: string;
  setHighlight: (s: string) => void;
  published: boolean;
  setPublished: (b: boolean) => void;
  recruiting: boolean;
  setRecruiting: (b: boolean) => void;
  displayOrder: number;
  setDisplayOrder: (n: number) => void;
  bodyCharacterCount: number;
}) {
  return (
    <div className="space-y-6 p-5">
      {/* Cover image */}
      <Field label="Cover image">
        {imageUrl ? (
          <div className="relative overflow-hidden rounded-lg border border-slate-200">
            <img
              src={imageUrl}
              alt="cover"
              className="h-40 w-full object-cover"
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
                aria-label="Remove image"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ) : (
          <label className="flex h-32 w-full cursor-pointer flex-col items-center justify-center gap-1.5 rounded-lg border border-dashed border-slate-300 bg-white text-xs text-slate-500 transition hover:border-blue-400 hover:bg-blue-50/40">
            <ImageIcon className="h-5 w-5 text-slate-400" />
            <span>Upload cover</span>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => onImageSelect(e.target.files?.[0] ?? null)}
              className="hidden"
            />
          </label>
        )}
        {imageFile && !imageUrl.startsWith("http") && (
          <p className="mt-1.5 truncate text-[11px] text-slate-400">
            {imageFile.name} — will upload on save
          </p>
        )}
      </Field>

      <Field label="Status">
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className={inputCls}
        >
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </Field>

      <Field label="Category">
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className={inputCls}
        >
          <option value="">— None —</option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </Field>

      <Field label="Location">
        <input
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          placeholder="e.g. Mokolo, Cameroon"
          className={inputCls}
        />
      </Field>

      <Field label="Badge" hint="Short label like 'New' or 'Featured'">
        <input
          value={badge}
          onChange={(e) => setBadge(e.target.value)}
          placeholder="New"
          className={inputCls}
        />
      </Field>

      <Field label="Highlight" hint="A key stat or takeaway">
        <input
          value={highlight}
          onChange={(e) => setHighlight(e.target.value)}
          placeholder="12 villages reached in 2025"
          className={inputCls}
        />
      </Field>

      <Field label="Display order" hint="Lower numbers appear first">
        <input
          type="number"
          value={displayOrder}
          onChange={(e) => setDisplayOrder(Number(e.target.value) || 0)}
          className={inputCls}
        />
      </Field>

      {/* Body character count */}
      <div className="rounded-lg border border-slate-200 bg-white px-3 py-2">
        <p className="text-[11px] font-medium uppercase tracking-wide text-slate-400">
          Body
        </p>
        <p className="mt-0.5 text-sm font-semibold text-slate-700">
          {bodyCharacterCount.toLocaleString()} characters
        </p>
      </div>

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

        <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-700">
          <input
            type="checkbox"
            checked={recruiting}
            onChange={(e) => setRecruiting(e.target.checked)}
            className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
          />
          Actively recruiting
        </label>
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

/* ============================================================
   JSON helpers
   ============================================================ */

function countTextFromJson(content: string): number {
  if (!content) return 0;
  try {
    const doc = JSON.parse(content);
    return extractPlainText(doc).length;
  } catch {
    return 0;
  }
}

function extractPlainText(node: any): string {
  if (!node) return "";
  if (node.type === "text") return node.text ?? "";
  if (Array.isArray(node.content)) {
    return node.content.map(extractPlainText).join(" ");
  }
  return "";
}
