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

const EyeIcon = () => (
  <svg
    width="22"
    height="22"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.9"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z" />
    <circle cx="12" cy="12" r="3" />
  </svg>
);

const TargetIcon = () => (
  <svg
    width="22"
    height="22"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.9"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <circle cx="12" cy="12" r="10" />
    <circle cx="12" cy="12" r="6" />
    <circle cx="12" cy="12" r="2" />
  </svg>
);

const HeartIcon = () => (
  <svg
    width="22"
    height="22"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.9"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21l7.8-7.5 1-1.1a5.5 5.5 0 0 0 0-7.8z" />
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
const focusAreas = [
  "Conflict resolution & reconciliation",
  "Respectful relationships & tolerance",
  "Human rights & gender equality",
  "Social cohesion & cultural diversity",
  "Anti-racism & non-discrimination",
  "Civic engagement & sustainable development",
  "Prevention of bullying, substance abuse & hate speech",
  "Peace education & youth empowerment",
];

const pillars = [
  {
    icon: <EyeIcon />,
    title: "Our Vision",
    text: "We exist to promote a culture of peace and non-violence.",
  },
  {
    icon: <TargetIcon />,
    title: "Our Mission",
    text: "To pave the way for milestone development against violence, inculcate the spirit of tolerance, harmony and respectful relationships, and to empower the youths with skills relevant for a sustainable future.",
  },
  {
    icon: <HeartIcon />,
    title: "Why We Serve",
    text: "We serve because we want a peaceful world, void of violence, hatred and discrimination, where everyone can explore their full potential in a safe environment.",
  },
];

const galleryImages = [
  {
    src: "/fieldwork/11.jpeg",
    alt: "APEE-Cameroon youth and community activity",
    caption: "APEE-Cameroon in the community",
  },
  {
    src: "/fieldwork/12.jpeg",
    alt: "APEE-Cameroon youth and community activity",
    caption: "APEE-Cameroon in the community",
  },
  {
    src: "/fieldwork/13.jpeg",
    alt: "APEE-Cameroon youth and community activity",
    caption: "APEE-Cameroon in the community",
  },
  {
    src: "/fieldwork/14.jpeg",
    alt: "APEE-Cameroon youth and community activity",
    caption: "APEE-Cameroon in the community",
  },
];

/* ================= PAGE ================= */
export default function WhoWeArePage() {
  usePageHero({
    image:
      "/fieldwork/15.jpeg",
    eyebrow: "About",
    title: "Who We Are",
    description:
      "APEE-Cameroon is a nonprofit, apolitical, non-governmental, and youth-focused organization established to address youth radicalization and school-based violence.",
    breadcrumbs: [{ label: "About", href: "/about" }, { label: "Who We Are" }],
  });

  return (
    <div className="bg-white">
      {/* ================= INTRO (with layered image collage) ================= */}
      <section className="relative py-16 md:py-24">
        <div className="max-w-[1280px] mx-auto px-6 md:px-10">
          <div className="grid lg:grid-cols-12 gap-10 lg:gap-14 items-start">
            {/* Left: label + heading + image collage */}
            <div className="lg:col-span-5 lg:sticky lg:top-28">
              <span className="inline-block text-[0.7rem] font-bold uppercase tracking-[0.22em] text-[#0b4da2] mb-3">
                <span className="inline-block w-8 h-[2px] bg-[#0b4da2] align-middle mr-3" />
                Our Identity
              </span>
              <h2 className="text-2xl md:text-3xl lg:text-[2.1rem] font-extrabold text-[#1a1a1a] tracking-tight leading-tight mb-5">
                A generation of peacebuilders and responsible citizens.
              </h2>
              <p className="text-[0.94rem] text-[#6b7686] leading-relaxed mb-7">
                We work through school and community-based programs to spread
                peace education, conflict resolution skills, and youth
                empowerment.
              </p>

              {/* Layered image collage */}
              <div className="relative w-full max-w-[420px] aspect-[4/3] mb-7">
                <div className="absolute top-0 right-0 w-[68%] aspect-[4/3] rounded-2xl overflow-hidden border-4 border-white shadow-[0_12px_32px_rgba(11,77,162,0.18)] -rotate-2 transition-transform duration-500 hover:rotate-0 hover:scale-[1.02]">
                  <Image
                    src="/fieldwork/16.jpeg"
                    alt="APEE-Cameroon youth and community activity"
                    fill
                    sizes="(max-width: 768px) 60vw, 30vw"
                    className="object-cover"
                  />
                </div>
                <div className="absolute bottom-0 left-0 w-[68%] aspect-[4/3] rounded-2xl overflow-hidden border-4 border-white shadow-[0_16px_40px_rgba(11,77,162,0.22)] rotate-2 transition-transform duration-500 hover:rotate-0 hover:scale-[1.02]">
                  <Image
                    src="/fieldwork/17.jpeg"
                    alt="APEE-Cameroon youth and community activity"
                    fill
                    sizes="(max-width: 768px) 60vw, 30vw"
                    className="object-cover"
                  />
                </div>

                {/* Floating badge */}
                <div className="absolute -bottom-3 right-2 md:right-6 z-20 bg-white rounded-xl shadow-[0_8px_24px_rgba(11,77,162,0.16)] border border-[#e6e9ef] px-3.5 py-2.5 flex items-center gap-2.5">
                  <div className="grid place-items-center w-8 h-8 rounded-lg bg-[#0b4da2] text-white text-[0.7rem] font-bold">
                    ★
                  </div>
                  <div className="leading-tight">
                    <div className="text-[0.62rem] uppercase tracking-[0.14em] font-bold text-[#8892a3]">
                      Since
                    </div>
                    <div className="text-[0.82rem] font-extrabold text-[#0b4da2]">
                      2022
                    </div>
                  </div>
                </div>
              </div>

              <Link
                href="/about/what-we-do"
                className="inline-flex items-center gap-2 text-[#0b4da2] font-bold text-[0.86rem] no-underline border border-[#0b4da2]/25 rounded-full px-5 py-2.5 transition-all duration-200 hover:bg-[#0b4da2] hover:text-white hover:border-[#0b4da2]"
              >
                See What We Do
                <ArrowRightIcon />
              </Link>
            </div>

            {/* Right: narrative + reach stat */}
            <div className="lg:col-span-7">
              <div className="space-y-5 text-[0.95rem] leading-relaxed text-[#3a4150]">
                <p>
                  <strong className="text-[#1a1a1a]">
                    APEE-Cameroon is a nonprofit, apolitical, non-governmental,
                    and youth-focused organization
                  </strong>{" "}
                  established to address youth radicalization and school-based
                  violence. We work through school and community-based programs
                  to spread peace education, conflict resolution skills, and
                  youth empowerment.
                </p>
                <p>
                  Our goal is to nurture a generation of peacebuilders and
                  responsible citizens — young people who don't just avoid
                  violence, but actively build the conditions for peace in their
                  schools, families, and neighbourhoods.
                </p>
              </div>

              {/* Reach highlight card */}
              <div className="mt-10 md:mt-12 relative bg-[#f7f9fc] border border-[#e6e9ef] rounded-2xl p-6 md:p-8 overflow-hidden">
                <div
                  className="absolute -top-12 -right-12 w-40 h-40 rounded-full bg-[#0b4da2]/5 blur-2xl"
                  aria-hidden
                />
                <div className="relative flex items-start gap-4 md:gap-5">
                  <div className="shrink-0 grid place-items-center w-14 h-14 md:w-16 md:h-16 rounded-2xl bg-[#0b4da2] text-white">
                    <svg
                      width="26"
                      height="26"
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
                  </div>
                  <div>
                    <div className="text-[0.82rem] font-bold uppercase tracking-[0.12em] text-[#1a1a1a] mb-1.5">
                      School and community engagement
                    </div>
                    <p className="text-[0.86rem] text-[#6b7686] leading-relaxed">
                      Through school-based Peace Clubs and community outreach,
                      APEE creates spaces for young people to practice dialogue,
                      strengthen relationships, and promote non-violence.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================= VISION / MISSION / WHY WE SERVE ================= */}
      <section className="relative bg-[#f7f9fc] py-16 md:py-24">
        <div className="max-w-[1280px] mx-auto px-6 md:px-10">
          <div className="text-center max-w-2xl mx-auto mb-12 md:mb-16">
            <span className="inline-block text-[0.7rem] font-bold uppercase tracking-[0.22em] text-[#0b4da2] mb-3">
              <span className="inline-block w-8 h-[2px] bg-[#0b4da2] align-middle mr-3" />
              What Drives Us
            </span>
            <h2 className="text-2xl md:text-3xl lg:text-[2.1rem] font-extrabold text-[#1a1a1a] tracking-tight leading-tight">
              Our Vision, Mission & Purpose
            </h2>
            <p className="mt-3 text-[0.94rem] text-[#6b7686] leading-relaxed">
              The commitments that anchor every campaign, every classroom, every
              community we serve.
            </p>
          </div>

          <div className="grid lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
            {/* Pillars grid */}
            <div className="lg:col-span-7 grid sm:grid-cols-2 gap-5">
              {pillars.slice(0, 2).map((pillar, i) => (
                <div
                  key={i}
                  className="group relative bg-white rounded-2xl p-6 md:p-7 border border-[#e6e9ef] shadow-[0_2px_12px_rgba(11,77,162,0.05)] transition-all duration-300 hover:shadow-[0_16px_36px_rgba(11,77,162,0.14)] hover:-translate-y-1.5 hover:border-[#0b4da2]/25"
                >
                  <div className="grid place-items-center w-11 h-11 rounded-xl bg-[#e8f0fb] text-[#0b4da2] mb-4 transition-colors duration-300 group-hover:bg-[#0b4da2] group-hover:text-white">
                    {pillar.icon}
                  </div>
                  <h3 className="text-[1rem] font-extrabold text-[#1a1a1a] mb-2.5 tracking-tight">
                    {pillar.title}
                  </h3>
                  <p className="text-[0.88rem] text-[#6b7686] leading-relaxed">
                    {pillar.text}
                  </p>
                </div>
              ))}
            </div>

            {/* Feature image with quote */}
            <div className="lg:col-span-5 relative rounded-2xl overflow-hidden min-h-[320px] lg:min-h-0 shadow-[0_16px_40px_rgba(11,77,162,0.18)]">
              <Image
                src="/fieldwork/18.jpeg"
                alt="APEE-Cameroon youth and community activity"
                fill
                sizes="(max-width: 1024px) 100vw, 40vw"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0b4da2]/90 via-[#0b4da2]/30 to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-6 md:p-7 text-white">
                <QuoteIcon />
                <p className="mt-2 text-[0.92rem] md:text-[0.98rem] font-medium leading-snug">
                  "We serve because we want a peaceful world, void of violence,
                  hatred and discrimination — where everyone can explore their
                  full potential in a safe environment."
                </p>
                <div className="mt-3 text-[0.72rem] font-semibold uppercase tracking-[0.14em] text-[#8ec1ff]">
                  — APEE Cameroon
                </div>
              </div>
            </div>
          </div>

          {/* Why We Serve — full-width card below */}
          <div className="mt-5 group relative bg-white rounded-2xl p-6 md:p-8 border border-[#e6e9ef] shadow-[0_2px_12px_rgba(11,77,162,0.05)] transition-all duration-300 hover:shadow-[0_16px_36px_rgba(11,77,162,0.14)] hover:border-[#0b4da2]/25">
            <div className="flex flex-col md:flex-row items-start gap-5 md:gap-7">
              <div className="shrink-0 grid place-items-center w-14 h-14 rounded-2xl bg-[#e8f0fb] text-[#0b4da2] transition-colors duration-300 group-hover:bg-[#0b4da2] group-hover:text-white">
                <HeartIcon />
              </div>
              <div>
                <h3 className="text-[1.02rem] font-extrabold text-[#1a1a1a] mb-2.5 tracking-tight">
                  {pillars[2].title}
                </h3>
                <p className="text-[0.92rem] text-[#3a4150] leading-relaxed max-w-3xl">
                  {pillars[2].text}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================= KEY FOCUS AREAS (with inline gallery) ================= */}
      <section className="py-16 md:py-24">
        <div className="max-w-[1280px] mx-auto px-6 md:px-10">
          <div className="grid lg:grid-cols-12 gap-10 lg:gap-16 items-start">
            {/* Left: heading + gallery */}
            <div className="lg:col-span-5 lg:sticky lg:top-28">
              <span className="inline-block text-[0.7rem] font-bold uppercase tracking-[0.22em] text-[#0b4da2] mb-3">
                <span className="inline-block w-8 h-[2px] bg-[#0b4da2] align-middle mr-3" />
                What We Address
              </span>
              <h2 className="text-2xl md:text-3xl lg:text-[2.1rem] font-extrabold text-[#1a1a1a] tracking-tight leading-tight mb-5">
                Our Key Focus Areas
              </h2>
              <p className="text-[0.94rem] text-[#6b7686] leading-relaxed mb-7">
                Eight interconnected themes shape our daily work with schools,
                youth groups, and communities across Cameroon.
              </p>

              {/* Inline 2×2 photo grid */}
              <div className="grid grid-cols-2 gap-3 mb-7">
                {galleryImages.map((img, i) => (
                  <div
                    key={i}
                    className={`group relative overflow-hidden rounded-xl border border-[#e6e9ef] ${
                      i % 3 === 0 ? "aspect-[4/3]" : "aspect-square"
                    }`}
                  >
                    <Image
                      src={img.src}
                      alt={img.alt}
                      fill
                      sizes="(max-width: 1024px) 45vw, 20vw"
                      className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.1]"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                    <span className="absolute bottom-2 left-2.5 right-2.5 text-white text-[0.68rem] font-semibold leading-tight opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300">
                      {img.caption}
                    </span>
                  </div>
                ))}
              </div>

              <Link
                href="/projects"
                className="inline-flex items-center gap-2 text-[#0b4da2] font-bold text-[0.86rem] no-underline border border-[#0b4da2]/25 rounded-full px-5 py-2.5 transition-all duration-200 hover:bg-[#0b4da2] hover:text-white hover:border-[#0b4da2]"
              >
                Explore Our Projects
                <ArrowRightIcon />
              </Link>
            </div>

            {/* Right: focus grid */}
            <div className="lg:col-span-7">
              <div className="grid sm:grid-cols-2 gap-4">
                {focusAreas.map((area, i) => (
                  <div
                    key={i}
                    className="group flex items-start gap-3 p-4 rounded-xl border border-[#e6e9ef] bg-white transition-all duration-200 hover:border-[#0b4da2]/30 hover:bg-[#f7f9fc]"
                  >
                    <span className="shrink-0 grid place-items-center w-6 h-6 rounded-full bg-[#0b4da2] text-white mt-0.5 transition-transform duration-200 group-hover:scale-110">
                      <CheckIcon />
                    </span>
                    <span className="text-[0.88rem] text-[#3a4150] leading-snug font-medium">
                      {area}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================= CTA (reusable) ================= */}
      <PageCTA
        eyebrow="Join the Movement"
        title="Be part of a generation building peace."
        description="Whether you're a student, educator, professional, or partner — APEE gives you a platform to turn your passion for peace into real, measurable impact."
        buttons={[
          {
            label: "Volunteer With Us",
            href: "/get-involved/volunteer",
            variant: "primary",
          },
          {
            label: "Partner With Us",
            href: "/get-involved/partner",
            variant: "secondary",
          },
        ]}
      />
    </div>
  );
}
