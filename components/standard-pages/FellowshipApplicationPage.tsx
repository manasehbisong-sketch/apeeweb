"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { usePageHero } from "@/components/standard-pages/PageHero";
import PageCTA from "@/components/standard-pages/PageCTA";
import { createClient } from "@/lib/supabase/client";

/* ================= ICONS ================= */
const ArrowRightIcon = () => (
  <svg
    width="15"
    height="15"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.4"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <line x1="5" y1="12" x2="19" y2="12" />
    <polyline points="12 5 19 12 12 19" />
  </svg>
);

const CheckIcon = () => (
  <svg
    width="12"
    height="12"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="3"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <polyline points="20 6 9 17 4 12" />
  </svg>
);

const CheckCircleIcon = () => (
  <svg
    width="48"
    height="48"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.6"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
    <polyline points="22 4 12 14.01 9 11.01" />
  </svg>
);

const ChevronDownIcon = () => (
  <svg
    width="12"
    height="12"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.4"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <polyline points="6 9 12 15 18 9" />
  </svg>
);

const UploadIcon = () => (
  <svg
    width="18"
    height="18"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
    <polyline points="17 8 12 3 7 8" />
    <line x1="12" y1="3" x2="12" y2="15" />
  </svg>
);

const XIcon = () => (
  <svg
    width="14"
    height="14"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.6"
    strokeLinecap="round"
  >
    <line x1="6" y1="6" x2="18" y2="18" />
    <line x1="18" y1="6" x2="6" y2="18" />
  </svg>
);

const SpinnerIcon = () => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.4"
    strokeLinecap="round"
    className="animate-spin"
  >
    <path d="M21 12a9 9 0 1 1-6.219-8.56" />
  </svg>
);

const BriefcaseIcon = () => (
  <svg
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.9"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <rect x="2" y="7" width="20" height="14" rx="2" />
    <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
  </svg>
);

const TargetIcon = () => (
  <svg
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.9"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <circle cx="12" cy="12" r="10" />
    <circle cx="12" cy="12" r="6" />
    <circle cx="12" cy="12" r="2" />
  </svg>
);

const HeartIcon = () => (
  <svg
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.9"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21l7.8-7.5 1-1.1a5.5 5.5 0 0 0 0-7.8z" />
  </svg>
);

/* ================= STYLES ================= */
const inputCls =
  "w-full bg-white border border-[#e6e9ef] rounded-lg px-3.5 py-2.5 text-[0.9rem] text-[#1a1a1a] placeholder:text-[#8892a3] outline-none transition-all duration-150 focus:border-[#0b4da2] focus:ring-2 focus:ring-[#0b4da2]/10";

const labelCls = "block text-[0.8rem] font-semibold text-[#1a1a1a] mb-1.5";

/* ================= UPLOAD CONSTANTS ================= */
const MAX_CV_BYTES = 3 * 1024 * 1024;
const ACCEPTED_MIME = [
  "application/pdf",
  "image/jpeg",
  "image/png",
  "image/webp",
];
const ACCEPTED_EXT = [".pdf", ".jpg", ".jpeg", ".png", ".webp"];

/* ================= TYPES ================= */
export type ApplicationKind = "internship" | "program" | "volunteer";

export type RecruitingProgram = {
  slug: string;
  title: string;
  summary: string;
  category: string | null;
  image: string | null;
};

const VALID_KINDS: ApplicationKind[] = ["internship", "program", "volunteer"];

function normalizeKind(raw: string | null): ApplicationKind | null {
  if (!raw) return null;
  return (VALID_KINDS as string[]).includes(raw)
    ? (raw as ApplicationKind)
    : null;
}

/* ================= SMALL BUILDING BLOCKS ================= */
function ChoiceCard({
  id,
  name,
  value,
  label,
  type = "checkbox",
  checked,
  onChange,
}: {
  id: string;
  name: string;
  value: string;
  label: string;
  type?: "checkbox" | "radio";
  checked?: boolean;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
}) {
  return (
    <label
      htmlFor={id}
      className="group flex items-start gap-2.5 px-3 py-2.5 rounded-lg border border-[#e6e9ef] bg-white cursor-pointer transition-colors duration-150 hover:border-[#0b4da2]/40 hover:bg-[#f7f9fc]"
    >
      <input
        type={type}
        id={id}
        name={name}
        value={value}
        className="peer sr-only"
        checked={checked}
        onChange={onChange}
      />
      <span
        className={`shrink-0 mt-0.5 grid place-items-center w-[18px] h-[18px] border-2 border-[#d0d5dd] bg-white text-transparent transition-all duration-150 peer-checked:bg-[#0b4da2] peer-checked:border-[#0b4da2] peer-checked:text-white ${
          type === "radio" ? "rounded-full" : "rounded"
        }`}
      >
        <CheckIcon />
      </span>
      <span className="text-[0.85rem] text-[#3a4150] leading-snug peer-checked:text-[#0b4da2]">
        {label}
      </span>
    </label>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="pt-7 mt-7 border-t border-[#eef1f6] first:pt-0 first:mt-0 first:border-t-0">
      <h3 className="text-[0.95rem] font-bold text-[#1a1a1a] tracking-tight mb-4 flex items-center gap-2.5">
        <span className="inline-block w-1 h-4 rounded-full bg-[#0b4da2]" />
        {title}
      </h3>
      {children}
    </div>
  );
}

