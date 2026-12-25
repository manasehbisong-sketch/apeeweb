"use client";

import { useEffect, useState, use } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Loader2,
  FileText,
  Type,
  AlertCircle,
  CheckCircle2,
  Settings,
  X,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { resourceApi, type ResourceKind } from "@/lib/admin/resources";
import { SimpleEditor } from "@/components/tiptap-templates/simple/simple-editor";

const KINDS: ResourceKind[] = [
  "publication",
  "blog",
  "policy_brief",
  "strategic_plan",
  "annual_report",
  "constitution",
];

type ResourceRow = {
  id: string;
  slug: string;
  kind: ResourceKind;
  title: string;
  description: string;
  content_type: "pdf" | "tiptap";
  content: string | null;
  href: string;
  author: string | null;
};

export default function EditResourcePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  /* ---- Fields ---- */
  const [kind, setKind] = useState<ResourceKind>("publication");
  const [contentType, setContentType] = useState<"pdf" | "tiptap">("tiptap");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [author, setAuthor] = useState("");
  const [content, setContent] = useState("");
  const [href, setHref] = useState("");
  const [pdfFile, setPdfFile] = useState<File | null>(null);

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
        .from("resources")
        .select(
          "id, slug, kind, title, description, content_type, content, href, author",
        )
        .eq("id", id)
        .maybeSingle();

      if (cancelled) return;

      if (fetchErr || !data) {
        setNotFound(true);
        setLoading(false);
        return;
      }

      const row = data as ResourceRow;
      setKind(row.kind);
      setContentType(row.content_type);
      setTitle(row.title);
      setDescription(row.description);
      setAuthor(row.author ?? "");
      setContent(row.content ?? "");
      setHref(row.href ?? "");
      setLoading(false);
    }

    load();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  /* ---- Guards ---- */
  const canSubmit =
    !busy &&
    !!title.trim() &&
    !!description.trim() &&
    (contentType === "pdf"
      ? !!pdfFile || !!href
      : countTextFromJson(content) > 0);

  /* ---- Submit ---- */
  async function handleSubmit() {
    setError(null);
    setSuccess(false);

    if (!canSubmit) return;
    setBusy(true);

    const result = await resourceApi.update(
      id,
      {
        kind,
        title,
        description,
        content_type: contentType,
        content: contentType === "tiptap" ? content : null,
        href,
        author: author || null,
      },
      contentType === "pdf" && pdfFile ? pdfFile : undefined,
    );

    setBusy(false);

    if (!result.ok) {
      setError(result.error);
      return;
    }

    setSuccess(true);
    setTimeout(() => {
      router.push("/admin/resources");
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
          href="/admin/resources"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 transition hover:text-slate-800"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to resources
        </Link>
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          Resource not found.
        </div>
      </div>
    );
  }

  /* ============================================================
     Main — editor + metadata panel
     ============================================================ */
  return (
    <div className="-m-6 flex h-[calc(100vh-4rem)] flex-col lg:-m-8">
      {/* Top bar */}
      <div className="flex shrink-0 items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 py-3 lg:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <Link
            href="/admin/resources"
            className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
            aria-label="Back to resources"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-slate-900">
              Edit resource
            </p>
            <p className="truncate text-xs text-slate-500">
              {kind.replace(/_/g, " ")} ·{" "}
              {contentType === "pdf" ? "PDF" : "Rich content"}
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

      {/* Body — editor + metadata panel */}
      <div className="flex flex-1 overflow-hidden">
        {/* Editor column */}
        <div className="flex-1 overflow-y-auto bg-white">
          <div className="mx-auto max-w-7xl px-6 py-5 lg:px-10 lg:py-8">
            {/* Big title input — Notion style */}
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Untitled"
              className="w-full border-0 bg-transparent p-0 text-2xl font-bold tracking-tight text-slate-900 outline-none placeholder:text-slate-300 lg:text-4xl"
            />

            {/* Content */}
            {contentType === "tiptap" ? (
              <div className="mt-8">
                <SimpleEditor
                  content={content}
                  onChange={setContent}
                  placeholder="Start writing…"
                />
              </div>
            ) : (
              <div className="mt-10 space-y-6">
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    <span className="inline-flex items-center gap-1.5">
                      <FileText className="h-3.5 w-3.5" />
                      Replace PDF
                    </span>
                  </label>
                  <input
                    type="file"
                    accept="application/pdf"
                    onChange={(e) => setPdfFile(e.target.files?.[0] ?? null)}
                    className="block w-full cursor-pointer rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-10 text-sm text-slate-700 transition hover:border-blue-400 hover:bg-blue-50/40 file:mr-3 file:rounded-lg file:border-0 file:bg-blue-700 file:px-4 file:py-2.5 file:text-xs file:font-semibold file:text-white hover:file:bg-blue-800"
                  />
                  {pdfFile && (
                    <p className="mt-2 text-xs text-slate-500">
                      Selected:{" "}
                      <span className="font-medium">{pdfFile.name}</span> (
                      {(pdfFile.size / 1024 / 1024).toFixed(1)} MB)
                    </p>
                  )}
                  {href && !pdfFile && (
                    <p className="mt-2 text-xs text-slate-500">
                      Current:{" "}
                      <a
                        href={href}
                        target="_blank"
                        rel="noreferrer"
                        className="text-blue-700 hover:underline"
                      >
                        {href}
                      </a>
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-4">
                  <div className="h-px flex-1 bg-slate-200" />
                  <span className="text-xs font-medium uppercase tracking-wide text-slate-400">
                    or
                  </span>
                  <div className="h-px flex-1 bg-slate-200" />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    External URL
                  </label>
                  <input
                    type="url"
                    value={href}
                    onChange={(e) => setHref(e.target.value)}
                    placeholder="https://example.org/report.pdf"
                    className={inputCls}
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Metadata panel — desktop */}
        <aside className="hidden w-80 shrink-0 overflow-y-auto border-l border-slate-200 bg-slate-50 lg:block">
          <MetadataPanel
            kind={kind}
            setKind={setKind}
            contentType={contentType}
            setContentType={setContentType}
            description={description}
            setDescription={setDescription}
            author={author}
            setAuthor={setAuthor}
            characterCount={
              contentType === "tiptap" ? countTextFromJson(content) : 0
            }
            authorHint="Leave blank to keep the current author"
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
                  kind={kind}
                  setKind={setKind}
                  contentType={contentType}
                  setContentType={setContentType}
                  description={description}
                  setDescription={setDescription}
                  author={author}
                  setAuthor={setAuthor}
                  characterCount={
                    contentType === "tiptap" ? countTextFromJson(content) : 0
                  }
                  authorHint="Leave blank to keep the current author"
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
  kind,
  setKind,
  contentType,
  setContentType,
  description,
  setDescription,
  author,
  setAuthor,
  characterCount,
  authorHint,
}: {
  kind: ResourceKind;
  setKind: (k: ResourceKind) => void;
  contentType: "pdf" | "tiptap";
  setContentType: (t: "pdf" | "tiptap") => void;
  description: string;
  setDescription: (s: string) => void;
  author: string;
  setAuthor: (s: string) => void;
  characterCount: number;
  authorHint?: string;
}) {
  return (
    <div className="space-y-6 p-5">
      <Field label="Kind">
        <select
          value={kind}
          onChange={(e) => setKind(e.target.value as ResourceKind)}
          className={inputCls}
        >
          {KINDS.map((k) => (
            <option key={k} value={k}>
              {k.replace(/_/g, " ")}
            </option>
          ))}
        </select>
      </Field>

      <Field label="Content type">
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setContentType("tiptap")}
            className={`flex flex-col items-center gap-1.5 rounded-lg border p-3 text-xs font-medium transition ${
              contentType === "tiptap"
                ? "border-blue-500 bg-blue-50 text-blue-800"
                : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
            }`}
          >
            <Type className="h-4 w-4" />
            Rich text
          </button>
          <button
            type="button"
            onClick={() => setContentType("pdf")}
            className={`flex flex-col items-center gap-1.5 rounded-lg border p-3 text-xs font-medium transition ${
              contentType === "pdf"
                ? "border-blue-500 bg-blue-50 text-blue-800"
                : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
            }`}
          >
            <FileText className="h-4 w-4" />
            PDF
          </button>
        </div>
      </Field>

      <Field label="Short description">
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={4}
          placeholder="A one or two sentence summary shown on cards and previews."
          className={inputCls}
        />
      </Field>

      <Field
        label="Author"
        hint={authorHint ?? "Defaults to your name if left blank"}
      >
        <input
          value={author}
          onChange={(e) => setAuthor(e.target.value)}
          placeholder="Your name"
          className={inputCls}
        />
      </Field>

      {contentType === "tiptap" && (
        <div className="rounded-lg border border-slate-200 bg-white px-3 py-2">
          <p className="text-[11px] font-medium uppercase tracking-wide text-slate-400">
            Content
          </p>
          <p className="mt-0.5 text-sm font-semibold text-slate-700">
            {characterCount.toLocaleString()} characters
          </p>
        </div>
      )}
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
