"use client";

import { useState } from "react";
import Image from "next/image";
import type { Partner } from "@/lib/types/home";

function PartnerLogoItem({ partner }: { partner: Partner }) {
  const [isLoaded, setIsLoaded] = useState(false);
  if (!partner.logo_url) return null;

  return (
    <div
      className="relative flex h-20 w-full items-center justify-center transition-transform duration-500 hover:scale-110 md:h-28"
      title={partner.name}
    >
      <div
        className={`absolute inset-0 m-auto h-16 w-16 animate-pulse rounded-full bg-slate-200 md:h-24 md:w-24 ${
          isLoaded ? "opacity-0" : "opacity-100"
        }`}
      />
      <div
        className={`relative z-10 h-full w-full transition-opacity duration-300 ${
          isLoaded ? "opacity-100" : "opacity-0"
        }`}
      >
        <Image
          src={partner.logo_url}
          alt={partner.name}
          fill
          sizes="(max-width: 768px) 33vw, 25vw"
          className="object-contain p-2"
          onLoad={() => setIsLoaded(true)}
        />
      </div>
    </div>
  );
}

export default function PartnerLogos({ partners }: { partners: Partner[] }) {
  const partnersWithLogos = partners.filter((partner) => partner.logo_url);
  if (partnersWithLogos.length === 0) return null;

  const duplicatedPartners = [
    ...partnersWithLogos,
    ...partnersWithLogos,
    ...partnersWithLogos,
  ];
  const totalGroups = Math.ceil(duplicatedPartners.length / 3);

  return (
    <section className="apee-partners relative w-full overflow-hidden border-y border-slate-100 bg-white py-16">
      <div className="mx-auto max-w-[1024px] px-6 md:px-10">
        <div className="mb-12 flex flex-col items-center">
          <h2 className="text-3xl font-extrabold tracking-tight text-[#1a1a1a] md:text-4xl">
            Our Partners
          </h2>
          <div className="mt-3 h-1 w-12 rounded-full bg-[#0b4da2]" />
          <p className="mt-4 text-center text-[11px] font-bold uppercase tracking-[0.2em] text-slate-400">
            Trusted by schools, institutes &amp; organizations across Cameroon
          </p>
        </div>

        <div className="relative flex w-full overflow-hidden">
          <div className="pointer-events-none absolute bottom-0 left-0 top-0 z-10 w-16 bg-gradient-to-r from-white to-transparent md:w-24" />
          <div className="pointer-events-none absolute bottom-0 right-0 top-0 z-10 w-16 bg-gradient-to-l from-white to-transparent md:w-24" />

          <div className="flex w-full animate-carousel">
            {Array.from({ length: totalGroups }).map((_, groupIndex) => (
              <div
                key={groupIndex}
                className="grid w-full shrink-0 grid-cols-3 items-center gap-4 px-4 md:gap-12 md:px-12"
              >
                {duplicatedPartners
                  .slice(groupIndex * 3, groupIndex * 3 + 3)
                  .map((partner, index) => (
                    <PartnerLogoItem
                      key={`${partner.id}-${index}`}
                      partner={partner}
                    />
                  ))}
              </div>
            ))}
          </div>
        </div>

        <style jsx global>{`
          @keyframes carousel-slide {
            0%,
            10% {
              transform: translateX(0%);
            }
            33.33%,
            43.33% {
              transform: translateX(-33.3333%);
            }
            66.66%,
            76.66% {
              transform: translateX(-66.6666%);
            }
            100% {
              transform: translateX(-100%);
            }
          }
          .animate-carousel {
            animation: carousel-slide 9s cubic-bezier(0.4, 0, 0.2, 1) infinite;
          }
          .animate-carousel:hover {
            animation-play-state: paused;
          }
        `}</style>
      </div>
    </section>
  );
}
