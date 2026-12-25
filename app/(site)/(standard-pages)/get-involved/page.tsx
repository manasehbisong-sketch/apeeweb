"use client";

import Link from "next/link";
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

const HandshakeIcon = () => (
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
    <path d="m11 17 2 2a1 1 0 1 0 3-3" />
    <path d="m14 14 2.5 2.5a1 1 0 1 0 3-3l-3.88-3.88a3 3 0 0 0-4.24 0l-.88.88a1 1 0 1 1-3-3l2.81-2.81a5.79 5.79 0 0 1 7.06-.87l.47.28a2 2 0 0 0 1.42.25L21 4" />
    <path d="m21 3-1-1" />
  </svg>
);

const BuildingIcon = () => (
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
    <rect x="4" y="2" width="16" height="20" rx="2" />
    <path d="M9 22v-4h6v4" />
    <path d="M8 6h.01M16 6h.01M8 10h.01M16 10h.01M8 14h.01M16 14h.01M12 6h.01M12 10h.01M12 14h.01" />
  </svg>
);

const MicIcon = () => (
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
    <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" />
    <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
    <line x1="12" y1="19" x2="12" y2="23" />
    <line x1="8" y1="23" x2="16" y2="23" />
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

/* ================= DATA ================= */
const ways = [
  {
    id: "partner",
    icon: <HandshakeIcon />,
    title: "Partner With Us",
    description:
      "Formal partnerships with schools, universities, NGOs, government bodies, and other institutions aligned with our mission.",
    href: "/get-involved/partner",
    cta: "Become a Partner",
  },
  {
    id: "host",
    icon: <BuildingIcon />,
    title: "Host Our Activities",
    description:
      "Offer a venue for our campaigns, workshops, or community events — auditoriums, town halls, school premises, churches, playgrounds.",
    href: "/get-involved/host",
    cta: "Host an Event",
  },
  {
    id: "invite",
    icon: <MicIcon />,
    title: "Invite Us for an Event",
    description:
      "Bring APEE to your conference, training, media program, graduation, or community project — anywhere in the world.",
    href: "/get-involved/invite",
    cta: "Invite Us",
  },
  {
    id: "volunteer",
    icon: <HeartIcon />,
    title: "Volunteer With Us",
    description:
      "Bring your time, skills, and ideas to our peacebuilding work. Flexible opportunities open year-round for ages 18–35.",
    href: "/get-involved/volunteer",
    cta: "Volunteer Now",
  },
];

/* ================= PAGE ================= */
export default function GetInvolvedPage() {
  usePageHero({
    image:
      "/fieldwork/23.jpeg",
    eyebrow: "Get Involved",
    title: "Be part of the movement.",
    description:
      "There are many ways to support APEE's mission — partner, host, invite, or volunteer. Every contribution moves us closer to a more peaceful Cameroon.",
    breadcrumbs: [{ label: "Get Involved" }],
  });

  return (
    <div className="bg-white">
      {/* ================= INTRO + WAYS ================= */}
      <section className="relative py-16 md:py-24">
        <div className="max-w-[1280px] mx-auto px-6 md:px-10">
          <div className="text-center max-w-2xl mx-auto mb-12 md:mb-16">
            <span className="inline-block text-[0.7rem] font-bold uppercase tracking-[0.22em] text-[#0b4da2] mb-3">
              <span className="inline-block w-8 h-[2px] bg-[#0b4da2] align-middle mr-3" />
              Four Ways to Help
            </span>
            <h2 className="text-2xl md:text-3xl lg:text-[2.1rem] font-extrabold text-[#1a1a1a] tracking-tight leading-tight">
              Choose how you'd like to get involved.
            </h2>
            <p className="mt-3 text-[0.95rem] text-[#6b7686] leading-relaxed">
              Whether you lead an institution, run a program, or simply care
              about peace — there's a place for you in our work.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 gap-6 md:gap-7">
            {ways.map((way, i) => (
              <Link
                key={way.id}
                href={way.href}
                className="group relative flex flex-col bg-white rounded-2xl p-7 md:p-8 border border-[#e6e9ef] shadow-[0_2px_12px_rgba(11,77,162,0.05)] transition-all duration-300 hover:shadow-[0_16px_36px_rgba(11,77,162,0.14)] hover:-translate-y-1.5 hover:border-[#0b4da2]/25 no-underline"
              >
                <div className="grid place-items-center w-14 h-14 rounded-2xl bg-[#e8f0fb] text-[#0b4da2] mb-5 transition-colors duration-300 group-hover:bg-[#0b4da2] group-hover:text-white">
                  {way.icon}
                </div>
                <h3 className="text-[1.05rem] md:text-[1.15rem] font-extrabold text-[#1a1a1a] mb-3 tracking-tight leading-snug group-hover:text-[#0b4da2] transition-colors duration-200">
                  {way.title}
                </h3>
                <p className="text-[0.88rem] text-[#6b7686] leading-relaxed mb-6 flex-1">
                  {way.description}
                </p>
                <span className="inline-flex items-center gap-2 text-[#0b4da2] font-bold text-[0.84rem] transition-all duration-200 group-hover:gap-2.5">
                  {way.cta}
                  <span className="grid place-items-center w-6 h-6 rounded-full bg-[#e8f0fb] transition-all duration-300 group-hover:bg-[#0b4da2] group-hover:text-white group-hover:rotate-[-45deg]">
                    <ArrowRightIcon />
                  </span>
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ================= CTA ================= */}
      <PageCTA
        eyebrow="Get Started"
        title="Not sure which path fits you?"
        description="Reach out and we'll help you find the best way to contribute — whether as a partner, host, speaker, or volunteer."
        buttons={[
          { label: "Contact Us", href: "/contact", variant: "primary" },
          { label: "Support Our Work", href: "/donate", variant: "secondary" },
        ]}
      />
    </div>
  );
}
