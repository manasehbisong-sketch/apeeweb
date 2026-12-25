"use client";

import Image from "next/image";
import Link from "next/link";
import { usePageHero } from "@/components/standard-pages/PageHero";
import PageCTA from "@/components/standard-pages/PageCTA";
import { ExternalLink } from "lucide-react";

export type Partner = {
  id: string;
  name: string;
  short?: string;
  logoUrl?: string;
  websiteUrl?: string;
};

/* Initials helper */
const getInitials = (name: string) => {
  const cleaned = name.replace(/\(.*\)/g, "").trim();
  const words = cleaned.split(/\s+/).filter((w) => w.length > 2);
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[1][0]).toUpperCase();
};

/* Deterministic color for fallback */
const PALETTE = [
  "bg-blue-100 text-blue-700",
  "bg-emerald-100 text-emerald-700",
  "bg-amber-100 text-amber-700",
  "bg-rose-100 text-rose-700",
  "bg-violet-100 text-violet-700",
  "bg-cyan-100 text-cyan-700",
];
const colorFor = (name: string) => {
  let hash = 0;
  for (let i = 0; i < name.length; i++)
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  return PALETTE[Math.abs(hash) % PALETTE.length];
};

/* ================= PARTNER LOGO CARD ================= */
function PartnerCard({ partner }: { partner: Partner }) {
  const hasLink = !!partner.websiteUrl;
  const Wrapper = hasLink ? "a" : "div";
  const wrapperProps = hasLink
    ? { href: partner.websiteUrl, target: "_blank", rel: "noopener noreferrer" }
    : {};

  return (
    <Wrapper
      {...wrapperProps}
      className="group relative flex flex-col items-center justify-center gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#0b4da2]/30 hover:shadow-[0_12px_30px_-10px_rgba(11,77,162,0.15)]"
    >
      {/* External Link Icon */}
      {hasLink && (
        <div className="absolute right-3 top-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          <ExternalLink className="h-4 w-4 text-slate-400 group-hover:text-[#0b4da2]" />
        </div>
      )}

      {/* Logo / Initials */}
      <div className="relative flex h-20 w-full items-center justify-center grayscale transition-all duration-500 group-hover:grayscale-0">
        {partner.logoUrl ? (
          <Image
            src={partner.logoUrl}
            alt={partner.name}
            fill
            sizes="(max-width: 768px) 50vw, 25vw"
            className="object-contain p-2"
          />
        ) : (
          <div
            className={`flex h-16 w-16 items-center justify-center rounded-full text-lg font-bold tracking-tight ${colorFor(
              partner.name,
            )}`}
          >
            {getInitials(partner.name)}
          </div>
        )}
      </div>

      {/* Name & Short */}
      <div className="text-center w-full">
        {partner.short && (
          <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.2em] text-[#0b4da2]">
            {partner.short}
          </p>
        )}
        <h3 className="text-sm font-bold text-slate-800 leading-snug line-clamp-2">
          {partner.name}
        </h3>
      </div>
    </Wrapper>
  );
}

/* ================= MAIN PAGE ================= */
export default function Partners({ partners }: { partners: Partner[] }) {
  usePageHero({
    image:
      "/fieldwork/36.jpeg",
    eyebrow: "About",
    title: "Our Partners",
    description:
      "Schools, institutes, and organizations working alongside APEE to build a peaceful, empowered Cameroon.",
    breadcrumbs: [{ label: "About", href: "/about" }, { label: "Partners" }],
  });

  if (partners.length === 0) {
    return (
      <div className="bg-white">
        <section className="py-24 text-center text-slate-500 text-sm font-medium">
          Partner information coming soon.
        </section>
        <PageCTA
          eyebrow="Let's Work Together"
          title="Ready to partner with APEE?"
          description="Reach out to explore how your school, institute, or organization can collaborate with us on peace education and youth empowerment."
          buttons={[
            {
              label: "Partner With Us",
              href: "/get-involved/partner",
              variant: "primary",
            },
            { label: "Get in Touch", href: "/contact", variant: "secondary" },
          ]}
        />
      </div>
    );
  }

  return (
    <div className="bg-[#f7f9fc]">
      {/* ================= STATS STRIP ================= */}
      <section className="border-b border-slate-200 bg-white py-12">
        <div className="mx-auto max-w-[1280px] px-6 md:px-10">
          <div className="grid grid-cols-2 gap-8 md:grid-cols-4 text-center">
            <div>
              <p className="text-4xl font-extrabold text-[#0b4da2] md:text-5xl">
                {partners.length}
              </p>
              <p className="mt-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                Active Partners
              </p>
            </div>
            <div>
              <p className="text-4xl font-extrabold text-[#0b4da2] md:text-5xl">
                8
              </p>
              <p className="mt-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                Regions Covered
              </p>
            </div>
            <div>
              <p className="text-4xl font-extrabold text-[#0b4da2] md:text-5xl">
                20+
              </p>
              <p className="mt-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                Schools Reached
              </p>
            </div>
            <div>
              <p className="text-4xl font-extrabold text-[#0b4da2] md:text-5xl">
                3K+
              </p>
              <p className="mt-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                Students Impacted
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ================= LOGO WALL ================= */}
      <section className="relative py-16 md:py-24">
        <div className="mx-auto max-w-[1280px] px-6 md:px-10">
          <div className="mb-12 text-center">
            <h2 className="text-3xl font-extrabold text-slate-900 md:text-4xl">
              Trusted by leading institutions
            </h2>
            <p className="mt-3 text-sm text-slate-500 max-w-2xl mx-auto">
              We work hand-in-hand with schools, higher institutes, and
              community organizations to create lasting change.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4 md:gap-6">
            {partners.map((partner) => (
              <PartnerCard key={partner.id} partner={partner} />
            ))}
          </div>
        </div>
      </section>

      <PageCTA
        eyebrow="Let's Work Together"
        title="Ready to partner with APEE?"
        description="Reach out to explore how your school, institute, or organization can collaborate with us on peace education and youth empowerment."
        buttons={[
          {
            label: "Partner With Us",
            href: "/get-involved/partner",
            variant: "primary",
          },
          { label: "Get in Touch", href: "/contact", variant: "secondary" },
        ]}
      />
    </div>
  );
}