function RevealOnYes({
  show,
  children,
}: {
  show: boolean;
  children: React.ReactNode;
}) {
  if (!show) return null;
  return (
    <div className="animate-[revealIn_300ms_cubic-bezier(0.22,1,0.36,1)]">
      {children}
      <style jsx global>{`
        @keyframes revealIn {
          from {
            opacity: 0;
            transform: translateY(-6px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </div>
  );
}

/* ================= KIND CARD ================= */
function KindCard({
  active,
  onSelect,
  icon,
  title,
  description,
}: {
  active: boolean;
  onSelect: () => void;
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={active}
      className={`group relative text-left w-full p-4 rounded-xl border transition-all duration-150 ${
        active
          ? "border-[#0b4da2] bg-[#f7f9fc]"
          : "border-[#e6e9ef] bg-white hover:border-[#0b4da2]/40"
      }`}
    >
      <span
        className={`absolute top-3 right-3 grid place-items-center w-5 h-5 rounded-full border-2 transition-all duration-150 ${
          active
            ? "bg-[#0b4da2] border-[#0b4da2] text-white"
            : "border-[#d0d5dd] bg-white text-transparent"
        }`}
      >
        <CheckIcon />
      </span>

      <div className="flex items-start gap-3 pr-7">
        <div
          className={`shrink-0 grid place-items-center w-9 h-9 rounded-lg transition-colors duration-150 ${
            active ? "bg-[#0b4da2] text-white" : "bg-[#e8f0fb] text-[#0b4da2]"
          }`}
        >
          {icon}
        </div>
        <div className="min-w-0 flex-1">
          <h4 className="text-[0.92rem] font-bold text-[#1a1a1a] tracking-tight mb-1">
            {title}
          </h4>
          <p className="text-[0.78rem] text-[#6b7686] leading-relaxed">
            {description}
          </p>
        </div>
      </div>
    </button>
  );
}

/* ================= PROGRAM PICKER CARD ================= */
function ProgramPickerCard({
  program,
  active,
  onSelect,
}: {
  program: RecruitingProgram;
  active: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={active}
      className={`group relative text-left w-full rounded-xl border overflow-hidden transition-all duration-150 ${
        active
          ? "border-[#0b4da2] bg-[#f7f9fc]"
          : "border-[#e6e9ef] bg-white hover:border-[#0b4da2]/40"
      }`}
    >
      <div className="flex items-stretch">
        {program.image && (
          <div className="relative w-24 sm:w-28 shrink-0 overflow-hidden bg-[#e8f0fb]">
            <Image
              src={program.image}
              alt={program.title}
              fill
              sizes="120px"
              className="object-cover"
            />
          </div>
        )}

        <div className="flex-1 min-w-0 p-3.5 pr-9">
          {program.category && (
            <span className="inline-block text-[0.58rem] font-bold uppercase tracking-[0.12em] text-[#0b4da2] mb-1">
              {program.category}
            </span>
          )}
          <h4 className="text-[0.88rem] font-bold text-[#1a1a1a] tracking-tight leading-snug mb-1 line-clamp-1">
            {program.title}
          </h4>
          <p className="text-[0.76rem] text-[#6b7686] leading-relaxed line-clamp-2">
            {program.summary}
          </p>
        </div>

        <span
          className={`absolute top-3 right-3 grid place-items-center w-5 h-5 rounded-full border-2 transition-all duration-150 ${
            active
              ? "bg-[#0b4da2] border-[#0b4da2] text-white"
              : "border-[#d0d5dd] bg-white text-transparent"
          }`}
        >
          <CheckIcon />
        </span>
      </div>
    </button>
  );
}

/* ================= PAGE ================= */
export default function FellowshipApplicationPage({
  programs,
}: {
  programs: RecruitingProgram[];
}) {
  const router = useRouter();
  const searchParams = useSearchParams();

  /* ---- URL-driven initial state ---- */
  const urlKind = normalizeKind(searchParams.get("kind"));
  const urlProgram = searchParams.get("program");

  const initialProgram =
    urlProgram && programs.some((p) => p.slug === urlProgram)
      ? urlProgram
      : null;

  const initialKind: ApplicationKind =
    urlKind ?? (initialProgram ? "program" : "internship");

  const [kind, setKind] = useState<ApplicationKind>(initialKind);
  const [selectedProgram, setSelectedProgram] = useState<string | null>(
    initialProgram,
  );
  const [programsCollapsed, setProgramsCollapsed] = useState<boolean>(
    Boolean(initialProgram),
  );
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [consent, setConsent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [progress, setProgress] = useState<string | null>(null);

  const [cvFile, setCvFile] = useState<File | null>(null);
  const [cvError, setCvError] = useState<string | null>(null);

  const [previousParticipation, setPreviousParticipation] = useState<
    "yes" | "no" | ""
  >("");
  const [hasQuestions, setHasQuestions] = useState<"yes" | "no" | "">("");

  const isInternship = kind === "internship";
  const isProgram = kind === "program";
  const isVolunteer = kind === "volunteer";

  const programObj = programs.find((p) => p.slug === selectedProgram) ?? null;

  /* ---- Sync state from URL changes after mount ---- */
  useEffect(() => {
    const nextKind = normalizeKind(searchParams.get("kind"));
    const nextProgramRaw = searchParams.get("program");
    const nextProgram =
      nextProgramRaw && programs.some((p) => p.slug === nextProgramRaw)
        ? nextProgramRaw
        : null;

    const resolvedKind: ApplicationKind =
      nextKind ?? (nextProgram ? "program" : "internship");

    setKind((current) => (current === resolvedKind ? current : resolvedKind));
    setSelectedProgram((current) => {
      const target = resolvedKind === "program" ? nextProgram : null;
      return current === target ? current : target;
    });
    setProgramsCollapsed(Boolean(nextProgram));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  /* ---- URL sync helper ---- */
  const updateUrl = (nextKind: ApplicationKind, nextProgram: string | null) => {
    const params = new URLSearchParams(searchParams.toString());

    if (nextKind === "internship") {
      params.delete("kind");
    } else {
      params.set("kind", nextKind);
    }

    if (nextProgram) {
      params.set("program", nextProgram);
    } else {
      params.delete("program");
    }

    const qs = params.toString();
    const url = qs ? `?${qs}` : window.location.pathname;
    router.replace(url, { scroll: false });
  };

  /* ---- Handlers ---- */
  const handleKindChange = (next: ApplicationKind) => {
    setKind(next);
    if (next !== "program") {
      setSelectedProgram(null);
      setProgramsCollapsed(false);
      updateUrl(next, null);
    } else {
      setProgramsCollapsed(false);
      updateUrl(next, selectedProgram);
    }
  };

  const handleProgramSelect = (slug: string) => {
    setSelectedProgram(slug);
    setProgramsCollapsed(true);
    updateUrl("program", slug);
  };

  usePageHero({
    image:
      "/fieldwork/34.jpeg",
    eyebrow: "Get Involved",
    title: isInternship
      ? "Internship Application"
      : isProgram
        ? "Join a Program"
        : "Volunteer Application",
    description: isInternship
      ? "Apply for an internship with APEE — structured work experience aligned with your studies."
      : isProgram
        ? "Choose a program you'd like to volunteer with and submit your application."
        : "Apply to volunteer with APEE — contribute to peace education and youth empowerment across Cameroon.",
    breadcrumbs: [
      { label: "Get Involved", href: "/get-involved" },
      {
        label: isInternship
          ? "Internship"
          : isProgram
            ? "Join a Program"
            : "Volunteer",
      },
    ],
  });

  const handleCvSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setCvError(null);

    const lower = file.name.toLowerCase();
    if (!ACCEPTED_EXT.some((ext) => lower.endsWith(ext))) {
      setCvError("Only PDF, JPG, PNG, or WebP files are accepted.");
      setCvFile(null);
      return;
    }
    if (!ACCEPTED_MIME.includes(file.type)) {
      setCvError(
        "That file type isn't supported. Please upload a PDF or image.",
      );
      setCvFile(null);
      return;
    }
    if (file.size > MAX_CV_BYTES) {
      const mb = (file.size / (1024 * 1024)).toFixed(1);
      setCvError(`File is ${mb} MB. Maximum allowed is 3 MB.`);
      setCvFile(null);
      return;
    }

    setCvFile(file);
  };

  const handleCvRemove = () => {
    setCvFile(null);
    setCvError(null);
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!consent) return;
    if (isProgram && !selectedProgram) {
      setError("Please select a program first.");
      return;
    }

    const form = e.currentTarget;

    setSubmitting(true);
    setError(null);
    setProgress(cvFile ? "Uploading your CV…" : null);

    const supabase = createClient();

    let cvPath: string | null = null;

    try {
      if (cvFile) {
        const ext = cvFile.name.toLowerCase().split(".").pop() || "bin";
        const path = `${crypto.randomUUID()}.${ext}`;

        const { error: uploadError } = await supabase.storage
          .from("applications")
          .upload(path, cvFile, {
            cacheControl: "3600",
            upsert: false,
            contentType: cvFile.type,
          });

        if (uploadError) {
          setError(`Couldn't upload your CV: ${uploadError.message}`);
          return;
        }
        cvPath = path;
      }

      setProgress("Submitting your application…");
      const formData = new FormData(form);

      const full_name = String(formData.get("fullName") || "").trim();
      const email = String(formData.get("email") || "").trim();
      const phone = String(formData.get("phone") || "").trim() || null;
      const motivation =
        String(formData.get("motivation") || "").trim() || null;

      const metadata = {
        applicationKind: kind,
        programSlug: isProgram ? selectedProgram : null,
        address: formData.get("address") || null,
        ageRange: formData.get("ageRange") || null,
        gender: formData.get("gender") || null,
        occupation: formData.get("occupation") || null,
        previousParticipation: formData.get("previousParticipation") || null,
        previousDescription: formData.get("previousDescription") || null,
        interestAreas: formData.getAll("interestAreas"),
        application: formData.get("application") || null,
        uniqueContribution: formData.get("uniqueContribution") || null,
        facebook: formData.get("facebook") || null,
        linkedin: formData.get("linkedin") || null,
        twitter: formData.get("twitter") || null,
        tiktok: formData.get("tiktok") || null,
        otherSocial: formData.get("otherSocial") || null,
        cvPath,
        cvFileName: cvFile?.name || null,
        cvFileSize: cvFile?.size || null,
        cvContentType: cvFile?.type || null,
        hasQuestions: formData.get("hasQuestions") || null,
        question: formData.get("question") || null,
      };

      const { error: insertError } = await supabase
        .from("applications")
        .insert({
          kind,
          full_name,
          email,
          phone,
          organization: null,
          message: motivation,
          metadata,
        });

      if (insertError) {
        if (cvPath) {
          const { error: cleanupError } = await supabase.storage
            .from("applications")
            .remove([cvPath]);
          if (cleanupError) {
            console.error("Failed to clean up orphaned CV:", cleanupError);
          }
        }

        setError(
          `We couldn't save your application: ${insertError.message}. Please try again.`,
        );
        return;
      }

      setSubmitted(true);
    } catch (err) {
      console.error("Application submit failed:", err);
      setError(
        err instanceof Error
          ? `Something went wrong: ${err.message}`
          : "Something went wrong. Please try again.",
      );
    } finally {
      setSubmitting(false);
      setProgress(null);
    }
  };

  if (submitted) {
    return (
      <div className="bg-white">
        <section className="py-20 md:py-28">
          <div className="max-w-xl mx-auto px-6 text-center">
            <div className="inline-grid place-items-center w-16 h-16 rounded-full bg-[#e8f0fb] text-[#0b4da2] mb-5">
              <CheckCircleIcon />
            </div>
            <h1 className="text-2xl md:text-3xl font-extrabold text-[#1a1a1a] tracking-tight leading-tight mb-3">
              Application received
            </h1>
            <p className="text-[0.95rem] text-[#6b7686] leading-relaxed mb-7">
              {isInternship &&
                "Thank you for applying for an internship with APEE. Our team will review your application and be in touch."}
              {isProgram &&
                `Thank you for applying to volunteer with ${programObj?.title ?? "the program"}. The program team will review your application and be in touch.`}
              {isVolunteer &&
                "Thank you for applying to volunteer with APEE. Our team reviews applications on a rolling basis and will be in touch."}
            </p>
            <div className="flex flex-wrap justify-center gap-2.5">
              <Link
                href="/"
                className="inline-flex items-center gap-2 bg-[#0b4da2] text-white font-semibold text-[0.85rem] px-5 py-2.5 rounded-lg no-underline transition-colors hover:bg-[#083b7c]"
              >
                Back to Home
                <ArrowRightIcon />
              </Link>
              <Link
                href="/programs"
                className="inline-flex items-center gap-2 bg-white text-[#0b4da2] font-semibold text-[0.85rem] px-5 py-2.5 rounded-lg no-underline border border-[#0b4da2]/25 transition-colors hover:bg-[#e8f0fb]"
              >
                Explore Programs
              </Link>
            </div>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="bg-white">
      <section className="py-10 md:py-14">
        <div className="max-w-[1180px] mx-auto px-5 md:px-8">
          <div className="grid lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            {/* LEFT: intro + aside */}
            <div className="lg:col-span-4 lg:sticky lg:top-24">
              <span className="inline-block text-[0.65rem] font-bold uppercase tracking-[0.18em] text-[#0b4da2] mb-2">
                Applications Open
              </span>
              <h2 className="text-xl md:text-2xl font-extrabold text-[#1a1a1a] tracking-tight leading-tight mb-3">
                {isInternship && "Gain experience that matters."}
                {isProgram && "Volunteer with a program you care about."}
                {isVolunteer && "Join the APEE volunteer team."}
              </h2>
              <p className="text-[0.85rem] text-[#6b7686] leading-relaxed mb-5">
                {isInternship &&
                  "Internships are work placements for students and young professionals whose academic or career path aligns with our work."}
                {isProgram &&
                  "Choose one of our active programs and volunteer directly with the team running it."}
                {isVolunteer &&
                  "We welcome volunteers year-round. Applications are reviewed on a rolling basis."}
              </p>

              <details className="group bg-[#f7f9fc] border border-[#e6e9ef] rounded-xl overflow-hidden">
                <summary className="cursor-pointer list-none px-4 py-3 flex items-center justify-between gap-3 select-none [&::-webkit-details-marker]:hidden">
                  <span className="text-[0.85rem] font-bold text-[#1a1a1a]">
                    {isProgram && programObj ? "Selected Program" : "Details"}
                  </span>
                  <span className="shrink-0 grid place-items-center w-6 h-6 rounded-full bg-white border border-[#e6e9ef] text-[#8892a3] transition-transform duration-150 group-open:rotate-180">
                    <ChevronDownIcon />
                  </span>
                </summary>

                <div className="px-4 pb-4">
                  {isProgram && programObj ? (
                    <>
                      <p className="text-[0.82rem] text-[#3a4150] leading-relaxed mb-3">
                        {programObj.summary}
                      </p>
                      {programObj.category && (
                        <span className="inline-block text-[0.6rem] font-bold uppercase tracking-[0.12em] text-[#0b4da2] bg-[#e8f0fb] px-2 py-0.5 rounded">
                          {programObj.category}
                        </span>
                      )}
                    </>
                  ) : (
                    <ul className="space-y-2 text-[0.8rem]">
                      {(isInternship
                        ? [
                            { label: "Type", value: "Work placement" },
                            {
                              label: "Eligibility",
                              value: "Students & young professionals",
                            },
                            { label: "Duration", value: "By arrangement" },
                            {
                              label: "Outcome",
                              value: "Attestation + reference",
                            },
                          ]
                        : [
                            {
                              label: "Location",
                              value: "Yaoundé, Buea, Bamenda",
                            },
                            { label: "Eligibility", value: "Ages 18 – 35" },
                            {
                              label: "Commitment",
                              value: "Flexible · campaigns & events",
                            },
                            {
                              label: "Attestation",
                              value: "Issued on request",
                            },
                          ]
                      ).map((item, i) => (
                        <li key={i} className="flex justify-between gap-3">
                          <span className="text-[#8892a3]">{item.label}</span>
                          <span className="font-semibold text-[#1a1a1a] text-right">
                            {item.value}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </details>
            </div>

            {/* RIGHT: form */}
            <div className="lg:col-span-8">
              <form
                onSubmit={handleSubmit}
                className="bg-white rounded-2xl border border-[#e6e9ef] p-5 md:p-7"
              >
                <Section title="What are you applying for?">
                  <div className="grid sm:grid-cols-3 gap-3">
                    <KindCard
                      active={isInternship}
                      onSelect={() => handleKindChange("internship")}
                      icon={<BriefcaseIcon />}
                      title="Internship"
                      description="Work placement aligned with your studies."
                    />
                    <KindCard
                      active={isProgram}
                      onSelect={() => handleKindChange("program")}
                      icon={<TargetIcon />}
                      title="Join a Program"
                      description="Volunteer with a specific APEE program."
                    />
                    <KindCard
                      active={isVolunteer}
                      onSelect={() => handleKindChange("volunteer")}
                      icon={<HeartIcon />}
                      title="Volunteer"
                      description="Flexible, year-round volunteering."
                    />
                  </div>
                </Section>

                {isProgram && (
                  <Section title="Which program?">
                    {programs.length === 0 ? (
                      <div className="px-3 py-6 text-center text-[0.85rem] text-[#8892a3] border border-dashed border-[#e6e9ef] rounded-lg">
                        No programs are recruiting right now.
                        <br />
                        Try applying as a general volunteer instead.
                      </div>
                    ) : (
                      <>
                        {programsCollapsed && selectedProgram && (
                          <div className="flex items-center justify-between gap-3 mb-3">
                            <span className="text-[0.78rem] text-[#6b7686]">
                              Selected program
                            </span>
                            <button
                              type="button"
                              onClick={() => setProgramsCollapsed(false)}
                              className="inline-flex items-center gap-1.5 text-[0.78rem] font-semibold text-[#0b4da2] bg-transparent border-none cursor-pointer hover:underline"
                            >
                              Change program
                            </button>
                          </div>
                        )}

                        {programsCollapsed && selectedProgram ? (
                          <ProgramPickerCard
                            program={
                              programs.find((p) => p.slug === selectedProgram)!
                            }
                            active
                            onSelect={() => setProgramsCollapsed(false)}
                          />
                        ) : (
                          <div className="grid sm:grid-cols-2 gap-3">
                            {programs.map((p) => (
                              <ProgramPickerCard
                                key={p.slug}
                                program={p}
                                active={selectedProgram === p.slug}
                                onSelect={() => handleProgramSelect(p.slug)}
                              />
                            ))}
                          </div>
                        )}
                      </>
                    )}
                  </Section>
                )}

                <Section title="Personal Details">
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div className="sm:col-span-2">
                      <label className={labelCls}>
                        Full Name <span className="text-[#0b4da2]">*</span>
                      </label>
                      <input
                        name="fullName"
                        required
                        placeholder="e.g. Ekah Robert Ekah"
                        className={inputCls}
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className={labelCls}>
                        Address <span className="text-[#0b4da2]">*</span>
                      </label>
                      <input
                        name="address"
                        required
                        placeholder="e.g. Obili, Yaoundé"
                        className={inputCls}
                      />
                    </div>

                    <div>
                      <label className={labelCls}>
                        Age Range <span className="text-[#0b4da2]">*</span>
                      </label>
                      <div className="relative">
                        <select
                          name="ageRange"
                          required
                          defaultValue=""
                          className={`${inputCls} appearance-none pr-10 cursor-pointer`}
                        >
                          <option value="" disabled>
                            Select your age range
                          </option>
                          <option>18 – 24</option>
                          <option>25 – 30</option>
                          <option>31 – 35</option>
                          <option>36 – 45</option>
                          <option>46+</option>
                        </select>
                        <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-[#8892a3]">
                          <ChevronDownIcon />
                        </span>
                      </div>
                    </div>

                    <div>
                      <label className={labelCls}>
                        Gender <span className="text-[#0b4da2]">*</span>
                      </label>
                      <div className="grid grid-cols-2 gap-2">
                        <ChoiceCard
                          id="gender-male"
                          name="gender"
                          value="Male"
                          label="Male"
                          type="radio"
                        />
                        <ChoiceCard
                          id="gender-female"
                          name="gender"
                          value="Female"
                          label="Female"
                          type="radio"
                        />
                      </div>
                    </div>

                    <div>
                      <label className={labelCls}>
                        Phone / WhatsApp{" "}
                        <span className="text-[#0b4da2]">*</span>
                      </label>
                      <input
                        type="tel"
                        name="phone"
                        required
                        placeholder="+237 ..."
                        className={inputCls}
                      />
                    </div>

                    <div>
                      <label className={labelCls}>
                        Email <span className="text-[#0b4da2]">*</span>
                      </label>
                      <input
                        type="email"
                        name="email"
                        required
                        placeholder="you@example.com"
                        className={inputCls}
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className={labelCls}>Occupation</label>
                      <input
                        name="occupation"
                        placeholder="e.g. Student, Teacher, Entrepreneur"
                        className={inputCls}
                      />
                    </div>
                  </div>
                </Section>

                <Section title="Motivation">
                  <label className={labelCls}>
                    {isInternship && "Why do you want to intern with APEE?"}
                    {isProgram &&
                      `Why do you want to volunteer with ${programObj?.title ?? "this program"}?`}
                    {isVolunteer && "Why do you want to volunteer with APEE?"}{" "}
                    <span className="text-[#0b4da2]">*</span>
                  </label>
                  <textarea
                    name="motivation"
                    rows={7}
                    required
                    placeholder="Be specific and honest — we read every answer carefully."
                    className={`${inputCls} resize-y min-h-[160px]`}
                  />
                </Section>

                <Section title="Previous Experience">
                  <div className="space-y-4">
                    <div>
                      <label className={labelCls}>
                        Have you previously participated in peacebuilding,
                        community development, youth leadership, advocacy,
                        volunteering, or related activities?{" "}
                        <span className="text-[#0b4da2]">*</span>
                      </label>
                      <div className="grid grid-cols-2 gap-2 max-w-xs">
                        <ChoiceCard
                          id="prev-yes"
                          name="previousParticipation"
                          value="Yes"
                          label="Yes"
                          type="radio"
                          checked={previousParticipation === "yes"}
                          onChange={() => setPreviousParticipation("yes")}
                        />
                        <ChoiceCard
                          id="prev-no"
                          name="previousParticipation"
                          value="No"
                          label="No"
                          type="radio"
                          checked={previousParticipation === "no"}
                          onChange={() => setPreviousParticipation("no")}
                        />
                      </div>
                    </div>

                    <RevealOnYes show={previousParticipation === "yes"}>
                      <div>
                        <label className={labelCls}>
                          Briefly describe your engagement{" "}
                          <span className="text-[#0b4da2]">*</span>
                        </label>
                        <textarea
                          name="previousDescription"
                          rows={6}
                          required
                          placeholder="Mention roles, organizations, and what you did."
                          className={`${inputCls} resize-y min-h-[140px]`}
                        />
                      </div>
                    </RevealOnYes>
                  </div>
                </Section>

                <Section title="Areas of Interest">
                  <label className={labelCls}>Tick all that apply</label>
                  <div className="grid sm:grid-cols-2 gap-2">
                    {[
                      "Self discovery / humanity",
                      "Digital citizenship: AI, content creation, social media",
                      "Conflict resolution / transformation",
                      "Peace education / global citizenship",
                      "Alternative dispute resolution",
                      "Leadership and social cohesion",
                      "Resilience / community development / humanitarianism",
                      "Sports / music / entrepreneurship / innovation for peace",
                    ].map((area) => (
                      <ChoiceCard
                        key={area}
                        id={`area-${area.replace(/\s+/g, "-").toLowerCase()}`}
                        name="interestAreas"
                        value={area}
                        label={area}
                      />
                    ))}
                  </div>
                </Section>

                <Section
                  title={
                    isProgram
                      ? "How You'd Contribute"
                      : "Applying What You Learn"
                  }
                >
                  <div className="space-y-4">
                    <div>
                      <label className={labelCls}>
                        {isProgram
                          ? "How do you plan to contribute to this program as a volunteer?"
                          : isInternship
                            ? "How do you plan to use what you learn during your internship?"
                            : "How do you plan to contribute to APEE's campaigns and activities?"}{" "}
                        <span className="text-[#0b4da2]">*</span>
                      </label>
                      <textarea
                        name="application"
                        rows={7}
                        required
                        placeholder="Think about the skills, time, and energy you can bring."
                        className={`${inputCls} resize-y min-h-[160px]`}
                      />
                    </div>

                    <div>
                      <label className={labelCls}>
                        What unique skills, experience, or perspective would you
                        bring to APEE? <span className="text-[#0b4da2]">*</span>
                      </label>
                      <textarea
                        name="uniqueContribution"
                        rows={6}
                        required
                        className={`${inputCls} resize-y min-h-[140px]`}
                      />
                    </div>
                  </div>
                </Section>

                <Section title="Social Media Handles">
                  <label className={labelCls}>Optional</label>
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[0.72rem] font-medium text-[#6b7686] mb-1">
                        Facebook
                      </label>
                      <input
                        name="facebook"
                        placeholder="@yourhandle"
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className="block text-[0.72rem] font-medium text-[#6b7686] mb-1">
                        LinkedIn
                      </label>
                      <input
                        name="linkedin"
                        placeholder="linkedin.com/in/you"
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className="block text-[0.72rem] font-medium text-[#6b7686] mb-1">
                        Twitter (X)
                      </label>
                      <input
                        name="twitter"
                        placeholder="@yourhandle"
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className="block text-[0.72rem] font-medium text-[#6b7686] mb-1">
                        TikTok
                      </label>
                      <input
                        name="tiktok"
                        placeholder="@yourhandle"
                        className={inputCls}
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-[0.72rem] font-medium text-[#6b7686] mb-1">
                        Any other
                      </label>
                      <input
                        name="otherSocial"
                        placeholder="Instagram, YouTube, Threads…"
                        className={inputCls}
                      />
                    </div>
                  </div>
                </Section>

                <Section title="Attach Your CV">
                  <label className={labelCls}>
                    Optional · PDF or image, up to 3 MB
                  </label>
                  <div className="relative">
                    <label
                      htmlFor="cv-upload"
                      className={`flex items-center justify-center gap-3 border border-dashed rounded-lg px-4 py-6 transition-colors cursor-pointer ${
                        cvError
                          ? "border-red-300 bg-red-50/50"
                          : cvFile
                            ? "border-[#0b4da2]/50 bg-[#f7f9fc]"
                            : "border-[#d0d5dd] hover:border-[#0b4da2]/50 hover:bg-[#f7f9fc]"
                      }`}
                    >
                      <span
                        className={`grid place-items-center w-9 h-9 rounded-lg ${
                          cvFile
                            ? "bg-[#0b4da2] text-white"
                            : "bg-[#e8f0fb] text-[#0b4da2]"
                        }`}
                      >
                        {cvFile ? <CheckIcon /> : <UploadIcon />}
                      </span>
                      <div className="min-w-0">
                        {cvFile ? (
                          <>
                            <span className="block text-[0.85rem] font-semibold text-[#0b4da2] truncate">
                              {cvFile.name}
                            </span>
                            <span className="block text-[0.72rem] text-[#8892a3]">
                              {(cvFile.size / 1024).toFixed(0)} KB · Ready
                            </span>
                          </>
                        ) : (
                          <>
                            <span className="block text-[0.85rem] font-semibold text-[#1a1a1a]">
                              Click to select your CV
                            </span>
                            <span className="block text-[0.72rem] text-[#8892a3]">
                              PDF, JPG, PNG, WebP · Max 3 MB
                            </span>
                          </>
                        )}
                      </div>
                      <input
                        id="cv-upload"
                        name="cv"
                        type="file"
                        accept=".pdf,.jpg,.jpeg,.png,.webp,application/pdf,image/*"
                        className="sr-only"
                        onChange={handleCvSelect}
                        disabled={submitting}
                      />
                    </label>

                    {cvFile && !submitting && (
                      <button
                        type="button"
                        onClick={handleCvRemove}
                        aria-label="Remove CV"
                        className="absolute top-1/2 -translate-y-1/2 right-3 grid place-items-center w-6 h-6 rounded-full bg-white border border-[#e6e9ef] text-[#8892a3] hover:bg-red-50 hover:text-red-500 hover:border-red-200 transition-colors"
                      >
                        <XIcon />
                      </button>
                    )}
                  </div>

                  {cvError && (
                    <p className="mt-2 text-[0.75rem] font-medium text-red-600">
                      {cvError}
                    </p>
                  )}
                </Section>

                <Section title="Any Questions?">
                  <div className="space-y-4">
                    <div>
                      <label className={labelCls}>
                        Do you have any questions?
                      </label>
                      <div className="grid grid-cols-2 gap-2 max-w-xs">
                        <ChoiceCard
                          id="q-yes"
                          name="hasQuestions"
                          value="Yes"
                          label="Yes"
                          type="radio"
                          checked={hasQuestions === "yes"}
                          onChange={() => setHasQuestions("yes")}
                        />
                        <ChoiceCard
                          id="q-no"
                          name="hasQuestions"
                          value="No"
                          label="No"
                          type="radio"
                          checked={hasQuestions === "no"}
                          onChange={() => setHasQuestions("no")}
                        />
                      </div>
                    </div>

                    <RevealOnYes show={hasQuestions === "yes"}>
                      <div>
                        <label className={labelCls}>
                          Your question{" "}
                          <span className="text-[#0b4da2]">*</span>
                        </label>
                        <textarea
                          name="question"
                          rows={5}
                          required
                          placeholder="Ask anything about the program, schedule, or expectations."
                          className={`${inputCls} resize-y min-h-[120px]`}
                        />
                      </div>
                    </RevealOnYes>
                  </div>
                </Section>

                <div className="mt-7 pt-6 border-t border-[#eef1f6]">
                  <p className="text-[0.8rem] text-[#3a4150] leading-relaxed mb-4">
                    I confirm that the information provided in this application
                    is accurate and complete. If selected, I will comply with
                    the registration formalities and actively participate in
                    APEE's programmes.
                  </p>

                  <label className="flex items-start gap-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={consent}
                      onChange={(e) => setConsent(e.target.checked)}
                      className="peer sr-only"
                    />
                    <span className="shrink-0 mt-0.5 grid place-items-center w-[18px] h-[18px] rounded border-2 border-[#d0d5dd] bg-white text-transparent transition-all duration-150 peer-checked:bg-[#0b4da2] peer-checked:border-[#0b4da2] peer-checked:text-white">
                      <CheckIcon />
                    </span>
                    <span className="text-[0.85rem] font-semibold text-[#1a1a1a] leading-snug">
                      I agree to the declaration above.
                    </span>
                  </label>
                </div>

                {error && (
                  <div className="mt-5 p-3 bg-red-50 border border-red-200 rounded-lg text-[0.82rem] text-red-700">
                    {error}
                  </div>
                )}

                <div className="mt-7 flex flex-wrap items-center gap-4">
                  <button
                    type="submit"
                    disabled={submitting || !consent}
                    className="inline-flex items-center gap-2 bg-[#0b4da2] text-white font-semibold text-[0.88rem] px-6 py-3 rounded-lg border-none cursor-pointer transition-colors hover:bg-[#083b7c] disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {submitting && <SpinnerIcon />}
                    {submitting
                      ? (progress ?? "Submitting...")
                      : "Submit Application"}
                    {!submitting && <ArrowRightIcon />}
                  </button>
                  <p className="text-[0.72rem] text-[#8892a3]">
                    <span className="text-[#0b4da2] font-semibold">*</span>{" "}
                    Required
                  </p>
                </div>
              </form>
            </div>
          </div>
        </div>
      </section>

      <PageCTA
        eyebrow={isProgram ? "Explore More" : "Get Involved"}
        title="Not sure this is the right fit?"
        description="Browse our programs, or reach out if you have questions before applying."
        buttons={[
          { label: "Browse Programs", href: "/programs", variant: "primary" },
          { label: "Contact Us", href: "/contact", variant: "secondary" },
        ]}
      />
    </div>
  );
}
