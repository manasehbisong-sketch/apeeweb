"use client";

import Link from "next/link";
import Image from "next/image";

/* ================= TYPES ================= */
type CTAButton = {
  label: string;
  href: string;
  /** "primary" = white filled · "secondary" = glass outline */
  variant?: "primary" | "secondary";
};

type PageCTAProps = {
  /** Small uppercase eyebrow above the title. */
  eyebrow?: string;
  /** Main heading. */
  title: string;
  /** Supporting paragraph. */
  description: string;
  /** One or more buttons. If omitted, defaults are used. */
  buttons?: CTAButton[];
  /** Optional background image. Defaults to a community photo. */
  image?: string;
  /** Optional inline eyebrow icon. Pass a JSX element. */
  eyebrowIcon?: React.ReactNode;
};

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

const CompassIcon = () => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.9"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <circle cx="12" cy="12" r="10" />
    <polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76" />
  </svg>
);

/* ================= DEFAULTS ================= */
const DEFAULT_IMAGE =
  "/fieldwork/35.jpeg";

const DEFAULT_BUTTONS: CTAButton[] = [
  {
    label: "Volunteer With Us",
    href: "/get-involved/volunteer",
    variant: "primary",
  },
  { label: "Support Our Work", href: "/donate", variant: "secondary" },
];

/* ================= COMPONENT ================= */
export default function PageCTA({
  eyebrow = "Be Part of the Journey",
  title,
  description,
  buttons = DEFAULT_BUTTONS,
  image = DEFAULT_IMAGE,
  eyebrowIcon,
}: PageCTAProps) {
  return (
    <section className="relative py-16 md:py-24 overflow-hidden">
      {/* Background image */}
      <div className="absolute inset-0">
        <Image src={image} alt="" fill sizes="100vw" className="object-cover" />
        {/* Blue overlay */}
        <div className="absolute inset-0 bg-[#0b4da2]/92" />
        {/* Dot pattern */}
        <div
          className="absolute inset-0 opacity-[0.08]"
          aria-hidden
          style={{
            backgroundImage:
              "radial-gradient(circle at 1px 1px, white 1px, transparent 0)",
            backgroundSize: "28px 28px",
          }}
        />
      </div>

      {/* Content */}
      <div className="relative max-w-[1280px] mx-auto px-6 md:px-10 text-white">
        <div className="max-w-3xl">
          {eyebrow && (
            <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm px-3 py-1.5 rounded-full border border-white/25 mb-5">
              {eyebrowIcon ?? <CompassIcon />}
              <span className="text-[0.72rem] font-bold uppercase tracking-[0.14em] text-white">
                {eyebrow}
              </span>
            </div>
          )}

          <h2 className="text-2xl md:text-3xl lg:text-[2.1rem] font-extrabold tracking-tight leading-tight mb-4">
            {title}
          </h2>
          <p className="text-[0.95rem] text-white/85 leading-relaxed mb-8 max-w-xl">
            {description}
          </p>

          <div className="flex flex-wrap gap-3">
            {buttons.map((btn, i) => {
              const isPrimary = btn.variant !== "secondary";
              return (
                <Link
                  key={i}
                  href={btn.href}
                  className={
                    isPrimary
                      ? "inline-flex items-center gap-2 bg-white text-[#0b4da2] font-bold text-[0.86rem] px-6 py-3.5 rounded-full no-underline shadow-[0_8px_20px_rgba(0,0,0,0.15)] transition-all duration-200 hover:bg-[#e8f0fb] hover:-translate-y-0.5"
                      : "inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm border border-white/40 text-white font-bold text-[0.86rem] px-6 py-3.5 rounded-full no-underline transition-all duration-200 hover:bg-white/20 hover:-translate-y-0.5"
                  }
                >
                  {btn.label}
                  {isPrimary && <ArrowRightIcon />}
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
