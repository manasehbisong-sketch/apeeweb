"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { fieldPhoto } from "@/lib/field-photos";

const CONTENT = {
  eyebrow: "Know about our impact",
  title: "Fostering the Gateway to Peace Across Cameroon",
  kicker: "Youth-led since 2022",
  paragraphs: [
    "Cameroon faces rising levels of school-based violence, youth radicalization, and social exclusion. Schools, families, and communities are on the front line — and traditional approaches are not keeping pace with the scale of the problem.",
    "APEE-Cameroon was founded in Yaoundé in 2022 by young leaders, teachers, and graduates of IRIC to answer that gap directly. Through school-based Peace Clubs, campaigns against violence, public speaking training, and the celebration of international days, we reach young people where they already are — in classrooms, communities, and campuses across the country.",
  ],
  image: fieldPhoto(3).src,
  cta: { label: "See our full impact", href: "/about/what-we-do" },
};

export default function KnowAboutImpact() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [started, setStarted] = useState(false);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setStarted(true);
          obs.disconnect();
        }
      },
      { threshold: 0.15, rootMargin: "0px 0px -80px 0px" },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="apee-story relative w-full overflow-hidden bg-[#faf8f3] py-16 md:py-24"
      aria-labelledby="impact-heading"
    >
      {/* Top accent line */}
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#0b4da2]/20 to-transparent" />

      <div className="mx-auto max-w-[1280px] px-6 md:px-10">
        <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-[1fr_1.15fr] lg:gap-16">
          {/* ---------- Left: Image with layered framing ---------- */}
          <div
            className={`relative order-2 lg:order-1 transition-all duration-[900ms] ease-out ${
              started ? "opacity-100 translate-x-0" : "opacity-0 -translate-x-6"
            }`}
          >
            <div className="relative">
              {/* Accent square behind the image */}
              <div
                className="absolute -left-4 -top-4 h-full w-full rounded-2xl border-2 border-[#0b4da2]/30"
                aria-hidden
              />
              {/* Small accent block */}
              <div
                className="absolute -bottom-6 -right-6 h-24 w-24 rounded-xl bg-[#0b4da2]/10"
                aria-hidden
              />

              <div className="apee-story-photo relative aspect-[4/5] overflow-hidden rounded-2xl shadow-[0_20px_60px_-20px_rgba(11,77,162,0.35)]">
                <Image
                  src={CONTENT.image}
                  alt="APEE-Cameroon youth and community activity"
                  fill
                  sizes="(max-width: 1024px) 100vw, 45vw"
                  className="object-cover transition-transform duration-[1400ms] ease-out hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/10 to-transparent" />
              </div>

              {/* Floating pill badge */}
              <div className="absolute -bottom-5 right-4 flex items-center gap-2 rounded-full bg-[#0b4da2] px-4 py-2 shadow-lg">
                <span className="h-1.5 w-1.5 rounded-full bg-[#8ec1ff]" />
                <span className="text-[11px] font-bold uppercase tracking-wider text-white">
                  {CONTENT.kicker}
                </span>
              </div>
            </div>
          </div>

          {/* ---------- Right: Text ---------- */}
          <div className="order-1 lg:order-2">
            {/* Eyebrow */}
            <p
              className={`inline-block text-[0.7rem] md:text-[0.78rem] font-bold uppercase tracking-[0.22em] text-[#0b4da2] mb-4 transition-all duration-700 ${
                started
                  ? "opacity-100 translate-y-0"
                  : "opacity-0 translate-y-4"
              }`}
            >
              <span className="inline-block w-8 h-[2px] bg-[#0b4da2] align-middle mr-3" />
              {CONTENT.eyebrow}
            </p>

            {/* Title */}
            <h2
              id="impact-heading"
              className={`text-2xl font-extrabold leading-[1.15] tracking-tight text-[#1a1a1a] md:text-3xl lg:text-[2.35rem] transition-all duration-700 delay-100 ${
                started
                  ? "opacity-100 translate-y-0"
                  : "opacity-0 translate-y-6"
              }`}
            >
              {CONTENT.title}
            </h2>

            {/* Divider */}
            <div
              className={`mt-6 h-[3px] w-16 rounded-full bg-[#0b4da2] transition-all duration-700 delay-200 ${
                started ? "opacity-100 scale-x-100" : "opacity-0 scale-x-0"
              }`}
              style={{ transformOrigin: "left" }}
            />

            {/* Paragraphs */}
            <div className="mt-6 space-y-4">
              {CONTENT.paragraphs.map((p, i) => (
                <p
                  key={i}
                  className={`text-[0.95rem] md:text-base leading-[1.75] text-[#4a5563] transition-all duration-700 ${
                    started
                      ? "opacity-100 translate-y-0"
                      : "opacity-0 translate-y-4"
                  }`}
                  style={{ transitionDelay: `${300 + i * 100}ms` }}
                >
                  {p}
                </p>
              ))}
            </div>

            {/* CTA */}
            <div
              className={`mt-8 transition-all duration-700 delay-600 ${
                started
                  ? "opacity-100 translate-y-0"
                  : "opacity-0 translate-y-4"
              }`}
            >
              <Link
                href={CONTENT.cta.href}
                className="group inline-flex items-center gap-2 text-[#0b4da2] font-bold text-sm no-underline transition-all duration-200 hover:gap-3"
              >
                {CONTENT.cta.label}
                <span className="grid place-items-center w-7 h-7 rounded-full bg-[#0b4da2] text-white transition-all duration-300 group-hover:rotate-[-45deg] group-hover:scale-110">
                  <ArrowRight className="h-3.5 w-3.5" strokeWidth={2.6} />
                </span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
