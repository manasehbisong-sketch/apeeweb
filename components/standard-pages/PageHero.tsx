"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

/* ================= TYPES ================= */
type Crumb = { label: string; href?: string };

export type HeroData = {
  image: string;
  eyebrow?: string;
  title: string;
  description?: string;
  breadcrumbs?: Crumb[];
};

/* ================= CONTEXT ================= */
const HeroContext = createContext<{
  hero: HeroData | null;
  setHero: (h: HeroData) => void;
} | null>(null);

export function HeroProvider({ children }: { children: ReactNode }) {
  const [hero, setHero] = useState<HeroData | null>(null);
  return (
    <HeroContext.Provider value={{ hero, setHero }}>
      {children}
    </HeroContext.Provider>
  );
}

/* Pages call this to declare their hero */
export function usePageHero(data: HeroData) {
  const ctx = useContext(HeroContext);
  useEffect(() => {
    ctx?.setHero(data);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify(data)]);
}

/* Layout calls this to read the active hero */
export function useHero() {
  return useContext(HeroContext);
}

/* ================= ICONS ================= */
const ChevronRight = () => (
  <svg
    width="12"
    height="12"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.4"
    strokeLinecap="round"
    strokeLinejoin="round"
    className="opacity-60"
  >
    <polyline points="9 18 15 12 9 6" />
  </svg>
);

const HomeIcon = () => (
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
    <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
    <polyline points="9 22 9 12 15 12 15 22" />
  </svg>
);

/* ================= DETAIL PAGE DETECTION ================= */
/**
 * Detail pages render their own cover hero (image + overlapping card).
 * The global PageHero should NOT render on them, or the page ends up
 * with two heroes stacked — one from the stale context, one from the
 * page itself.
 */
function isDetailPage(pathname: string | null): boolean {
  if (!pathname) return false;

  const segments = pathname.split("/").filter(Boolean);

  // /resources/[kind]/[slug] — 3 segments under /resources
  if (segments[0] === "resources" && segments.length === 3) {
    return true;
  }

  // /projects/[slug] — 2 segments under /projects
  if (segments[0] === "projects" && segments.length === 2) {
    return true;
  }

  return false;
}

/* ================= HERO RENDER ================= */
export function PageHeroRenderer() {
  const ctx = useHero();
  const pathname = usePathname();
  const hero = ctx?.hero;

  // Detail pages handle their own hero — skip the global one.
  if (isDetailPage(pathname)) return null;

  if (!hero) return null;

  return (
    <section
      key={pathname}
      className="apee-page-hero relative w-full min-h-[42vh] md:min-h-[52vh] flex items-center overflow-hidden animate-[heroFadeIn_600ms_ease-out]"
      aria-label={`${hero.title} hero`}
    >
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: `url(${hero.image})` }}
        aria-hidden
      />

      <div className="absolute inset-0 bg-gradient-to-r from-[#0b4da2]/85 via-[#0b4da2]/70 to-[#0b4da2]/55" />
      <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_30%,rgba(0,0,0,0.35)_100%)]" />

      <div className="relative z-10 w-full max-w-[1280px] mx-auto px-6 md:px-10 py-14 md:py-20">
        {hero.breadcrumbs && hero.breadcrumbs.length > 0 && (
          <nav
            aria-label="Breadcrumb"
            className="mb-5 md:mb-6 flex items-center flex-wrap gap-2 text-[0.78rem] md:text-[0.82rem] text-white/85"
          >
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-white/85 hover:text-white no-underline transition-colors duration-200"
            >
              <HomeIcon />
              <span className="font-medium">Home</span>
            </Link>

            {hero.breadcrumbs.map((crumb, i) => (
              <span key={i} className="inline-flex items-center gap-2">
                <ChevronRight />
                {crumb.href ? (
                  <Link
                    href={crumb.href}
                    className="text-white/85 hover:text-white no-underline transition-colors duration-200 font-medium"
                  >
                    {crumb.label}
                  </Link>
                ) : (
                  <span
                    className="text-white font-semibold"
                    aria-current="page"
                  >
                    {crumb.label}
                  </span>
                )}
              </span>
            ))}
          </nav>
        )}

        <div className="max-w-3xl">
          <h1 className="text-3xl sm:text-4xl md:text-[2.6rem] lg:text-[3rem] font-extrabold leading-[1.1] tracking-tight text-white mb-4">
            {hero.title}
          </h1>

          {hero.description && (
            <p className="text-[0.95rem] md:text-[1.02rem] text-white/85 leading-relaxed max-w-2xl">
              {hero.description}
            </p>
          )}
        </div>
      </div>

      <div className="absolute bottom-0 left-0 right-0 h-[3px] bg-gradient-to-r from-[#8ec1ff]/0 via-[#8ec1ff]/70 to-[#8ec1ff]/0" />

      <style jsx global>{`
        @keyframes heroFadeIn {
          from {
            opacity: 0;
            transform: translateY(12px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </section>
  );
}
