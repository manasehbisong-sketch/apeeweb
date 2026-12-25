"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Users, Sparkles, CheckCircle2 } from "lucide-react";
import { fieldPhoto } from "@/lib/field-photos";

export default function FinalCTA() {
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
      { threshold: 0.1 },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="apee-final-cta relative w-full min-h-[600px] md:min-h-[700px] overflow-hidden bg-[#0b4da2]"
      aria-labelledby="final-cta-heading"
    >
      {/* =========================================
          FULL-BLEED BACKGROUND IMAGE
          ========================================= */}
      <div className="absolute inset-0 z-0">
        <Image
          src={fieldPhoto(4).src}
          alt="APEE-Cameroon youth and community activity"
          fill
          sizes="100vw"
          className={`object-cover object-center transition-transform duration-[3000ms] ease-out ${
            started ? "scale-105" : "scale-100"
          }`}
          priority
        />

        {/* Heavy Gradient Overlay for Readability */}
        <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/60 to-black/30" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0b4da2]/80 via-transparent to-transparent" />
      </div>

      {/* =========================================
          MAIN CONTENT (Overlaid on Image)
          ========================================= */}
      <div className="relative z-10 mx-auto flex h-full min-h-[600px] max-w-[1280px] flex-col justify-center px-6 py-20 md:min-h-[700px] md:px-10">
        {/* Content wrapper - constrained width for readability */}
        <div className="max-w-2xl">
          {/* Eyebrow Tag */}
          <div
            className={`mb-8 inline-flex w-fit items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 backdrop-blur-md transition-all duration-700 ${
              started ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
            }`}
          >
            <Sparkles className="h-4 w-4 text-[#8ec1ff]" />
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-white">
              Join the Movement
            </span>
          </div>

          {/* Headline */}
          <h2
            id="final-cta-heading"
            className={`text-4xl font-extrabold leading-[1.05] tracking-tight text-white md:text-5xl lg:text-[4rem] transition-all duration-700 delay-100 ${
              started ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"
            }`}
          >
            Be the change <br className="hidden md:block" /> you want to see{" "}
            <br className="hidden md:block" />
            <span className="text-[#8ec1ff]">in Cameroon.</span>
          </h2>

          {/* Copy */}
          <p
            className={`mt-6 max-w-lg text-base leading-relaxed text-white/85 md:text-lg transition-all duration-700 delay-200 ${
              started ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"
            }`}
          >
            We empower young people and communities to promote peace, human
            rights, and social cohesion. By volunteering with APEE, you become
            part of a movement shaping inclusive dialogue, youth leadership, and
            community-driven solutions.
          </p>

          {/* Action Buttons */}
          <div
            className={`mt-10 flex flex-col gap-4 sm:flex-row sm:items-center transition-all duration-700 delay-300 ${
              started ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"
            }`}
          >
            <Link
              href="/internship-and-fellowship"
              className="group relative inline-flex items-center justify-center gap-3 overflow-hidden rounded-full bg-[#2563eb] px-8 py-4 text-sm font-bold uppercase tracking-wider text-white transition-all duration-300 hover:scale-105 hover:bg-[#1d4ed8] hover:shadow-[0_0_40px_rgba(37,99,235,0.5)]"
            >
              Be a Volunteer
              <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
            </Link>

            <Link
              href="/donate"
              className="inline-flex items-center justify-center rounded-full bg-white/10 border border-white/30 px-8 py-4 text-sm font-bold uppercase tracking-wider text-white backdrop-blur-sm transition-all duration-300 hover:bg-white hover:text-[#0b4da2]"
            >
              Support Us
            </Link>
          </div>
        </div>
      </div>

      {/* =========================================
          FLOATING GLASS CARD (Bottom Right)
          ========================================= */}
      <div
        className={`absolute bottom-12 right-6 z-20 hidden w-72 md:right-10 lg:block transition-all duration-[900ms] delay-500 ease-out ${
          started ? "opacity-100 translate-y-0" : "opacity-0 translate-y-12"
        }`}
      >
        <div className="relative overflow-hidden rounded-3xl border border-white/20 bg-white/10 p-6 shadow-2xl backdrop-blur-xl">
          {/* Inner glow */}
          <div className="absolute -right-8 -top-8 h-24 w-24 rounded-full bg-[#8ec1ff]/20 blur-2xl" />

          <div className="relative z-10">
            <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-white/20">
              <Users className="h-5 w-5 text-white" />
            </div>

            <h3 className="text-xl font-bold text-white">Why volunteer?</h3>

            <div className="my-4 h-px w-full bg-white/10" />

            <ul className="space-y-3">
              {[
                "Gain leadership & public speaking skills",
                "Work directly with communities",
                "Earn a certificate of volunteering",
              ].map((item, i) => (
                <li key={i} className="flex items-start gap-3">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#8ec1ff]" />
                  <span className="text-xs font-medium leading-snug text-white/90">
                    {item}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
