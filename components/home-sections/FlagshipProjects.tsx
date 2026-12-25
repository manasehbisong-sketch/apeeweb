"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import type { Program } from "@/lib/types/home";
import { fieldPhoto } from "@/lib/field-photos";

/* ---------- Icons ---------- */
const PinIcon = () => (
  <svg
    width="12"
    height="12"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M21 10c0 7-9 13-9 13S3 17 3 10a9 9 0 0 1 18 0z" />
    <circle cx="12" cy="10" r="3" />
  </svg>
);

const ArrowRightIcon = () => (
  <svg
    width="14"
    height="14"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.6"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <line x1="5" y1="12" x2="19" y2="12" />
    <polyline points="12 5 19 12 12 19" />
  </svg>
);

const StarIcon = () => (
  <svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 2l2.9 6.9 7.4.6-5.6 4.8 1.7 7.2L12 17.8 5.6 21.5 7.3 14.3 1.7 9.5l7.4-.6L12 2z" />
  </svg>
);

/* ============================================================
   Project Card
   ============================================================ */
function ProjectCard({
  program,
  index,
  started,
}: {
  program: Program;
  index: number;
  started: boolean;
}) {
  const href = `/projects/${program.slug}`;
  const image = fieldPhoto(index).src;
  const location = program.location;
  const badge = program.badge ?? program.category ?? "Project";
  const status = program.status;

  return (
    <article
      className={`group relative flex h-full flex-col overflow-hidden rounded-2xl bg-white
        border border-slate-200/60
        shadow-[0_1px_3px_rgba(15,23,42,0.04)]
        transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]
        hover:-translate-y-1.5
        hover:border-[#0b4da2]/40
        hover:shadow-[0_24px_60px_-15px_rgba(11,77,162,0.25)]
        ${started ? "opacity-100 translate-y-0 scale-100" : "opacity-0 translate-y-12 scale-[0.98]"}
      `}
      style={{ transitionDelay: `${index * 150}ms` }}
    >
      {/* ---------- Image ---------- */}
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-100 shrink-0">
        <Image
          src={image}
          alt="APEE-Cameroon youth and community activity"
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          className="object-cover transition-transform duration-[1400ms] cubic-bezier(0.22,1,0.36,1) group-hover:scale-[1.06]"
        />

        {/* Light sweep */}
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          <span className="absolute inset-y-0 -left-1/2 w-1/2 bg-gradient-to-r from-transparent via-white/40 to-transparent -skew-x-12 -translate-x-full group-hover:translate-x-[400%] transition-transform duration-[1100ms] ease-out" />
        </span>

        {/* Dark gradient at bottom */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />

        {/* Badge pill — top left */}
        <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-[0.6rem] font-bold uppercase tracking-[0.1em] text-[#0b4da2] shadow-sm backdrop-blur">
          <StarIcon />
          {badge}
        </span>

        {/* Live status — top right */}
        {status && (
          <span className="absolute right-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-[#16a34a] px-2.5 py-1 text-[0.6rem] font-bold uppercase tracking-[0.1em] text-white shadow-[0_2px_10px_rgba(22,163,74,0.5)]">
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-white opacity-75" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-white" />
            </span>
            {status}
          </span>
        )}

        {/* Location — bottom left */}
        {location && (
          <span className="absolute bottom-3 left-3 inline-flex items-center gap-1 text-[0.7rem] font-semibold text-white drop-shadow-md">
            <PinIcon />
            {location}
          </span>
        )}
      </div>

      {/* ---------- Body ---------- */}
      <div className="flex flex-1 flex-col p-5">
        <h3 className="mb-2 text-[0.95rem] font-bold leading-snug tracking-tight text-slate-900 transition-colors duration-300 group-hover:text-[#0b4da2] line-clamp-2">
          {program.title}
        </h3>

        {program.description && (
          <p className="mb-4 line-clamp-2 text-[0.82rem] leading-relaxed text-slate-500">
            {program.description}
          </p>
        )}

        {/* Divider + CTA */}
        <div className="mt-auto border-t border-slate-100 pt-3">
          <Link
            href={href}
            className="inline-flex items-center gap-2 text-[0.8rem] font-bold text-[#0b4da2] no-underline transition-all duration-300 hover:gap-3"
          >
            Learn more
            <span className="grid h-6 w-6 place-items-center rounded-full bg-[#e8f0fb] text-[#0b4da2] transition-all duration-300 group-hover:rotate-[-45deg] group-hover:bg-[#0b4da2] group-hover:text-white">
              <ArrowRightIcon />
            </span>
          </Link>
        </div>
      </div>

      {/* Inner ring on hover */}
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 rounded-2xl ring-1 ring-inset ring-transparent transition-all duration-500 group-hover:ring-[#0b4da2]/20"
      />
    </article>
  );
}

/* ============================================================
   Main Section
   ============================================================ */
export default function FlagshipProjects({
  programs,
}: {
  programs: Program[];
}) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [started, setStarted] = useState(false);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setStarted(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15, rootMargin: "0px 0px -120px 0px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  if (programs.length === 0) return null;

  return (
    <section
      ref={sectionRef}
      className="apee-projects relative w-full overflow-hidden bg-[#f7f9fc] py-16 md:py-24"
      aria-label="Our ongoing flagship projects"
    >
      {/* Subtle background pattern */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-[0.35]"
        style={{
          backgroundImage:
            "radial-gradient(circle at 1px 1px, rgba(11,77,162,0.06) 1px, transparent 0)",
          backgroundSize: "32px 32px",
        }}
      />

      <div className="relative mx-auto max-w-[1280px] px-6 md:px-10">
        {/* ---------- Header ---------- */}
        <div className="mb-12 flex flex-col gap-6 md:mb-14 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <p className="mb-3 inline-block text-[0.7rem] font-bold uppercase tracking-[0.22em] text-[#0b4da2]">
              <span className="mr-3 inline-block h-[2px] w-8 bg-[#0b4da2] align-middle" />
              Our Work
            </p>
            <h2 className="text-3xl font-extrabold leading-[1.1] tracking-tight text-[#1a1a1a] md:text-4xl">
              Flagship initiatives
              <br />
              <span className="text-[#0b4da2]">shaping communities.</span>
            </h2>
            <p className="mt-4 max-w-lg text-[0.9rem] leading-relaxed text-slate-500">
              Long-term programmes at the heart of our mission — designed with
              communities, for communities.
            </p>
          </div>

          <Link
            href="/projects"
            className="group hidden shrink-0 items-center gap-2 rounded-full border border-[#0b4da2]/25 px-5 py-2.5 text-[0.84rem] font-bold text-[#0b4da2] no-underline transition-all duration-200 hover:border-[#0b4da2] hover:bg-[#0b4da2] hover:text-white md:inline-flex"
          >
            View all projects
            <span className="transition-transform duration-300 group-hover:translate-x-0.5">
              <ArrowRightIcon />
            </span>
          </Link>
        </div>

        {/* ---------- Grid ---------- */}
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3 md:gap-6">
          {programs.map((program, i) => (
            <ProjectCard
              key={program.id}
              program={program}
              index={i}
              started={started}
            />
          ))}
        </div>

        {/* Mobile view all */}
        <div className="mt-10 flex justify-center md:hidden">
          <Link
            href="/projects"
            className="inline-flex items-center gap-2 rounded-full border border-[#0b4da2]/25 px-5 py-2.5 text-[0.84rem] font-bold text-[#0b4da2] no-underline transition-all duration-200 hover:border-[#0b4da2] hover:bg-[#0b4da2] hover:text-white"
          >
            View all projects
            <ArrowRightIcon />
          </Link>
        </div>
      </div>
    </section>
  );
}
