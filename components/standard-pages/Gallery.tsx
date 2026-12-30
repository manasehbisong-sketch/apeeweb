"use client";

import { useEffect, useState, useCallback, useMemo } from "react";
import Image from "next/image";
import { usePageHero } from "@/components/standard-pages/PageHero";
import PageCTA from "@/components/standard-pages/PageCTA";

/* ================= ICONS ================= */
const CloseIcon = () => (
  <svg
    width="22"
    height="22"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.4"
    strokeLinecap="round"
  >
    <line x1="6" y1="6" x2="18" y2="18" />
    <line x1="18" y1="6" x2="6" y2="18" />
  </svg>
);
const ZoomIcon = () => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <circle cx="11" cy="11" r="8" />
    <line x1="21" y1="21" x2="16.65" y2="16.65" />
    <line x1="11" y1="8" x2="11" y2="14" />
    <line x1="8" y1="11" x2="14" y2="11" />
  </svg>
);
const ChevronLeftIcon = () => (
  <svg
    width="22"
    height="22"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.4"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <polyline points="15 18 9 12 15 6" />
  </svg>
);
const ChevronRightIcon = () => (
  <svg
    width="22"
    height="22"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.4"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <polyline points="9 18 15 12 9 6" />
  </svg>
);

/* ================= TYPES ================= */
// Matches the public.gallery table shape:
// id, src, alt, caption, category, aspect, display_order, published
export type GalleryImage = {
  id: string;
  src: string;
  alt: string;
  caption: string | null;
  category: string;
  aspect: number;
};

/* ================= PINTEREST GRID ================= */
function usePinterestColumns(images: GalleryImage[], columnCount: number) {
  return useMemo(() => {
    const cols: GalleryImage[][] = Array.from(
      { length: columnCount },
      () => [],
    );
    const heights = new Array(columnCount).fill(0);

    for (const img of images) {
      let shortest = 0;
      for (let i = 1; i < columnCount; i++) {
        if (heights[i] < heights[shortest]) shortest = i;
      }
      cols[shortest].push(img);
      heights[shortest] += 1 / (img.aspect || 1);
    }
    return cols;
  }, [images, columnCount]);
}

function useColumnCount() {
  const [count, setCount] = useState(2);
  useEffect(() => {
    const compute = () => {
      const w = window.innerWidth;
      if (w < 640) setCount(2);
      else if (w < 1024) setCount(3);
      else if (w < 1280) setCount(4);
      else setCount(5);
    };
    compute();
    window.addEventListener("resize", compute);
    return () => window.removeEventListener("resize", compute);
  }, []);
  return count;
}

/* ================= LIGHTBOX ================= */
function Lightbox({
  images,
  index,
  onClose,
  onPrev,
  onNext,
}: {
  images: GalleryImage[];
  index: number;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
}) {
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft") onPrev();
      if (e.key === "ArrowRight") onNext();
    };
    window.addEventListener("keydown", handleKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", handleKey);
      document.body.style.overflow = "";
    };
  }, [onClose, onPrev, onNext]);

  const current = images[index];
  if (!current) return null;

  return (
    <div
      className="apee-gallery-lightbox fixed inset-0 z-[2000] bg-black/95 backdrop-blur-sm flex items-center justify-center p-4 md:p-8"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Image viewer"
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="Close image viewer"
        className="absolute top-4 right-4 md:top-6 md:right-6 grid place-items-center w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors duration-200 z-10"
      >
        <CloseIcon />
      </button>
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onPrev();
        }}
        aria-label="Previous photo"
        className="absolute left-2 md:left-6 top-1/2 -translate-y-1/2 grid place-items-center w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors duration-200 z-10"
      >
        <ChevronLeftIcon />
      </button>
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onNext();
        }}
        aria-label="Next photo"
        className="absolute right-2 md:right-6 top-1/2 -translate-y-1/2 grid place-items-center w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors duration-200 z-10"
      >
        <ChevronRightIcon />
      </button>
      <div
        className="relative max-w-[1100px] w-full max-h-[85vh] flex flex-col items-center"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative w-full flex-1 min-h-0">
          <Image
            src={current.src}
            alt={current.alt}
            width={1600}
            height={Math.round(1600 / (current.aspect || 1))}
            className="w-full h-auto max-h-[75vh] object-contain rounded-lg"
            priority
          />
        </div>
        <div className="mt-4 text-center max-w-2xl">
          {current.category && (
            <div className="text-[0.7rem] font-bold uppercase tracking-[0.16em] text-[#8ec1ff] mb-1">
              {current.category}
            </div>
          )}
          {current.caption && (
            <div className="text-white text-[0.95rem] font-medium leading-snug">
              {current.caption}
            </div>
          )}
          <div className="mt-2 text-white/50 text-[0.72rem] font-medium tabular-nums">
            {index + 1} / {images.length}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ================= PAGE ================= */
