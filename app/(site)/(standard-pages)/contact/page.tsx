"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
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

const AlertIcon = () => (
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
    <circle cx="12" cy="12" r="10" />
    <line x1="12" y1="8" x2="12" y2="12" />
    <line x1="12" y1="16" x2="12.01" y2="16" />
  </svg>
);

const PhoneIcon = () => (
  <svg
    width="18"
    height="18"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.9"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.9.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z" />
  </svg>
);

const MailIcon = () => (
  <svg
    width="18"
    height="18"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.9"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <rect x="2" y="4" width="20" height="16" rx="2" />
    <path d="m22 6-10 7L2 6" />
  </svg>
);

const MapPinIcon = () => (
  <svg
    width="18"
    height="18"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.9"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M21 10c0 7-9 13-9 13S3 17 3 10a9 9 0 0 1 18 0z" />
    <circle cx="12" cy="10" r="3" />
  </svg>
);

const ClockIcon = () => (
  <svg
    width="18"
    height="18"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.9"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <circle cx="12" cy="12" r="10" />
    <polyline points="12 6 12 12 16 14" />
  </svg>
);

const FacebookIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
    <path d="M22 12a10 10 0 1 0-11.56 9.88v-6.99H7.9V12h2.54V9.8c0-2.5 1.49-3.89 3.77-3.89 1.09 0 2.24.2 2.24.2v2.46h-1.26c-1.24 0-1.63.77-1.63 1.56V12h2.78l-.44 2.89h-2.34v6.99A10 10 0 0 0 22 12z" />
  </svg>
);

const TwitterIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
    <path d="M18.9 2h3.3l-7.2 8.24L23.4 22h-6.63l-5.19-6.79L5.64 22H2.33l7.71-8.81L1.5 2h6.8l4.69 6.2L18.9 2zm-1.16 18h1.83L7.34 3.9H5.38L17.74 20z" />
  </svg>
);

const LinkedInIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
    <path d="M4.98 3.5A2.5 2.5 0 1 1 0 3.5a2.5 2.5 0 0 1 4.98 0zM.22 8.02h4.56V24H.22V8.02zM8.34 8.02h4.37v2.18h.06c.61-1.15 2.1-2.36 4.32-2.36 4.62 0 5.47 3.04 5.47 6.99V24h-4.56v-7.1c0-1.69-.03-3.87-2.36-3.87-2.36 0-2.72 1.84-2.72 3.75V24H8.34V8.02z" />
  </svg>
);

