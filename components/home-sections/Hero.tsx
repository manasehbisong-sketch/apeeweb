"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import Link from "next/link";
import { Pause, Play } from "lucide-react";
import type { HeroSlide } from "@/lib/types/home";

const SLIDE_DURATION = 6000;

const ArrowRightIcon = () => (
  <svg
    width="16"
    height="16"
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

export default function Hero({ slides }: { slides: HeroSlide[] }) {
  const [current, setCurrent] = useState(0);
  const [paused, setPaused] = useState(true);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const [progressKey, setProgressKey] = useState(0);

  const goTo = useCallback(
    (index: number) => {
      if (slides.length === 0) return;
      setCurrent(((index % slides.length) + slides.length) % slides.length);
      setProgressKey((k) => k + 1);
    },
    [slides.length],
  );

  const next = useCallback(() => {
    if (slides.length === 0) return;
    setCurrent((c) => (c + 1) % slides.length);
    setProgressKey((k) => k + 1);
  }, [slides.length]);

  useEffect(() => {
    if (paused || slides.length < 2) return;
    timerRef.current = setTimeout(next, SLIDE_DURATION);
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [current, paused, next, slides.length]);

  if (slides.length === 0) return null;

  return (
    <section
      className="apee-hero relative w-full h-[calc(100vh-130px)] min-h-[520px] max-h-[820px] overflow-hidden bg-[#0b4da2]"
      aria-roledescription="carousel"
    >
      {slides.map((slide, i) => {
        const isActive = i === current;
        return (
          <div
            key={slide.id}
            className={`absolute inset-0 transition-opacity duration-[1400ms] ease-[cubic-bezier(0.4,0,0.2,1)] ${
              isActive
                ? "opacity-100 z-[2]"
                : "opacity-0 z-[1] pointer-events-none"
            }`}
            aria-hidden={!isActive}
          >
            <div
              className="absolute inset-0 bg-cover bg-center will-change-transform"
              style={{
                backgroundImage: `url(${slide.image})`,
                transform: isActive ? "scale(1.08)" : "scale(1)",
                transition: "transform 8000ms ease-out",
              }}
            />

            <div className="apee-hero-overlay absolute inset-0 bg-gradient-to-r from-black/85 via-black/55 to-black/25" />
            <div className="apee-hero-shade absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />

            <div className="relative z-10 h-full max-w-[1280px] mx-auto px-6 md:px-10 flex items-center">
              <div className="max-w-2xl text-white">
                {slide.eyebrow && (
                  <p
                    className={`inline-block text-[0.72rem] md:text-[0.78rem] font-bold uppercase tracking-[0.22em] text-[#8ec1ff] mb-4 md:mb-5 transition-all duration-[900ms] ease-out ${
                      isActive
                        ? "opacity-100 translate-y-0 delay-200"
                        : "opacity-0 translate-y-6"
                    }`}
                  >
                    <span className="inline-block w-8 h-[2px] bg-[#8ec1ff] align-middle mr-3" />
                    {slide.eyebrow}
                  </p>
                )}

                <h1
                  className={`text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-extrabold leading-[1.08] tracking-tight mb-5 md:mb-6 transition-all duration-[900ms] ease-out ${
                    isActive
                      ? "opacity-100 translate-y-0 delay-[350ms]"
                      : "opacity-0 translate-y-8"
                  }`}
                >
                  {slide.title}
                </h1>

                {slide.description && (
                  <p
                    className={`text-base md:text-lg text-white/85 leading-relaxed max-w-xl mb-8 md:mb-10 transition-all duration-[900ms] ease-out ${
                      isActive
                        ? "opacity-100 translate-y-0 delay-500"
                        : "opacity-0 translate-y-6"
                    }`}
                  >
                    {slide.description}
                  </p>
                )}

                <div
                  className={`flex flex-wrap gap-3 md:gap-4 transition-all duration-[900ms] ease-out ${
                    isActive
                      ? "opacity-100 translate-y-0 delay-[650ms]"
                      : "opacity-0 translate-y-6"
                  }`}
                >
                  {slide.cta_label && (
                    <Link
                      href={slide.cta_href}
                      className="inline-flex items-center gap-2 bg-white text-[#0b4da2] font-bold text-sm px-6 py-3.5 rounded-full no-underline shadow-[0_8px_24px_rgba(0,0,0,0.25)] transition-all duration-200 hover:bg-[#e8f0fb] hover:-translate-y-0.5 hover:shadow-[0_12px_28px_rgba(0,0,0,0.35)]"
                    >
                      {slide.cta_label}
                      <ArrowRightIcon />
                    </Link>
                  )}
                  {slide.cta_secondary_label && slide.cta_secondary_href && (
                    <Link
                      href={slide.cta_secondary_href}
                      className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm border border-white/40 text-white font-semibold text-sm px-6 py-3.5 rounded-full no-underline transition-all duration-200 hover:bg-white/20 hover:-translate-y-0.5"
                    >
                      {slide.cta_secondary_label}
                    </Link>
                  )}
                </div>
              </div>
            </div>
          </div>
        );
      })}

      {/* Desktop vertical dots */}
      <div className="hidden md:flex absolute left-6 lg:left-10 top-1/2 -translate-y-1/2 z-30 flex-col items-center gap-6">
        <div
          className="absolute left-1/2 top-0 bottom-0 w-px bg-white/15 -translate-x-1/2"
          aria-hidden
        />
        {slides.map((slide, i) => {
          const isActive = i === current;
          const isPast = i < current;
          return (
            <button
              key={slide.id}
              onClick={() => goTo(i)}
              aria-label={`Go to slide ${i + 1}`}
              aria-current={isActive}
              className="relative group grid place-items-center w-8 h-8 bg-transparent border-none cursor-pointer z-10"
            >
              {isActive && (
                <svg
                  key={progressKey}
                  className="absolute inset-0 w-8 h-8 -rotate-90"
                  viewBox="0 0 32 32"
                  aria-hidden
                >
                  <circle
                    cx="16"
                    cy="16"
                    r="13"
                    fill="none"
                    stroke="rgba(255,255,255,0.2)"
                    strokeWidth="2"
                  />
                  <circle
                    cx="16"
                    cy="16"
                    r="13"
                    fill="none"
                    stroke="#8ec1ff"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeDasharray="81.68"
                    strokeDashoffset="81.68"
                    style={{
                      animation: paused
                        ? "none"
                        : `ring-fill ${SLIDE_DURATION}ms linear forwards`,
                    }}
                  />
                </svg>
              )}
              <span
                className={`block rounded-full transition-all duration-500 ease-out ${
                  isActive
                    ? "w-3 h-3 bg-white shadow-[0_0_0_4px_rgba(255,255,255,0.15)]"
                    : isPast
                      ? "w-2 h-2 bg-white/70 group-hover:bg-white"
                      : "w-2 h-2 bg-white/40 group-hover:bg-white/80"
                }`}
              />
              <span className="absolute left-full ml-3 whitespace-nowrap text-[0.7rem] font-semibold uppercase tracking-wider text-white opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300 pointer-events-none">
                {slide.eyebrow}
              </span>
            </button>
          );
        })}
      </div>

      <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-black/40 to-transparent z-20 pointer-events-none" />

      {slides.length > 1 && (
        <button
          type="button"
          className="apee-hero-control absolute bottom-6 right-6 z-30 inline-flex items-center gap-2 px-3.5 py-2.5 text-xs font-semibold text-white"
          onClick={() => setPaused((value) => !value)}
          aria-label={paused ? "Play slideshow" : "Pause slideshow"}
          aria-pressed={!paused}
        >
          {paused ? (
            <Play className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <Pause className="h-3.5 w-3.5" aria-hidden="true" />
          )}
          {paused ? "Play slides" : "Pause slides"}
        </button>
      )}

      <style jsx global>{`
        @keyframes ring-fill {
          from {
            stroke-dashoffset: 81.68;
          }
          to {
            stroke-dashoffset: 0;
          }
        }
      `}</style>
    </section>
  );
}
