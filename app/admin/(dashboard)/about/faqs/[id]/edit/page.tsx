"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Loader2,
  AlertCircle,
  CheckCircle2,
  Plus,
  X,
  ExternalLink,
  RotateCcw,
  Eye,
  EyeOff,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { faqsApi, type FaqLink } from "@/lib/admin/faqs";
import { PagePicker } from "@/components/admin/page-picker";

const SUGGESTED_CATEGORIES = [
  "About APEE",
  "Programs & Projects",
  "Volunteering & Internship",
  "Partnerships",
  "Support & Donations",
];

type FaqRow = {
  id: string;
  category: string;
  question: string;
  answer: string;
  links: FaqLink[] | null;
  published: boolean;
};

type FormState = {
  category: string;
  question: string;
  answer: string;
  links: FaqLink[];
  published: boolean;
};

const toForm = (r: FaqRow): FormState => ({
  category: r.category ?? "",
  question: r.question ?? "",
  answer: r.answer ?? "",
  links: Array.isArray(r.links) ? r.links : [],
  published: Boolean(r.published),
});

export default function EditFaqPage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const id = params?.id;

  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [busy, setBusy] = useState(false);
  const [toggling, setToggling] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const [form, setForm] = useState<FormState | null>(null);
  const [initial, setInitial] = useState<FormState | null>(null);

  const [linkLabel, setLinkLabel] = useState("");
  const [linkHref, setLinkHref] = useState("");

  const successTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  /* ---- Load ---- */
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
        .from("faqs")
        .select("*")
        .eq("id", id)
        .maybeSingle();

      if (error || !data) {
        setNotFound(true);
        setLoading(false);
        return;
      }

      const f = toForm(data as FaqRow);
      setForm(f);
      setInitial(f);
      setLoading(false);
    })();
  }, [id, router]);

  /* ---- Cleanup timer ---- */
  useEffect(() => {
    return () => {
      if (successTimerRef.current) clearTimeout(successTimerRef.current);
    };
  }, []);

  /* ---- Dirty ---- */
  const dirty = useMemo(() => {
    if (!form || !initial) return false;
    return JSON.stringify(form) !== JSON.stringify(initial);
  }, [form, initial]);

  /* ---- Unsaved-changes guard ---- */
  useEffect(() => {
    if (!dirty) return;
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [dirty]);

  const handleCancel = () => {
    if (dirty && !confirm("Discard unsaved changes?")) return;
    router.push("/admin/about/faqs");
  };

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) =>
    setForm((f) => (f ? { ...f, [key]: value } : f));

  /* ---- Validation ---- */
  const missing = useMemo(() => {
    if (!form) return [];
    const list: string[] = [];
    if (!form.category.trim()) list.push("category");
    if (!form.question.trim()) list.push("question");
    if (!form.answer.trim()) list.push("answer");
    return list;
  }, [form]);

  const canSave = !!form && missing.length === 0 && dirty && !busy;
  const canAddLink =
    !!linkLabel.trim() && !!linkHref.trim() && !busy && !!form;

  /* ---- Link add/remove ---- */
  function addLink() {
    if (!form) return;
    const l = linkLabel.trim();
    const h = linkHref.trim();
    if (!l || !h) return;
    set("links", [...form.links, { label: l, href: h }]);
    setLinkLabel("");
    setLinkHref("");
  }

  function removeLink(idx: number) {
    if (!form) return;
    set(
      "links",
      form.links.filter((_, i) => i !== idx),
    );
  }

  /* ---- Save ---- */
  async function handleSave() {
    if (!form || !id || !canSave) return;
    setBusy(true);
    setError(null);
    setSuccess(false);

    const result = await faqsApi.update(id, {
      category: form.category.trim(),
      question: form.question.trim(),
      answer: form.answer.trim(),
      links: form.links,
      published: form.published,
    });

    setBusy(false);

    if (!result.ok) {
      setError(result.error);
      return;
    }

    setInitial(form);
    setSuccess(true);
    if (successTimerRef.current) clearTimeout(successTimerRef.current);
    successTimerRef.current = setTimeout(() => setSuccess(false), 2400);
  }

  /* ---- Quick publish toggle (independent of save) ---- */
  async function handleTogglePublish() {
    if (!form || !id) return;
    setToggling(true);
    setError(null);
    const next = !form.published;
    setForm((f) => (f ? { ...f, published: next } : f));

    const result = await faqsApi.update(id, { published: next });
    setToggling(false);

    if (!result.ok) {
      setForm((f) => (f ? { ...f, published: !next } : f));
      setError(result.error);
      return;
    }

    setInitial((s) => (s ? { ...s, published: next } : s));
  }

  /* ---- Revert ---- */
  function handleReset() {
    if (!initial) return;
    if (!confirm("Revert all changes to the last saved version?")) return;
    setForm(initial);
    setError(null);
  }

  /* ---- Loading / not-found ---- */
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
          FAQ not found
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          It may have been deleted, or you may not have access to it.
        </p>
        <Link
          href="/admin/about/faqs"
          className="mt-6 inline-flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-800"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to FAQs
        </Link>
      </div>
    );
  }

  return (
    <div className="-m-6 flex min-h-[calc(100svh-4rem)] flex-col lg:-m-8">
      {/* ---- Top bar ---- */}
      <div className="sticky top-0 z-20 flex shrink-0 items-center justify-between gap-3 border-b border-slate-200 bg-white/95 px-4 py-3 backdrop-blur lg:px-6">
        <div className="flex min-w-0 items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={handleCancel}
            className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
            aria-label="Back to FAQs"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-slate-900">
              Edit FAQ
            </p>
            <p className="truncate text-xs text-slate-500">
              {form.category.trim() || "Category not set"}
              {" · "}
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
            className={`hidden items-center gap-1.5 rounded-lg border px-2.5 py-2 text-xs font-medium transition disabled:opacity-60 sm:inline-flex ${
              form.published
                ? "border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
            }`}
            aria-label={
              form.published ? "Unpublish FAQ" : "Publish FAQ"
            }
          >
            {toggling ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : form.published ? (
              <Eye className="h-3.5 w-3.5" />
            ) : (
              <EyeOff className="h-3.5 w-3.5" />
            )}
            {form.published ? "Live" : "Draft"}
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
            className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-3.5 py-2 text-sm font-semibold text-white transition hover:bg-blue-800 active:bg-blue-900 disabled:cursor-not-allowed disabled:opacity-60 sm:px-4"
          >
            {busy ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <CheckCircle2 className="h-4 w-4" />
            )}
            <span className="hidden sm:inline">
              {busy ? "Saving…" : "Save"}
            </span>
            <span className="sm:hidden">{busy ? "…" : "Save"}</span>
          </button>
        </div>
      </div>

      {/* ---- Banners ---- */}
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

      {/* ---- Body ---- */}
      <div className="flex-1 overflow-y-auto bg-white">
        <div className="mx-auto max-w-3xl px-4 py-6 sm:px-6 sm:py-8 lg:px-10 lg:py-12">
          {/* Category */}
          <section>
            <SectionLabel>Category *</SectionLabel>
            <input
              value={form.category}
              onChange={(e) => set("category", e.target.value)}
              placeholder="e.g. About APEE"
              list="faq-categories"
              className="w-full border-0 bg-transparent p-0 text-xl font-semibold tracking-tight text-slate-900 outline-none placeholder:text-slate-300 sm:text-2xl"
            />
            <datalist id="faq-categories">
              {SUGGESTED_CATEGORIES.map((c) => (
                <option key={c} value={c} />
              ))}
            </datalist>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {SUGGESTED_CATEGORIES.map((c) => {
                const active = form.category === c;
                return (
                  <button
                    key={c}
                    type="button"
                    onClick={() => set("category", c)}
                    className={`rounded-full px-2.5 py-1 text-xs transition ${
                      active
                        ? "bg-blue-700 text-white"
                        : "bg-slate-100 text-slate-600 hover:bg-blue-50 hover:text-blue-700"
                    }`}
                  >
                    {c}
                  </button>
                );
              })}
            </div>
          </section>

          {/* Question */}
          <section className="mt-8">
            <SectionLabel>Question *</SectionLabel>
            <textarea
              value={form.question}
              onChange={(e) => set("question", e.target.value)}
              placeholder="What do you want to answer?"
              rows={2}
              maxLength={300}
              className="w-full resize-none border-0 bg-transparent p-0 text-base font-medium leading-snug text-slate-800 outline-none placeholder:text-slate-300 sm:text-lg"
            />
            <p className="mt-1 text-[11px] text-slate-400">
              {form.question.length}/300
            </p>
          </section>

          {/* Answer */}
          <section className="mt-6">
            <SectionLabel>Answer *</SectionLabel>
            <textarea
              value={form.answer}
              onChange={(e) => set("answer", e.target.value)}
              placeholder="Write a clear, helpful answer…"
              rows={8}
              maxLength={2000}
              className={`${inputCls} min-h-[180px] resize-y`}
            />
            <p className="mt-1 text-[11px] text-slate-400">
              {form.answer.length}/2000
            </p>
          </section>

          {/* Links */}
          <section className="mt-8">
            <SectionLabel>
              Related links{" "}
              <span className="font-normal text-slate-400">(optional)</span>
            </SectionLabel>

            {form.links.length > 0 && (
              <ul className="mt-2 space-y-1.5">
                {form.links.map((l, i) => (
                  <li
                    key={`${l.href}-${i}`}
                    className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-medium text-slate-800">
                        {l.label}
                      </p>
                      <p className="truncate text-[11px] text-slate-500">
                        {l.href}
                      </p>
                    </div>
                    <a
                      href={l.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded p-1 text-slate-400 transition hover:bg-slate-200 hover:text-slate-700"
                      aria-label={`Preview ${l.label}`}
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                    <button
                      type="button"
                      onClick={() => removeLink(i)}
                      className="rounded p-1 text-slate-400 transition hover:bg-red-50 hover:text-red-600"
                      aria-label={`Remove ${l.label}`}
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </li>
                ))}
              </ul>
            )}

            <div className="mt-3 space-y-2">
              <input
                value={linkLabel}
                onChange={(e) => setLinkLabel(e.target.value)}
                placeholder="Label (e.g. Read more)"
                maxLength={80}
                aria-label="Link label"
                className={inputCls}
              />
              <PagePicker
                value={linkHref}
                onChange={setLinkHref}
                context="faq"
                hint="Pick a page from the site, or paste a custom URL below."
              />
              <input
                value={linkHref}
                onChange={(e) => setLinkHref(e.target.value)}
                placeholder="/path or https://…"
                maxLength={300}
                aria-label="Custom link URL"
                className={`${inputCls} text-xs`}
              />
              <button
                type="button"
                onClick={addLink}
                disabled={!canAddLink}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-slate-100 px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-200 active:bg-slate-300 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
              >
                <Plus className="h-3.5 w-3.5" />
                Add link
              </button>
            </div>
          </section>

          {/* Publish */}
          <section className="mt-10">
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
                    ? "Visible on the public FAQs page"
                    : "Saved as draft — not visible publicly"}
                </p>
              </div>
            </label>
          </section>

          {/* Actions */}
          <div className="mt-8 flex flex-col gap-2 border-t border-slate-200 pt-5 sm:flex-row sm:items-center sm:justify-between">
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

            <button
              type="button"
              onClick={handleSave}
              disabled={!canSave}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-800 active:bg-blue-900 disabled:cursor-not-allowed disabled:opacity-60"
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
      </div>
    </div>
  );
}

/* ---------- Small helpers ---------- */

const inputCls =
  "w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20";

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
      {children}
    </p>
  );
}