export default function Gallery({ images }: { images: GalleryImage[] }) {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  usePageHero({
    image: "/fieldwork/01.jpeg", // see note below — make this DB-driven if you want zero hardcoded assets
    eyebrow: "About",
    title: "Photo Gallery",
    description:
      "Moments from our campaigns, peace clubs, and community activities across Cameroon.",
    breadcrumbs: [
      { label: "About", href: "/about" },
      { label: "Photo Gallery" },
    ],
  });

  const columnCount = useColumnCount();
  const columns = usePinterestColumns(images, columnCount);

  const indexOf = useMemo(() => {
    const map = new Map<GalleryImage, number>();
    images.forEach((img, i) => map.set(img, i));
    return map;
  }, [images]);

  const openLightbox = useCallback((i: number) => setLightboxIndex(i), []);
  const closeLightbox = useCallback(() => setLightboxIndex(null), []);
  const nextImage = useCallback(() => {
    setLightboxIndex((i) => (i === null ? null : (i + 1) % images.length));
  }, [images.length]);
  const prevImage = useCallback(() => {
    setLightboxIndex((i) =>
      i === null ? null : (i - 1 + images.length) % images.length,
    );
  }, [images.length]);

  return (
    <div className="apee-gallery bg-white">
      <section className="apee-gallery-board relative py-14 md:py-20">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 md:px-10">
          <div className="mb-8 flex items-end justify-between gap-4 md:mb-12">
            <div>
              <p className="apee-eyebrow mb-2">From the field</p>
              <h2 className="text-2xl font-semibold text-[#142c43] md:text-3xl">
                APEE in action
              </h2>
            </div>
            <p className="shrink-0 text-sm font-medium text-slate-500">
              {images.length} photographs
            </p>
          </div>

          {images.length === 0 ? (
            <div className="apee-gallery-empty text-center py-16 text-[#8892a3] text-[0.9rem] font-medium">
              No photos in this category yet.
            </div>
          ) : (
            <div
              className="apee-gallery-grid gap-3 md:gap-5 items-start"
              style={{
                display: "grid",
                gridTemplateColumns: `repeat(${columnCount}, minmax(0, 1fr))`,
              }}
            >
              {columns.map((col, colIdx) => (
                <div
                  key={colIdx}
                  className="apee-gallery-column flex flex-col gap-3 md:gap-5"
                >
                  {col.map((img) => {
                    const i = indexOf.get(img) ?? 0;
                    return (
                      <button
                        type="button"
                        key={img.id}
                        onClick={() => openLightbox(i)}
                        className="apee-gallery-pin group relative w-full block overflow-hidden rounded-2xl border border-[#e6e9ef] shadow-[0_2px_12px_rgba(11,77,162,0.06)] hover:shadow-[0_16px_36px_rgba(11,77,162,0.18)] transition-all duration-300 hover:-translate-y-0.5 text-left"
                        aria-label={`View photo ${i + 1}: ${img.alt}`}
                        style={{ aspectRatio: `${img.aspect || 1}` }}
                      >
                        <Image
                          src={img.src}
                          alt={img.alt}
                          fill
                          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, (max-width: 1280px) 25vw, 20vw"
                          className="apee-gallery-pin-image object-cover transition-transform duration-[900ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.06]"
                        />
                        <div className="apee-gallery-pin-overlay absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                        <div className="apee-gallery-zoom absolute top-3 right-3 grid place-items-center w-8 h-8 rounded-full bg-white/95 text-[#0b4da2] opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300">
                          <ZoomIcon />
                        </div>
                        <div className="apee-gallery-pin-caption absolute bottom-0 left-0 right-0 p-3 md:p-5 text-white translate-y-2 group-hover:translate-y-0 opacity-0 group-hover:opacity-100 transition-all duration-300">
                          {img.category && (
                            <div className="apee-gallery-pin-category text-[0.6rem] md:text-[0.64rem] font-bold uppercase tracking-[0.14em] text-[#8ec1ff] mb-1 md:mb-1.5">
                              {img.category}
                            </div>
                          )}
                          {img.caption && (
                            <div className="text-[0.78rem] md:text-[0.86rem] font-semibold leading-snug line-clamp-2">
                              {img.caption}
                            </div>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      <PageCTA
        eyebrow="Capture the Moment"
        title="Want to be part of the next chapter?"
        description="Join our campaigns, peace clubs, or volunteer team — and help us create more moments worth capturing across Cameroon."
        buttons={[
          {
            label: "Volunteer With Us",
            href: "/get-involved/volunteer",
            variant: "primary",
          },
          {
            label: "See Our Projects",
            href: "/projects",
            variant: "secondary",
          },
        ]}
      />

      {lightboxIndex !== null && (
        <Lightbox
          images={images}
          index={lightboxIndex}
          onClose={closeLightbox}
          onPrev={prevImage}
          onNext={nextImage}
        />
      )}
    </div>
  );
}
