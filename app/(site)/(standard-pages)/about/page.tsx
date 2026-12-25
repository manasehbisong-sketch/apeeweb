"use client";

import Link from "next/link";
import Image from "next/image";
import { usePageHero } from "@/components/standard-pages/PageHero";
import PageCTA from "@/components/standard-pages/PageCTA";

/* ================= ICONS ================= */
const ArrowRightIcon = () => (
  <svg
    width="15"
    height="15"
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

const CheckIcon = () => (
  <svg
    width="14"
    height="14"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="3"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <polyline points="20 6 9 17 4 12" />
  </svg>
);

const ShieldIcon = () => (
  <svg
    width="18"
    height="18"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
  </svg>
);

const CalendarIcon = () => (
  <svg
    width="18"
    height="18"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.9"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <rect x="3" y="4" width="18" height="18" rx="2" />
    <line x1="16" y1="2" x2="16" y2="6" />
    <line x1="8" y1="2" x2="8" y2="6" />
    <line x1="3" y1="10" x2="21" y2="10" />
  </svg>
);

const UsersIcon = () => (
  <svg
    width="18"
    height="18"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.9"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
    <circle cx="9" cy="7" r="4" />
    <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
    <path d="M16 3.13a4 4 0 0 1 0 7.75" />
  </svg>
);

const MapPinIcon = () => (
  <svg
    width="18"
    height="18"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.9"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M21 10c0 7-9 13-9 13S3 17 3 10a9 9 0 0 1 18 0z" />
    <circle cx="12" cy="10" r="3" />
  </svg>
);

const QuoteIcon = () => (
  <svg width="32" height="32" viewBox="0 0 24 24" fill="currentColor">
    <path
      d="M9.5 5A5.5 5.5 0 0 0 4 10.5V19h8v-8H7.5a2 2 0 0 1 2-2V5zM19.5 5A5.5 5.5 0 0 0 14 10.5V19h8v-8h-4.5a2 2 0 0 1 2-2V5z"
      opacity="0.25"
    />
  </svg>
);

/* ================= DATA ================= */
const foundingFacts = [
  { icon: <CalendarIcon />, label: "Established", value: "April 15, 2022" },
  { icon: <MapPinIcon />, label: "Founded in", value: "Yaoundé, Cameroon" },
  {
    icon: <UsersIcon />,
    label: "Founded by",
    value: "Youth leaders, teachers & IRIC graduates",
  },
  {
    icon: <ShieldIcon />,
    label: "Legalized",
    value: "31 May 2022 — Reg. No. 00000717/ARDA/JO6/A2/ALPAS/APPB",
  },
];

const journeyImages = [
  {
    src: "/fieldwork/01.jpeg",
    alt: "APEE-Cameroon youth and community activity",
  },
  {
    src: "/fieldwork/02.jpeg",
    alt: "APEE-Cameroon youth and community activity",
  },
];

/* ================= PAGE ================= */
export default function AboutPage() {
  usePageHero({
    image:
      "/fieldwork/03.jpeg",
    eyebrow: "About",
    title: "About APEE Cameroon",
    description:
      "A youth-focused, nonprofit organization fostering a culture of peace, non-violence, and inclusive social development across Cameroon.",
    breadcrumbs: [{ label: "About" }],
  });

  return (
    <div className="bg-white">
      {/* ================= EXECUTIVE SUMMARY ================= */}
      <section className="relative py-16 md:py-24">
        <div className="max-w-[1280px] mx-auto px-6 md:px-10">
          <div className="grid lg:grid-cols-12 gap-10 lg:gap-14 items-start">
            {/* Left: label + heading + layered images */}
            <div className="lg:col-span-5 lg:sticky lg:top-28">
              <span className="inline-block text-[0.7rem] font-bold uppercase tracking-[0.22em] text-[#0b4da2] mb-3">
                <span className="inline-block w-8 h-[2px] bg-[#0b4da2] align-middle mr-3" />
                Executive Summary
              </span>
              <h2 className="text-2xl md:text-3xl lg:text-[2.1rem] font-extrabold text-[#1a1a1a] tracking-tight leading-tight mb-5">
                Fostering the Gateway to Peace
              </h2>
              <p className="text-[0.94rem] text-[#6b7686] leading-relaxed mb-7">
                APEE was born out of a simple conviction: that lasting peace
                begins with education, empathy, and the empowerment of young
                people.
              </p>

              {/* Layered image collage */}
              <div className="relative w-full max-w-[420px] aspect-[4/3] mb-7">
                <div className="absolute top-0 right-0 w-[68%] aspect-[4/3] rounded-2xl overflow-hidden border-4 border-white shadow-[0_12px_32px_rgba(11,77,162,0.18)] -rotate-2 transition-transform duration-500 hover:rotate-0 hover:scale-[1.02]">
                  <Image
                    src={journeyImages[0].src}
                    alt={journeyImages[0].alt}
                    fill
                    sizes="(max-width: 768px) 60vw, 30vw"
                    className="object-cover"
                  />
                </div>
                <div className="absolute bottom-0 left-0 w-[68%] aspect-[4/3] rounded-2xl overflow-hidden border-4 border-white shadow-[0_16px_40px_rgba(11,77,162,0.22)] rotate-2 transition-transform duration-500 hover:rotate-0 hover:scale-[1.02]">
                  <Image
                    src={journeyImages[1].src}
                    alt={journeyImages[1].alt}
                    fill
                    sizes="(max-width: 768px) 60vw, 30vw"
                    className="object-cover"
                  />
                </div>

                {/* Floating badge */}
                <div className="absolute -bottom-3 right-2 md:right-6 z-20 bg-white rounded-xl shadow-[0_8px_24px_rgba(11,77,162,0.16)] border border-[#e6e9ef] px-3.5 py-2.5 flex items-center gap-2.5">
                  <div className="grid place-items-center w-8 h-8 rounded-lg bg-[#0b4da2] text-white">
                    <ShieldIcon />
                  </div>
                  <div className="leading-tight">
                    <div className="text-[0.62rem] uppercase tracking-[0.14em] font-bold text-[#8892a3]">
                      Legally registered
                    </div>
                    <div className="text-[0.82rem] font-extrabold text-[#0b4da2]">
                      31 May 2022
                    </div>
                  </div>
                </div>
              </div>

              <Link
                href="/about/who-we-are"
                className="inline-flex items-center gap-2 text-[#0b4da2] font-bold text-[0.86rem] no-underline border border-[#0b4da2]/25 rounded-full px-5 py-2.5 transition-all duration-200 hover:bg-[#0b4da2] hover:text-white hover:border-[#0b4da2]"
              >
                Discover Who We Are
                <ArrowRightIcon />
              </Link>
            </div>

            {/* Right: narrative */}
            <div className="lg:col-span-7">
              <div className="space-y-5 text-[0.95rem] leading-relaxed text-[#3a4150]">
                <p>
                  We live in an era marked by unprecedented levels of violence,
                  discrimination, and exclusion — causing immense suffering
                  across the world. This reveals that the inability of men to
                  live in peace and harmony is due to the ignorance of peace
                  values and neglect in the use of peaceful measures in
                  resolving local, national, and international conflicts.
                </p>
                <p>
                  In Cameroon, like many African nations, insecurity and
                  violence — especially among youth — are pressing challenges.
                  Schools, families, and communities face rising levels of
                  social ills and youth radicalization.
                </p>
                <p>
                  In response, the{" "}
                  <strong className="text-[#1a1a1a]">
                    Association for Peace Education and Empowerment
                    (APEE-Cameroon)
                  </strong>{" "}
                  was created as a youth-focused association to foster a culture
                  of peace, non-violence, and inclusive social development. We
                  exist to promote peaceful values, equip youth with conflict
                  resolution skills, and empower marginalized groups for a more
                  prosperous and sustainable future.
                </p>
              </div>

              {/* Pull quote */}
              <blockquote className="mt-10 md:mt-12 relative pl-6 md:pl-8 border-l-2 border-[#0b4da2]">
                <p className="text-[1.02rem] md:text-[1.1rem] font-semibold text-[#1a1a1a] leading-snug tracking-tight">
                  "Peace is not the absence of conflict — it is the presence of
                  education, tolerance, and opportunity."
                </p>
                <footer className="mt-3 text-[0.75rem] font-bold uppercase tracking-[0.14em] text-[#8892a3]">
                  — APEE Cameroon
                </footer>
              </blockquote>
            </div>
          </div>
        </div>
      </section>

      {/* ================= FOUNDING STORY ================= */}
      <section className="relative bg-[#f7f9fc] py-16 md:py-24">
        <div className="max-w-[1280px] mx-auto px-6 md:px-10">
          <div className="max-w-2xl mb-12 md:mb-16">
            <span className="inline-block text-[0.7rem] font-bold uppercase tracking-[0.22em] text-[#0b4da2] mb-3">
              <span className="inline-block w-8 h-[2px] bg-[#0b4da2] align-middle mr-3" />
              Our Founding Story
            </span>
            <h2 className="text-2xl md:text-3xl lg:text-[2.1rem] font-extrabold text-[#1a1a1a] tracking-tight leading-tight mb-5">
              Born in Yaoundé, built for Cameroon.
            </h2>
            <p className="text-[0.95rem] text-[#6b7686] leading-relaxed">
              APEE was established on{" "}
              <strong className="text-[#1a1a1a]">April 15, 2022</strong> by a
              group of dynamic youth leaders, secondary school teachers, and
              young professionals and graduates of the{" "}
              <strong className="text-[#1a1a1a]">
                International Relations Institute of Cameroon (IRIC)
              </strong>{" "}
              under the leadership of{" "}
              <strong className="text-[#1a1a1a]">Mr. Ekah Robert Ekah</strong>.
            </p>
          </div>

          {/* Founding facts grid */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {foundingFacts.map((fact, i) => (
              <div
                key={i}
                className="group relative bg-white rounded-2xl p-6 border border-[#e6e9ef] shadow-[0_2px_12px_rgba(11,77,162,0.05)] transition-all duration-300 hover:shadow-[0_16px_36px_rgba(11,77,162,0.14)] hover:-translate-y-1.5 hover:border-[#0b4da2]/25"
              >
                <div className="grid place-items-center w-11 h-11 rounded-xl bg-[#e8f0fb] text-[#0b4da2] mb-5 transition-colors duration-300 group-hover:bg-[#0b4da2] group-hover:text-white">
                  {fact.icon}
                </div>
                <div className="text-[0.68rem] font-bold uppercase tracking-[0.14em] text-[#8892a3] mb-2">
                  {fact.label}
                </div>
                <div className="text-[0.92rem] font-bold text-[#1a1a1a] leading-snug tracking-tight">
                  {fact.value}
                </div>
              </div>
            ))}
          </div>

          {/* Legal registration highlight */}
          <div className="mt-8 relative bg-white rounded-2xl border border-[#e6e9ef] p-6 md:p-8 overflow-hidden">
            <div
              className="absolute -top-16 -right-16 w-56 h-56 rounded-full bg-[#0b4da2]/5 blur-3xl"
              aria-hidden
            />
            <div className="relative flex flex-col md:flex-row items-start gap-5 md:gap-7">
              <div className="shrink-0 grid place-items-center w-14 h-14 rounded-2xl bg-[#0b4da2] text-white">
                <ShieldIcon />
              </div>
              <div className="flex-1">
                <div className="inline-flex items-center gap-2 mb-3">
                  <span className="inline-block text-[0.68rem] font-bold uppercase tracking-[0.16em] text-[#0b4da2]">
                    Officially Recognized
                  </span>
                </div>
                <h3 className="text-[1.05rem] md:text-[1.15rem] font-extrabold text-[#1a1a1a] mb-2.5 tracking-tight">
                  Legalized by the Government of Cameroon
                </h3>
                <p className="text-[0.9rem] text-[#3a4150] leading-relaxed mb-4">
                  APEE operates as a fully registered nonprofit association,
                  bound by the laws and regulations that govern civil society
                  organizations in Cameroon.
                </p>
                <div className="inline-flex items-center gap-2 text-[0.78rem] font-semibold text-[#0b4da2] bg-[#e8f0fb] px-3.5 py-2 rounded-full">
                  <CheckIcon />
                  Registration No. 00000717/ARDA/JO6/A2/ALPAS/APPB · 31 May 2022
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================= MISSION MOMENT (with image + quote) ================= */}
      <section className="py-16 md:py-24">
        <div className="max-w-[1280px] mx-auto px-6 md:px-10">
          <div className="grid lg:grid-cols-12 gap-10 lg:gap-14 items-stretch">
            {/* Feature image */}
            <div className="lg:col-span-6 relative rounded-2xl overflow-hidden min-h-[360px] shadow-[0_16px_40px_rgba(11,77,162,0.18)]">
              <Image
                src="/fieldwork/04.jpeg"
                alt="APEE-Cameroon youth and community activity"
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0b4da2]/90 via-[#0b4da2]/25 to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-7 md:p-9 text-white">
                <QuoteIcon />
                <p className="mt-3 text-[1rem] md:text-[1.1rem] font-medium leading-snug">
                  "We exist to promote peaceful values, equip youth with
                  conflict resolution skills, and empower marginalized groups
                  for a more prosperous and sustainable future."
                </p>
                <div className="mt-4 text-[0.72rem] font-semibold uppercase tracking-[0.14em] text-[#8ec1ff]">
                  — The APEE Mandate
                </div>
              </div>
            </div>

            {/* Right: what this means */}
            <div className="lg:col-span-6 flex flex-col justify-center">
              <span className="inline-block text-[0.7rem] font-bold uppercase tracking-[0.22em] text-[#0b4da2] mb-3">
                <span className="inline-block w-8 h-[2px] bg-[#0b4da2] align-middle mr-3" />
                Our Mandate
              </span>
              <h2 className="text-2xl md:text-3xl lg:text-[2rem] font-extrabold text-[#1a1a1a] tracking-tight leading-tight mb-5">
                Why APEE exists today.
              </h2>
              <div className="space-y-5 text-[0.95rem] leading-relaxed text-[#3a4150]">
                <p>
                  Cameroon's youth face a landscape of rising violence,
                  radicalization, and social fragmentation. Schools, families,
                  and communities are on the frontlines of this challenge —
                  often without the tools or support to respond.
                </p>
                <p>
                  APEE steps into that gap. We bring peace education, conflict
                  resolution training, and youth empowerment into schools and
                  communities, working hand-in-hand with educators, local
                  leaders, and the young people themselves.
                </p>
              </div>

              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  href="/about/what-we-do"
                  className="inline-flex items-center gap-2 bg-[#0b4da2] text-white font-bold text-[0.86rem] px-6 py-3.5 rounded-full no-underline shadow-[0_8px_20px_rgba(11,77,162,0.25)] transition-all duration-200 hover:bg-[#083b7c] hover:-translate-y-0.5 hover:shadow-[0_12px_28px_rgba(11,77,162,0.35)]"
                >
                  What We Do
                  <ArrowRightIcon />
                </Link>
                <Link
                  href="/about/our-staff"
                  className="inline-flex items-center gap-2 bg-white text-[#0b4da2] font-bold text-[0.86rem] px-6 py-3.5 rounded-full no-underline border border-[#0b4da2]/25 transition-all duration-200 hover:bg-[#e8f0fb] hover:border-[#0b4da2] hover:-translate-y-0.5"
                >
                  Meet Our Team
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================= CTA (reusable) ================= */}
      <PageCTA
        eyebrow="Be Part of the Journey"
        title="Peace begins with people like you."
        description="Whether you're a young person ready to lead, a school ready to partner, or a supporter who believes in our mission — there's a place for you at APEE."
        buttons={[
          {
            label: "Volunteer With Us",
            href: "/get-involved/volunteer",
            variant: "primary",
          },
          { label: "Support Our Work", href: "/donate", variant: "secondary" },
        ]}
      />
    </div>
  );
}
