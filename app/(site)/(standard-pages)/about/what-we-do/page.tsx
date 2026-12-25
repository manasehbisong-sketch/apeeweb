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

const MegaphoneIcon = () => (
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
    <path d="M3 11l18-5v12L3 14v-3z" />
    <path d="M11.6 16.8a3 3 0 1 1-5.8-1.6" />
  </svg>
);

const UsersIcon = () => (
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
    <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
    <circle cx="9" cy="7" r="4" />
    <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
    <path d="M16 3.13a4 4 0 0 1 0 7.75" />
  </svg>
);

const GraduationIcon = () => (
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
    <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
    <path d="M6 12v5c3 3 9 3 12 0v-5" />
  </svg>
);

const HeartHandIcon = () => (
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
    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
  </svg>
);

const GlobeIcon = () => (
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
    <line x1="2" y1="12" x2="22" y2="12" />
    <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
  </svg>
);

const TrophyIcon = () => (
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
    <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" />
    <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" />
    <path d="M4 22h16" />
    <path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22" />
    <path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22" />
    <path d="M18 2H6v7a6 6 0 0 0 12 0V2z" />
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
const actions = [
  "Promote social cohesion and inclusive national identity",
  "Foster youth empowerment and civic education",
  "Train youth as peace ambassadors and community leaders",
  "Engage in campaigns against violence and social ills in schools and communities",
  "Provide humanitarian assistance to all categories of suffering populations",
  "Promote understanding of Cultural Diversity through tolerance, respect for diversity, anti-racism, and non-discrimination",
  "Raise awareness on the Sustainable Development Goals (SDG)",
  "Promote Peace through the media / ICT platforms and encourage the responsible use of the internet",
  "Promote sports and other forms of leisure activities",
  "Contribute to the creation of awareness on contemporary global challenges",
];

const programs = [
  {
    icon: <MegaphoneIcon />,
    title: "Sensitization Against Violence",
    text: "Campaigns in schools and communities against drug abuse, bullying, intolerance, discrimination, and hate speech — replacing negative values with love, respect, and peaceful conflict resolution.",
  },
  {
    icon: <UsersIcon />,
    title: "Youth Mentorship & Peace Ambassadors",
    text: "Identifying and mentoring youths passionate about peacebuilding. Through peace clubs and public speaking training, we groom a new generation of peer educators and peace advocates.",
  },
  {
    icon: <GraduationIcon />,
    title: "Peace Clubs in Schools",
    text: "Weekly peace-themed sessions in partner schools across Yaoundé, training students in the art of public speaking, peace advocacy, and community leadership.",
  },
  {
    icon: <TrophyIcon />,
    title: "Sports, Media & Creative Arts",
    text: "Harnessing the power of sports competitions, media campaigns, and creative arts to foster peace, bridge divides, and promote understanding among young people.",
  },
  {
    icon: <HeartHandIcon />,
    title: "Humanitarian Services",
    text: "Offering assistance to orphans, the less privileged, homeless children, victims of conflict, and minority groups — and equipping them with skills for a sustainable future.",
  },
  {
    icon: <GlobeIcon />,
    title: "SDG Awareness & Global Challenges",
    text: "Amplifying awareness on the Sustainable Development Goals — with focused action on Goal 4 (Quality Education) and Goal 16 (Peace, Justice, and Strong Institutions).",
  },
];

const galleryImages = [
  {
    src: "/fieldwork/05.jpeg",
    alt: "APEE-Cameroon youth and community activity",
    caption: "APEE-Cameroon in the community",
  },
  {
    src: "/fieldwork/06.jpeg",
    alt: "APEE-Cameroon youth and community activity",
    caption: "APEE-Cameroon in the community",
  },
  {
    src: "/fieldwork/07.jpeg",
    alt: "APEE-Cameroon youth and community activity",
    caption: "APEE-Cameroon in the community",
  },
  {
    src: "/fieldwork/08.jpeg",
    alt: "APEE-Cameroon youth and community activity",
    caption: "APEE-Cameroon in the community",
  },
];

/* ================= PAGE ================= */
export default function WhatWeDoPage() {
  usePageHero({
    image:
      "/fieldwork/09.jpeg",
    eyebrow: "About",
    title: "What We Do",
    description:
      "From classrooms to communities — how APEE translates its mission into concrete action across Cameroon.",
    breadcrumbs: [{ label: "About", href: "/about" }, { label: "What We Do" }],
  });

  return (
    <div className="bg-white">
      {/* ================= OBJECTIVE + ACTIONS ================= */}
      <section className="relative py-16 md:py-24">
        <div className="max-w-[1280px] mx-auto px-6 md:px-10">
          <div className="grid lg:grid-cols-12 gap-10 lg:gap-14 items-start">
            {/* Left: heading + objective */}
            <div className="lg:col-span-5 lg:sticky lg:top-28">
              <span className="inline-block text-[0.7rem] font-bold uppercase tracking-[0.22em] text-[#0b4da2] mb-3">
                <span className="inline-block w-8 h-[2px] bg-[#0b4da2] align-middle mr-3" />
                Our Objective
              </span>
              <h2 className="text-2xl md:text-3xl lg:text-[2.1rem] font-extrabold text-[#1a1a1a] tracking-tight leading-tight mb-5">
                A culture of peace, built in classrooms and communities.
              </h2>
              <p className="text-[0.94rem] text-[#6b7686] leading-relaxed mb-7">
                Our main objective is to contribute to the promotion of a
                culture of peace and non-violence in Cameroon and beyond —
                through non-formal (community-based) and formal educational
                sectors.
              </p>
              <p className="text-[0.94rem] text-[#6b7686] leading-relaxed mb-7">
                We exist to empower the youths and all categories of suffering
                persons with humanitarian assistance, knowledge, and skills
                relevant for a sustainable future.
              </p>

              <Link
                href="/projects"
                className="inline-flex items-center gap-2 text-[#0b4da2] font-bold text-[0.86rem] no-underline border border-[#0b4da2]/25 rounded-full px-5 py-2.5 transition-all duration-200 hover:bg-[#0b4da2] hover:text-white hover:border-[#0b4da2]"
              >
                See Our Projects
                <ArrowRightIcon />
              </Link>
            </div>

            {/* Right: concrete actions list */}
            <div className="lg:col-span-7">
              <div className="mb-6">
                <h3 className="text-[1.02rem] font-extrabold text-[#1a1a1a] tracking-tight mb-2">
                  In a concrete way, APEE seeks to:
                </h3>
                <p className="text-[0.9rem] text-[#6b7686] leading-relaxed">
                  Ten interconnected commitments that shape our day-to-day work.
                </p>
              </div>

              <div className="grid sm:grid-cols-1 gap-2.5">
                {actions.map((action, i) => (
                  <div
                    key={i}
                    className="group flex items-start gap-3.5 p-3.5 rounded-xl border border-[#e6e9ef] bg-white transition-all duration-200 hover:border-[#0b4da2]/30 hover:bg-[#f7f9fc]"
                  >
                    <span className="shrink-0 text-[0.72rem] font-bold text-[#8ec1ff] tabular-nums pt-1 w-6">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span className="text-[0.88rem] text-[#3a4150] leading-snug font-medium">
                      {action}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================= PROGRAMS GRID ================= */}
      <section className="relative bg-[#f7f9fc] py-16 md:py-24">
        <div className="max-w-[1280px] mx-auto px-6 md:px-10">
          <div className="text-center max-w-2xl mx-auto mb-12 md:mb-16">
            <span className="inline-block text-[0.7rem] font-bold uppercase tracking-[0.22em] text-[#0b4da2] mb-3">
              <span className="inline-block w-8 h-[2px] bg-[#0b4da2] align-middle mr-3" />
              How We Do It
            </span>
            <h2 className="text-2xl md:text-3xl lg:text-[2.1rem] font-extrabold text-[#1a1a1a] tracking-tight leading-tight">
              Six Pillars of Our Work
            </h2>
            <p className="mt-3 text-[0.94rem] text-[#6b7686] leading-relaxed">
              The programs and approaches that carry our mission into schools,
              communities, and public life.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-7">
            {programs.map((program, i) => (
              <div
                key={i}
                className="group relative bg-white rounded-2xl p-7 border border-[#e6e9ef] shadow-[0_2px_12px_rgba(11,77,162,0.05)] transition-all duration-300 hover:shadow-[0_16px_36px_rgba(11,77,162,0.14)] hover:-translate-y-1.5 hover:border-[#0b4da2]/25"
              >
                <div className="grid place-items-center w-12 h-12 rounded-xl bg-[#e8f0fb] text-[#0b4da2] mb-5 transition-colors duration-300 group-hover:bg-[#0b4da2] group-hover:text-white">
                  {program.icon}
                </div>
                <h3 className="text-[1.02rem] font-extrabold text-[#1a1a1a] mb-3 tracking-tight leading-snug">
                  {program.title}
                </h3>
                <p className="text-[0.88rem] text-[#6b7686] leading-relaxed">
                  {program.text}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ================= IMAGE MOMENT ================= */}
      <section className="py-16 md:py-24">
        <div className="max-w-[1280px] mx-auto px-6 md:px-10">
          <div className="grid lg:grid-cols-12 gap-10 lg:gap-14 items-stretch">
            {/* Feature image with quote */}
            <div className="lg:col-span-6 relative rounded-2xl overflow-hidden min-h-[380px] shadow-[0_16px_40px_rgba(11,77,162,0.18)]">
              <Image
                src="/fieldwork/10.jpeg"
                alt="APEE-Cameroon youth and community activity"
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0b4da2]/90 via-[#0b4da2]/25 to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-7 md:p-9 text-white">
                <QuoteIcon />
                <p className="mt-3 text-[1rem] md:text-[1.1rem] font-medium leading-snug">
                  "Transforming mindsets from violence to peace — one school,
                  one community at a time."
                </p>
                <div className="mt-4 text-[0.72rem] font-semibold uppercase tracking-[0.14em] text-[#8ec1ff]">
                  — Our Approach
                </div>
              </div>
            </div>

            {/* Right: why it matters + mini gallery */}
            <div className="lg:col-span-6 flex flex-col justify-center">
              <span className="inline-block text-[0.7rem] font-bold uppercase tracking-[0.22em] text-[#0b4da2] mb-3">
                <span className="inline-block w-8 h-[2px] bg-[#0b4da2] align-middle mr-3" />
                Why It Matters
              </span>
              <h2 className="text-2xl md:text-3xl lg:text-[2rem] font-extrabold text-[#1a1a1a] tracking-tight leading-tight mb-5">
                Change that starts in the classroom.
              </h2>
              <div className="space-y-5 text-[0.95rem] leading-relaxed text-[#3a4150]">
                <p>
                  Cameroon's youth face a landscape of rising violence,
                  radicalization, and social fragmentation. Schools — where
                  young people spend the majority of their formative years — are
                  the most powerful place to interrupt that cycle.
                </p>
                <p>
                  Our programs meet students where they are: in classrooms,
                  assemblies, sports fields, and community halls. We teach
                  conflict resolution, tolerance, and civic responsibility —
                  then give young people the platforms to practice them.
                </p>
              </div>

              {/* Mini gallery strip */}
              <div className="mt-8 grid grid-cols-2 sm:grid-cols-4 gap-3">
                {galleryImages.map((img, i) => (
                  <div
                    key={i}
                    className="group relative aspect-square overflow-hidden rounded-xl border border-[#e6e9ef]"
                  >
                    <Image
                      src={img.src}
                      alt={img.alt}
                      fill
                      sizes="(max-width: 1024px) 25vw, 15vw"
                      className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.15]"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                    <span className="absolute bottom-1.5 left-2 right-2 text-white text-[0.62rem] font-semibold leading-tight opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300">
                      {img.caption}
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
        eyebrow="Take Action"
        title="Help us turn awareness into lasting change."
        description="Whether you volunteer, partner with us, or support our work — every contribution extends our reach into another classroom, another community, another young life."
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