const MessageIcon = () => (
  <svg
    width="22"
    height="22"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.9"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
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

/* ================= STYLES ================= */
const inputCls =
  "w-full bg-white border border-[#e6e9ef] rounded-xl px-4 py-3 text-base text-[#1a1a1a] placeholder:text-[#8892a3] outline-none transition-all duration-200 focus:border-[#0b4da2]/50 focus:shadow-[0_8px_20px_rgba(11,77,162,0.08)] disabled:opacity-60 disabled:cursor-not-allowed";

const labelCls = "block text-[0.82rem] font-bold text-[#1a1a1a] mb-2";

/* ================= DATA ================= */
const contactMethods = [
  {
    icon: <PhoneIcon />,
    label: "Telephone",
    lines: ["+237 674 773 114", "+237 620 856 281", "+237 675 568 778"],
    hrefs: ["tel:+237674773114", "tel:+237620856281", "tel:+237675568778"],
  },
  {
    icon: <MailIcon />,
    label: "Email",
    lines: ["info@apeecameroon.org"],
    hrefs: ["mailto:info@apeecameroon.org"],
  },
  {
    icon: <MapPinIcon />,
    label: "Location",
    lines: ["Obili, Yaoundé", "Centre Region, Cameroon"],
    hrefs: [],
  },
  {
    icon: <ClockIcon />,
    label: "Office Hours",
    lines: ["Mon – Fri · 9:00 – 17:00", "Saturday · by appointment"],
    hrefs: [],
  },
];

const socials = [
  {
    label: "Facebook",
    href: "https://facebook.com/apeecameroon",
    icon: <FacebookIcon />,
  },
  {
    label: "Twitter (X)",
    href: "https://twitter.com/info_apee",
    icon: <TwitterIcon />,
  },
  {
    label: "LinkedIn",
    href: "https://linkedin.com/company/apeecameroon",
    icon: <LinkedInIcon />,
  },
];

const subjects = [
  "General Enquiry",
  "Partnership",
  "Volunteering",
  "Fellowship Program",
  "Media & Press",
  "Donations & Support",
  "Other",
];

/* ================= PAGE ================= */
export default function ContactPage() {
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  /* Refs for scroll-into-view + focus management */
  const successRef = useRef<HTMLDivElement | null>(null);
  const errorRef = useRef<HTMLDivElement | null>(null);
  const formTopRef = useRef<HTMLDivElement | null>(null);

  usePageHero({
    image:
      "/fieldwork/19.jpeg",
    eyebrow: "Get in Touch",
    title: "Contact Us",
    description:
      "Have a question, want to partner, or need support? We'd love to hear from you — reach out through any of the channels below.",
    breadcrumbs: [{ label: "Contact" }],
  });

  /* Scroll to success block once it's mounted */
  useEffect(() => {
    if (submitted && successRef.current) {
      successRef.current.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
      // Move focus for screen readers
      successRef.current.focus({ preventScroll: true });
    }
  }, [submitted]);

  /* Scroll to error banner once it's mounted */
  useEffect(() => {
    if (error && errorRef.current) {
      errorRef.current.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
      errorRef.current.focus({ preventScroll: true });
    }
  }, [error]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    // Capture the form element BEFORE any await — React nulls currentTarget
    // once the synchronous part of the handler returns.
    const form = e.currentTarget;

    setSubmitting(true);
    setError(null);

    const formData = new FormData(form);
    const payload = {
      full_name: String(formData.get("fullName") || "").trim(),
      email: String(formData.get("email") || "").trim(),
      phone: String(formData.get("phone") || "").trim() || null,
      subject: String(formData.get("subject") || "").trim(),
      message: String(formData.get("message") || "").trim(),
    };

    try {
      const supabase = createClient();
      const { error: insertError } = await supabase
        .from("contact_messages")
        .insert(payload);

      if (insertError) {
        setError(
          `We couldn't send your message: ${insertError.message}. Please try again.`,
        );
        return;
      }

      setSubmitted(true);
      // Reset form so a back-navigation doesn't re-submit old values
      form.reset();
    } catch (err) {
      console.error("Contact submit failed:", err);
      setError(
        err instanceof Error
          ? `Something went wrong: ${err.message}`
          : "Something went wrong. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  /* ---------- SUCCESS ---------- */
  if (submitted) {
    return (
      <div className="bg-white">
        <section className="relative py-20 md:py-32">
          <div className="max-w-2xl mx-auto px-6 md:px-10 text-center">
            <div
              ref={successRef}
              tabIndex={-1}
              className="outline-none animate-[fadeInUp_0.5s_ease-out]"
            >
              <div className="inline-grid place-items-center w-20 h-20 rounded-full bg-[#e8f0fb] text-[#0b4da2] mb-6 ring-8 ring-[#e8f0fb]/50">
                <CheckCircleIcon />
              </div>
              <h1 className="text-3xl md:text-4xl font-extrabold text-[#1a1a1a] tracking-tight leading-tight mb-4">
                Message sent. Thank you!
              </h1>
              <p className="text-[1rem] text-[#6b7686] leading-relaxed mb-8 max-w-lg mx-auto">
                We&apos;ve received your message and will get back to you as soon as
                possible — usually within 1–2 business days.
              </p>
              <div className="flex flex-wrap justify-center gap-3">
                <Link
                  href="/"
                  className="inline-flex items-center gap-2 bg-[#0b4da2] text-white font-bold text-[0.86rem] px-6 py-3.5 rounded-full no-underline shadow-[0_8px_20px_rgba(11,77,162,0.25)] transition-all duration-200 hover:bg-[#083b7c] hover:-translate-y-0.5"
                >
                  Back to Home
                  <ArrowRightIcon />
                </Link>
                <Link
                  href="/about/faqs"
                  className="inline-flex items-center gap-2 bg-white text-[#0b4da2] font-bold text-[0.86rem] px-6 py-3.5 rounded-full no-underline border border-[#0b4da2]/25 transition-all duration-200 hover:bg-[#e8f0fb] hover:border-[#0b4da2] hover:-translate-y-0.5"
                >
                  Browse FAQs
                </Link>
              </div>

              <div className="mt-10 p-5 rounded-2xl bg-[#f7f9fc] border border-[#e6e9ef] text-left">
                <p className="text-[0.75rem] font-bold uppercase tracking-[0.12em] text-[#8892a3] mb-1.5">
                  What happens next?
                </p>
                <p className="text-[0.86rem] text-[#1a1a1a] leading-relaxed">
                  A member of our team will review your message and reply by
                  email. If your enquiry is urgent, call us at{" "}
                  <a
                    href="tel:+237674773114"
                    className="text-[#0b4da2] font-semibold no-underline hover:underline"
                  >
                    +237 674 773 114
                  </a>
                  .
                </p>
              </div>
            </div>
          </div>
        </section>
      </div>
    );
  }

  /* ---------- FORM ---------- */
  return (
    <div className="bg-white">
      {/* ================= CONTACT INFO + FORM ================= */}
      <section className="relative py-16 md:py-20">
        <div className="max-w-[1280px] mx-auto px-6 md:px-10">
          <div className="grid lg:grid-cols-12 gap-10 lg:gap-14 items-start">
            {/* LEFT: Contact methods */}
            <div className="lg:col-span-5 lg:sticky lg:top-28">
              <span className="inline-block text-[0.7rem] font-bold uppercase tracking-[0.22em] text-[#0b4da2] mb-3">
                <span className="inline-block w-8 h-[2px] bg-[#0b4da2] align-middle mr-3" />
                Contact Details
              </span>
              <h2 className="text-2xl md:text-3xl lg:text-[1.85rem] font-extrabold text-[#1a1a1a] tracking-tight leading-tight mb-4">
                Reach us directly.
              </h2>
              <p className="text-[0.92rem] text-[#6b7686] leading-relaxed mb-8">
                Our team is based in Obili, Yaoundé. Reach out through any of
                the channels below, or send us a message using the form.
              </p>

              {/* Contact methods */}
              <div className="space-y-4">
                {contactMethods.map((method, i) => (
                  <div
                    key={i}
                    className="flex items-start gap-4 p-5 rounded-2xl bg-[#f7f9fc] border border-[#e6e9ef] transition-all duration-200 hover:border-[#0b4da2]/25 hover:bg-white hover:shadow-[0_8px_20px_rgba(11,77,162,0.08)]"
                  >
                    <div className="shrink-0 grid place-items-center w-11 h-11 rounded-xl bg-[#0b4da2] text-white">
                      {method.icon}
                    </div>
                    <div className="min-w-0">
                      <div className="text-[0.68rem] font-bold uppercase tracking-[0.12em] text-[#8892a3] mb-2">
                        {method.label}
                      </div>
                      <div className="space-y-0.5">
                        {method.lines.map((line, j) =>
                          method.hrefs[j] ? (
                            <a
                              key={j}
                              href={method.hrefs[j]}
                              className="block text-[0.88rem] font-semibold text-[#1a1a1a] no-underline transition-colors duration-200 hover:text-[#0b4da2]"
                            >
                              {line}
                            </a>
                          ) : (
                            <div
                              key={j}
                              className="text-[0.88rem] font-semibold text-[#1a1a1a]"
                            >
                              {line}
                            </div>
                          ),
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Socials */}
              <div className="mt-8">
                <p className="text-[0.68rem] font-bold uppercase tracking-[0.12em] text-[#8892a3] mb-3">
                  Follow Us
                </p>
                <div className="flex gap-3">
                  {socials.map((s) => (
                    <a
                      key={s.label}
                      href={s.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={s.label}
                      className="grid place-items-center w-11 h-11 rounded-full bg-white border border-[#e6e9ef] text-[#0b4da2] transition-all duration-200 hover:bg-[#0b4da2] hover:text-white hover:-translate-y-0.5 hover:border-[#0b4da2]"
                    >
                      {s.icon}
                    </a>
                  ))}
                </div>
              </div>
            </div>

            {/* RIGHT: Form */}
            <div className="lg:col-span-7">
              <div ref={formTopRef} />
              <form
                onSubmit={handleSubmit}
                className="bg-white rounded-2xl border border-[#e6e9ef] shadow-[0_4px_20px_rgba(11,77,162,0.05)] p-6 md:p-10"
                aria-busy={submitting}
              >
                <div className="flex items-start gap-4 mb-8">
                  <div className="shrink-0 grid place-items-center w-11 h-11 rounded-xl bg-[#e8f0fb] text-[#0b4da2]">
                    <MessageIcon />
                  </div>
                  <div>
                    <h3 className="text-[1.05rem] md:text-[1.12rem] font-extrabold text-[#1a1a1a] tracking-tight leading-tight">
                      Send us a message
                    </h3>
                    <p className="mt-1.5 text-[0.85rem] text-[#6b7686] leading-relaxed">
                      Fill out the form below and we&apos;ll get back to you within
                      1–2 business days.
                    </p>
                  </div>
                </div>

                {/* Inline error banner (inside the form, above the fields) */}
                {error && (
                  <div
                    ref={errorRef}
                    tabIndex={-1}
                    role="alert"
                    aria-live="assertive"
                    className="mb-6 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3.5 text-[0.86rem] text-red-800 outline-none"
                  >
                    <span className="mt-0.5 shrink-0 text-red-600">
                      <AlertIcon />
                    </span>
                    <div>
                      <p className="font-bold mb-0.5">Message not sent</p>
                      <p className="leading-relaxed">{error}</p>
                    </div>
                  </div>
                )}

                <div className="grid sm:grid-cols-2 gap-5">
                  <div>
                    <label className={labelCls} htmlFor="fullName">
                      Full Name <span className="text-[#0b4da2]">*</span>
                    </label>
                    <input
                      id="fullName"
                      name="fullName"
                      required
                      placeholder="e.g. Ekah Robert Ekah"
                      className={inputCls}
                      disabled={submitting}
                      autoComplete="name"
                    />
                  </div>

                  <div>
                    <label className={labelCls} htmlFor="email">
                      Email Address <span className="text-[#0b4da2]">*</span>
                    </label>
                    <input
                      id="email"
                      type="email"
                      name="email"
                      required
                      placeholder="you@example.com"
                      className={inputCls}
                      disabled={submitting}
                      autoComplete="email"
                    />
                  </div>

                  <div>
                    <label className={labelCls} htmlFor="phone">
                      Phone Number
                    </label>
                    <input
                      id="phone"
                      type="tel"
                      name="phone"
                      placeholder="+237 ..."
                      className={inputCls}
                      disabled={submitting}
                      autoComplete="tel"
                    />
                  </div>

                  <div>
                    <label className={labelCls} htmlFor="subject">
                      Subject <span className="text-[#0b4da2]">*</span>
                    </label>
                    <div className="relative">
                      <select
                        id="subject"
                        name="subject"
                        required
                        defaultValue=""
                        className={`${inputCls} appearance-none pr-10 cursor-pointer`}
                        disabled={submitting}
                      >
                        <option value="" disabled>
                          Select a subject
                        </option>
                        {subjects.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                      <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-[#8892a3]">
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
                      </span>
                    </div>
                  </div>

                  <div className="sm:col-span-2">
                    <label className={labelCls} htmlFor="message">
                      Message <span className="text-[#0b4da2]">*</span>
                    </label>
                    <textarea
                      id="message"
                      name="message"
                      rows={6}
                      required
                      placeholder="Tell us how we can help..."
                      className={`${inputCls} resize-y min-h-[160px]`}
                      disabled={submitting}
                    />
                  </div>
                </div>

                {/* Submit */}
                <div className="mt-8 flex flex-wrap items-center gap-4">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center gap-2 bg-[#0b4da2] text-white font-bold text-[0.9rem] px-8 py-4 rounded-full border-none cursor-pointer shadow-[0_8px_20px_rgba(11,77,162,0.25)] transition-all duration-200 hover:bg-[#083b7c] hover:-translate-y-0.5 hover:shadow-[0_12px_28px_rgba(11,77,162,0.35)] disabled:opacity-60 disabled:cursor-not-allowed disabled:translate-y-0"
                  >
                    {submitting && <SpinnerIcon />}
                    {submitting ? "Sending..." : "Send Message"}
                    {!submitting && <ArrowRightIcon />}
                  </button>
                  <p className="text-[0.75rem] text-[#8892a3]">
                    We respect your privacy. Your details are never shared.
                  </p>
                </div>
              </form>

              {/* Response time strip */}
              <div className="mt-6 grid sm:grid-cols-3 gap-3">
                {[
                  { label: "Response time", value: "1–2 business days" },
                  { label: "Languages", value: "English & French" },
                  { label: "Availability", value: "Mon – Fri" },
                ].map((item, i) => (
                  <div
                    key={i}
                    className="bg-[#f7f9fc] border border-[#e6e9ef] rounded-xl p-4"
                  >
                    <div className="text-[0.68rem] font-bold uppercase tracking-[0.12em] text-[#8892a3] mb-1">
                      {item.label}
                    </div>
                    <div className="text-[0.85rem] font-bold text-[#1a1a1a]">
                      {item.value}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================= MAP ================= */}
      <section className="relative bg-[#f7f9fc] py-16 md:py-20">
        <div className="max-w-[1280px] mx-auto px-6 md:px-10">
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-8">
            <div>
              <span className="inline-block text-[0.7rem] font-bold uppercase tracking-[0.22em] text-[#0b4da2] mb-3">
                <span className="inline-block w-8 h-[2px] bg-[#0b4da2] align-middle mr-3" />
                Find Us
              </span>
              <h2 className="text-2xl md:text-[1.85rem] font-extrabold text-[#1a1a1a] tracking-tight leading-tight">
                We&apos;re based in Obili, Yaoundé.
              </h2>
            </div>
            <a
              href="https://www.google.com/maps/search/Obili+Yaoundé+Cameroon"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-[#0b4da2] font-bold text-[0.84rem] no-underline border border-[#0b4da2]/25 rounded-full px-4 py-2 transition-all duration-200 hover:bg-[#0b4da2] hover:text-white hover:border-[#0b4da2] shrink-0"
            >
              Get Directions
              <ArrowRightIcon />
            </a>
          </div>

          <div className="relative rounded-2xl overflow-hidden border border-[#e6e9ef] shadow-[0_12px_32px_rgba(11,77,162,0.10)] bg-white">
            <iframe
              title="APEE Cameroon Location — Obili, Yaoundé"
              src="https://www.google.com/maps?q=Obili,+Yaound%C3%A9,+Cameroon&output=embed"
              width="100%"
              height="420"
              style={{ border: 0 }}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="w-full block"
            />
          </div>
        </div>
      </section>

      {/* ================= QUICK LINKS ================= */}
      <section className="py-16 md:py-24">
        <div className="max-w-[1280px] mx-auto px-6 md:px-10">
          <div className="max-w-2xl mx-auto text-center mb-10 md:mb-12">
            <span className="inline-block text-[0.7rem] font-bold uppercase tracking-[0.22em] text-[#0b4da2] mb-3">
              <span className="inline-block w-8 h-[2px] bg-[#0b4da2] align-middle mr-3" />
              Faster Ways to Get Answers
            </span>
            <h2 className="text-2xl md:text-3xl lg:text-[2rem] font-extrabold text-[#1a1a1a] tracking-tight leading-tight">
              Looking for something specific?
            </h2>
            <p className="mt-3 text-[0.94rem] text-[#6b7686] leading-relaxed">
              Skip the form — many questions are already answered on these
              pages.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              {
                title: "FAQs",
                text: "Common questions about APEE, our programs, and volunteering.",
                href: "/about/faqs",
              },
              {
                title: "Partner With Us",
                text: "Explore partnership types and how to start a conversation.",
                href: "/get-involved/partner",
              },
              {
                title: "Volunteer",
                text: "Flexible opportunities for ages 18–35, open year-round.",
                href: "/get-involved/volunteer",
              },
              {
                title: "Fellowship",
                text: "Apply to the 5-week Peace Ambassadors Fellowship program.",
                href: "/internship/apply/fellowship",
              },
            ].map((item, i) => (
              <Link
                key={i}
                href={item.href}
                className="group flex flex-col bg-white rounded-2xl p-6 border border-[#e6e9ef] transition-all duration-300 hover:shadow-[0_16px_36px_rgba(11,77,162,0.14)] hover:-translate-y-1.5 hover:border-[#0b4da2]/25 no-underline"
              >
                <h3 className="text-[0.98rem] font-extrabold text-[#1a1a1a] mb-2.5 tracking-tight group-hover:text-[#0b4da2] transition-colors duration-200">
                  {item.title}
                </h3>
                <p className="text-[0.84rem] text-[#6b7686] leading-relaxed mb-4 flex-1">
                  {item.text}
                </p>
                <span className="inline-flex items-center gap-2 text-[#0b4da2] font-bold text-[0.8rem] transition-all duration-200 group-hover:gap-2.5">
                  Learn More
                  <ArrowRightIcon />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ================= CTA ================= */}
      <PageCTA
        eyebrow="Support Our Work"
        title="Every conversation moves us forward."
        description="Whether you're reaching out to partner, volunteer, or simply learn more — thank you for caring about peace in Cameroon."
        buttons={[
          {
            label: "Partner With Us",
            href: "/get-involved/partner",
            variant: "primary",
          },
          { label: "Support Us", href: "/donate", variant: "secondary" },
        ]}
      />

      {/* Keyframe used by the success card */}
      <style jsx global>{`
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(12px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        @media (prefers-reduced-motion: reduce) {
          .animate-\\[fadeInUp_0\\.5s_ease-out\\] {
            animation: none !important;
          }
        }
      `}</style>
    </div>
  );
}
