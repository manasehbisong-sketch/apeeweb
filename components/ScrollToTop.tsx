"use client";

import { useEffect, useState } from "react";

/* ================= ICONS ================= */
const ArrowUpIcon = () => (
  <svg
    width="18"
    height="18"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.6"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <line x1="12" y1="19" x2="12" y2="5" />
    <polyline points="5 12 12 5 19 12" />
  </svg>
);

/* ================= COMPONENT ================= */
export default function ScrollToTop() {
  const [visible, setVisible] = useState(false);
  const [progress, setProgress] = useState(0); // 0 → 1, page scroll progress

  useEffect(() => {
    const handleScroll = () => {
      const scrollTop = window.scrollY;
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(scrollTop / docHeight, 1) : 0;

      setProgress(pct);
      // Show after the user has scrolled past ~300px
      setVisible(scrollTop > 300);
    };

    handleScroll(); // run once on mount
    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleScroll);
    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleScroll);
    };
  }, []);

  const handleClick = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Circle math: r = 22, circumference = 2πr ≈ 138.23
  const R = 22;
  const C = 2 * Math.PI * R;
  const dashOffset = C * (1 - progress);

  return (
    <>
      {/* Glow layers — only when visible */}
      {visible && (
        <>
          {/* Steady halo */}
          <span
            aria-hidden
            className="fixed bottom-6 right-6 z-[998] w-14 h-14 rounded-full pointer-events-none max-[960px]:bottom-5 max-[960px]:right-5 max-[960px]:w-12 max-[960px]:h-12"
            style={{
              background:
                "radial-gradient(circle, rgba(11,77,162,0.35) 0%, rgba(11,77,162,0.15) 45%, transparent 70%)",
              filter: "blur(8px)",
            }}
          />
          {/* Pulsing ring */}
          <span
            aria-hidden
            className="fixed bottom-6 right-6 z-[998] w-14 h-14 rounded-full pointer-events-none max-[960px]:bottom-5 max-[960px]:right-5 max-[960px]:w-12 max-[960px]:h-12"
            style={{
              border: "2px solid rgba(11,77,162,0.35)",
              animation:
                "scroll-top-pulse 2.4s cubic-bezier(0.4,0,0.6,1) infinite",
            }}
          />
        </>
      )}

      {/* Wrapper: keeps button + tooltip anchored together */}
      <div className="fixed bottom-6 right-6 z-[999] group max-[960px]:bottom-5 max-[960px]:right-5">
        {/* ---------- TOOLTIP ---------- */}
        <div
          role="tooltip"
          aria-hidden={!visible}
          className={`absolute right-full top-1/2 -translate-y-1/2 mr-3 whitespace-nowrap pointer-events-none
            transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]
            ${
              visible
                ? "opacity-0 translate-x-2 group-hover:opacity-100 group-hover:translate-x-0"
                : "opacity-0 translate-x-2"
            }
          `}
        >
          <span className="relative inline-flex items-center gap-1.5 bg-[#0b4da2] text-white text-[0.75rem] font-semibold px-3 py-1.5 rounded-lg shadow-[0_6px_18px_rgba(11,77,162,0.35)]">
            Back to top
            {/* Arrow pointing right (to the button) */}
            <span
              aria-hidden
              className="absolute left-full top-1/2 -translate-y-1/2 w-0 h-0 border-y-[5px] border-y-transparent border-l-[6px] border-l-[#0b4da2]"
            />
          </span>
        </div>

        {/* ---------- BUTTON ---------- */}
        <button
          type="button"
          onClick={handleClick}
          aria-label="Scroll back to top"
          className={`relative grid place-items-center w-14 h-14 rounded-full bg-white text-[#0b4da2] border border-[#e6e9ef] cursor-pointer transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-[#0b4da2] hover:text-white hover:-translate-y-1 max-[960px]:w-12 max-[960px]:h-12 ${
            visible
              ? "opacity-100 translate-y-0 scale-100 pointer-events-auto shadow-[0_8px_24px_rgba(11,77,162,0.22),0_0_20px_rgba(11,77,162,0.28),0_0_40px_rgba(11,77,162,0.12)] hover:shadow-[0_12px_32px_rgba(11,77,162,0.35),0_0_28px_rgba(11,77,162,0.5),0_0_56px_rgba(11,77,162,0.22)]"
              : "opacity-0 translate-y-6 scale-90 pointer-events-none shadow-[0_8px_24px_rgba(11,77,162,0.18)]"
          }`}
        >
          {/* Progress ring */}
          <svg
            className="absolute inset-0 w-full h-full -rotate-90 pointer-events-none"
            viewBox="0 0 52 52"
            aria-hidden
          >
            {/* Track */}
            <circle
              cx="26"
              cy="26"
              r={R}
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              className="opacity-15"
            />
            {/* Fill */}
            <circle
              cx="26"
              cy="26"
              r={R}
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeDasharray={C}
              strokeDashoffset={dashOffset}
              style={{
                transition: "stroke-dashoffset 120ms linear",
              }}
            />
          </svg>

          {/* Arrow */}
          <span className="relative z-10 transition-transform duration-300 group-hover:-translate-y-0.5">
            <ArrowUpIcon />
          </span>
        </button>
      </div>

      {/* Pulse keyframes */}
      <style jsx global>{`
        @keyframes scroll-top-pulse {
          0% {
            transform: scale(1);
            opacity: 0.7;
          }
          70% {
            transform: scale(1.55);
            opacity: 0;
          }
          100% {
            transform: scale(1.55);
            opacity: 0;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          @keyframes scroll-top-pulse {
            0%,
            100% {
              transform: scale(1);
              opacity: 0.4;
            }
          }
        }
      `}</style>
    </>
  );
}
