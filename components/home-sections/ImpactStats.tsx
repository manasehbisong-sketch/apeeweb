"use client";

import { useEffect, useRef, useState } from "react";
import type { Stat } from "@/lib/types/home";

type ParsedValue =
  | { kind: "number"; numeric: number; suffix: string }
  | { kind: "text"; raw: string };

const SUFFIX_MULTIPLIERS: Record<string, number> = {
  k: 1_000,
  m: 1_000_000,
  b: 1_000_000_000,
};

function parseValue(raw: string): ParsedValue {
  const trimmed = raw.trim();
  const match = trimmed.match(/^([\d,\.]+)\s*([kKmMbB]?)(.*)$/);
  if (!match) return { kind: "text", raw: trimmed };

  const numericPart = match[1].replace(/[,\.]/g, "");
  const multiplierKey = match[2].toLowerCase();
  const tail = match[3] ?? "";
  const base = parseInt(numericPart, 10);
  if (isNaN(base)) return { kind: "text", raw: trimmed };

  const multiplier = multiplierKey
    ? (SUFFIX_MULTIPLIERS[multiplierKey] ?? 1)
    : 1;
  return { kind: "number", numeric: base * multiplier, suffix: tail };
}

function usePrefersReducedMotion() {
  const [prefers, setPrefers] = useState(false);
  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    setPrefers(query.matches);
    const handler = (e: MediaQueryListEvent) => setPrefers(e.matches);
    query.addEventListener?.("change", handler);
    return () => query.removeEventListener?.("change", handler);
  }, []);
  return prefers;
}

function useCountUp(
  target: number,
  duration = 2000,
  start = false,
  reduceMotion = false,
) {
  const [count, setCount] = useState(0);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    if (!start) return;
    if (reduceMotion || target === 0) {
      setCount(target);
      return;
    }
    const startTime = performance.now();
    const tick = (now: number) => {
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(Math.floor(eased * target));
      if (progress < 1) rafRef.current = requestAnimationFrame(tick);
      else setCount(target);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [target, duration, start, reduceMotion]);

  return count;
}

function StatItem({
  stat,
  index,
  started,
  reduceMotion,
}: {
  stat: Stat;
  index: number;
  started: boolean;
  reduceMotion: boolean;
}) {
  const parsed = parseValue(stat.value);
  const count = useCountUp(
    parsed.kind === "number" ? parsed.numeric : 0,
    2000 + index * 150,
    started,
    reduceMotion,
  );

  return (
    <div
      className={`group relative flex flex-col justify-center p-6 md:p-10 lg:p-14 transition-all duration-[900ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
        reduceMotion || started
          ? "opacity-100 translate-y-0"
          : "opacity-0 translate-y-12"
      }`}
      style={{ transitionDelay: reduceMotion ? "0ms" : `${index * 150}ms` }}
    >
      {/* Hover accent line at bottom */}
      <div className="absolute bottom-0 left-0 h-1 w-0 bg-[#0b4da2] transition-all duration-500 ease-out group-hover:w-full" />

      {/* Number */}
      <div className="mb-3 flex items-baseline gap-1">
        {parsed.kind === "number" ? (
          <>
            <span
              className="text-4xl font-black leading-none tracking-tighter text-[#0b4da2] sm:text-5xl md:text-6xl lg:text-7xl"
              aria-live="polite"
              aria-atomic="true"
            >
              {count.toLocaleString()}
            </span>
            {parsed.suffix && (
              <span className="text-2xl font-black leading-none text-[#0b4da2]/40 sm:text-3xl md:text-4xl lg:text-5xl">
                {parsed.suffix}
              </span>
            )}
          </>
        ) : (
          <span className="text-4xl font-black leading-none tracking-tighter text-[#0b4da2] sm:text-5xl md:text-6xl lg:text-7xl">
            {parsed.raw}
          </span>
        )}
      </div>

      {/* Label */}
      <h3 className="max-w-[160px] text-xs font-bold uppercase tracking-wider text-slate-500 sm:max-w-[200px] md:text-sm lg:text-base">
        {stat.label}
      </h3>
    </div>
  );
}

export default function ImpactStats({ stats }: { stats: Stat[] }) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [started, setStarted] = useState(false);
  const reduceMotion = usePrefersReducedMotion();

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    if (reduceMotion) {
      setStarted(true);
      return;
    }

    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setStarted(true);
          obs.disconnect();
        }
      },
      { threshold: 0.2 },
    );

    obs.observe(el);
    return () => obs.disconnect();
  }, [reduceMotion]);

  if (stats.length === 0) return null;

  /* Grid columns per breakpoint */
  const gridClass =
    stats.length === 1
      ? "grid-cols-1"
      : stats.length === 2
        ? "grid-cols-2"
        : stats.length === 3
          ? "grid-cols-2 md:grid-cols-3"
          : "grid-cols-2 md:grid-cols-3 lg:grid-cols-4";

  return (
    <section
      ref={sectionRef}
      className="apee-stats relative w-full overflow-hidden bg-white py-12 md:py-20"
      aria-label="Our impact in numbers"
    >
      {/* Background Texture - Dot Grid */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.02]"
        style={{
          backgroundImage: "radial-gradient(#0b4da2 1px, transparent 1px)",
          backgroundSize: "32px 32px",
        }}
      />

      <div className="relative mx-auto max-w-[1280px] px-4 sm:px-6 md:px-10">
        <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-[0_8px_30px_rgb(0,0,0,0.04)] md:rounded-[2rem]">
          <div className={`grid ${gridClass}`}>
            {stats.map((stat, i) => (
              <div
                key={stat.id}
                className="relative border-slate-100 border-b border-r [&:nth-child(2n)]:border-r-0 md:[&:nth-child(2n)]:border-r md:[&:nth-child(3n)]:border-r-0 lg:[&:nth-child(3n)]:border-r lg:[&:nth-child(4n)]:border-r-0 [&:last-child]:border-b-0"
              >
                <StatItem
                  stat={stat}
                  index={i}
                  started={started}
                  reduceMotion={reduceMotion}
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
