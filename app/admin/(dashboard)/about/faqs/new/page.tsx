"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Loader2,
  AlertCircle,
  CheckCircle2,
  Plus,
  X,
  ExternalLink,
} from "lucide-react";
import { faqsApi, type FaqLink } from "@/lib/admin/faqs";
import { PagePicker } from "@/components/admin/page-picker";

const SUGGESTED_CATEGORIES = [
  "About APEE",
  "Programs & Projects",
  "Volunteering & Internship",
  "Partnerships",
  "Support & Donations",
];

export default function NewFaqPage() {
  const router = useRouter();

  const [category, setCategory] = useState("");
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [links, setLinks] = useState<FaqLink[]>([]);
  const [linkLabel, setLinkLabel] = useState("");
  const [linkHref, setLinkHref] = useState("");
  const [published, setPublished] = useState(true);

  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [busy, setBusy] = useState(false);

  const canSubmit =
    !busy && !!category.trim() && !!question.trim() && !!answer.trim();

  const canAddLink =
    !!linkLabel.trim() && !!linkHref.trim() && !busy;

  const missing = useMemo(() => {
    const list: string[] = [];
    if (!category.trim()) list.push("category");
    if (!question.trim()) list.push("question");
    if (!answer.trim()) list.push("answer");
    return list;
  }, [category, question, answer]);

  function addLink() {
    const l = linkLabel.trim();
    const h = linkHref.trim();
    if (!l || !h) return;
    setLinks((prev) => [...prev, { label: l, href: h }]);
    setLinkLabel("");
    setLinkHref("");
  }

  function removeLink(idx: number) {
    setLinks((prev) => prev.filter((_, i) => i !== idx));
  }

  async function handleSubmit() {
    setError(null);
    setSuccess(false);
    if (!canSubmit) return;
    setBusy(true);

    const result = await faqsApi.create({
      category: category.trim(),
      question: question.trim(),
      answer: answer.trim(),
      links,
      published,
    });

    setBusy(false);

    if (!result.ok) {
      setError(result.error);
      return;
    }

    setSuccess(true);
    setTimeout(() => {
      router.push("/admin/about/faqs");
      router.refresh();
    }, 800);
  }

  return (
    <div className="-m-6 flex min-h-[calc(100svh-4rem)] flex-col lg:-m-8">
      {/* ---- Top bar ---- */}
      <div className="sticky top-0 z-20 flex shrink-0 items-center justify-between gap-3 border-b border-slate-200 bg-white/95 px-4 py-3 backdrop-blur lg:px-6">
        <div className="flex min-w-0 items-center gap-2 sm:gap-3">
          <Link
            href="/admin/about/faqs"
            className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
            aria-label="Back to FAQs"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-slate-900">
              New FAQ
            </p>
            <p className="truncate text-xs text-slate-500">
              {category.trim() || "Category not set"}
              {" · "}
              <span
                className={published ? "text-emerald-600" : "text-slate-500"}
              >
                {published ? "Live" : "Draft"}
              </span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setPublished((p) => !p)}
            className={`hidden items-center gap-1.5 rounded-lg border px-2.5 py-2 text-xs font-medium transition sm:inline-flex ${
              published
                ? "border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
            }`}
            aria-label={published ? "Mark as draft" : "Mark as published"}
          >
            {published ? "Live" : "Draft"}
          </button>

          <button
            type="button"
            onClick={handleSubmit}
            disabled={!canSubmit}
            title={
              missing.length > 0
                ? `Missing: ${missing.join(", ")}`
                : published
                  ? "Create and publish"
                  : "Save as draft"
            }
            className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-3.5 py-2 text-sm font-semibold text-white transition hover:bg-blue-800 active:bg-blue-900 disabled:cursor-not-allowed disabled:opacity-60 sm:px-4"
          >
            {busy ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <CheckCircle2 className="h-4 w-4" />
            )}
            <span className="hidden sm:inline">
              {busy ? "Saving…" : published ? "Create" : "Save draft"}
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
              <span>FAQ created. Redirecting…</span>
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
              value={category}
              onChange={(e) => setCategory(e.target.value)}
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
                const active = category === c;
                return (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setCategory(c)}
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
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="What do you want to answer?"
              rows={2}
              maxLength={300}
              className="w-full resize-none border-0 bg-transparent p-0 text-base font-medium leading-snug text-slate-800 outline-none placeholder:text-slate-300 sm:text-lg"
            />
            <p className="mt-1 text-[11px] text-slate-400">
              {question.length}/300
            </p>
          </section>

          {/* Answer */}
          <section className="mt-6">
            <SectionLabel>Answer *</SectionLabel>
            <textarea
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              placeholder="Write a clear, helpful answer…"
              rows={8}
              maxLength={2000}
              className={`${inputCls} min-h-[180px] resize-y`}
            />
            <p className="mt-1 text-[11px] text-slate-400">
              {answer.length}/2000
            </p>
          </section>

          {/* Links */}
          <section className="mt-8">
            <SectionLabel>
              Related links{" "}
              <span className="font-normal text-slate-400">(optional)</span>
            </SectionLabel>

            {/* Existing links */}
            {links.length > 0 && (
              <ul className="mt-2 space-y-1.5">
                {links.map((l, i) => (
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

            {/* Add link form */}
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
                    ? "Visible on the public FAQs page once saved"
                    : "Saved as draft — not visible publicly"}
                </p>
              </div>
            </label>
          </section>

          {/* Mobile action bar */}
          <div className="mt-8 flex items-center justify-between gap-2 border-t border-slate-200 pt-5 sm:hidden">
            <Link
              href="/admin/about/faqs"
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
              {busy ? "Saving…" : published ? "Create" : "Save draft"}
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
