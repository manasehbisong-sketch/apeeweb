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

const SchoolIcon = () => (
  <svg
    width="20"
    height="20"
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

const BuildingIcon = () => (
  <svg
    width="20"
    height="20"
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

const GlobeIcon = () => (
  <svg
    width="20"
    height="20"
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

const HeartHandIcon = () => (
  <svg
    width="20"
    height="20"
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

/* ================= DATA ================= */
const partnerTypes = [
  {
    icon: <SchoolIcon />,
    title: "Schools & Institutes",
    items: [
      "Primary and Secondary Schools",
      "Higher Institutes of Learning",
      "Universities",
    ],
  },
  {
    icon: <BuildingIcon />,
    title: "Public Sector",
    items: [
      "Government Ministries (Youth, Education, Multiculturalism, Social Affairs, etc.)",
      "Prison Cells",
      "Rehabilitation Centers",
      "DDR (Disarmament, Demobilization & Reintegration) Centers",
    ],
  },
  {
    icon: <GlobeIcon />,
    title: "Civil Society & International",
    items: [
      "NGOs",
      "Syndicates and Associations",
      "International Organizations",
      "Churches",
    ],
  },
  {
    icon: <HeartHandIcon />,
    title: "Community & Social",
    items: [
      "Orphanages",
      "Community-Based Organizations",
      "Youth Groups",
      "Local Traditional Authorities",
    ],
  },
];

const benefits = [
  {
    title: "Shared Vision",
    text: "Work with a team that shares your commitment to peace, youth, and community development.",
  },
  {
    title: "Direct Impact",
    text: "See your partnership translate into real change in classrooms, communities, and young lives.",
  },
  {
    title: "Mutual Growth",
    text: "Collaborate on programs, research, and events that benefit both organizations.",
  },
  {
    title: "Long-Term Relationship",
    text: "We believe in building partnerships that last years, not one-off collaborations.",
  },
];

/* ================= PAGE ================= */
export default function PartnerWithUsPage() {
  usePageHero({
    image:
      "/fieldwork/24.jpeg",
    eyebrow: "Get Involved",
    title: "Partner With Us",
    description:
      "APEE is open to partners who share a common vision — from schools and universities to NGOs, government ministries, and international organizations.",
    breadcrumbs: [
      { label: "Get Involved", href: "/get-involved" },
      { label: "Partner With Us" },
    ],
  });

  return (
    <div className="bg-white">
      {/* ================= INTRO ================= */}
      <section className="relative py-16 md:py-24">
        <div className="max-w-[1280px] mx-auto px-6 md:px-10">
          <div className="grid lg:grid-cols-12 gap-10 lg:gap-14 items-start">
            <div className="lg:col-span-5 lg:sticky lg:top-28">
              <span className="inline-block text-[0.7rem] font-bold uppercase tracking-[0.22em] text-[#0b4da2] mb-3">
                <span className="inline-block w-8 h-[2px] bg-[#0b4da2] align-middle mr-3" />
                Shared Vision
              </span>
              <h2 className="text-2xl md:text-3xl lg:text-[2.1rem] font-extrabold text-[#1a1a1a] tracking-tight leading-tight mb-5">
                Peace education cuts across every facet of life.
              </h2>
              <p className="text-[0.95rem] text-[#6b7686] leading-relaxed mb-6">
                We work with all structures, institutions, and organizations
                that deal with youths, the less privileged, and victims of
                conflict — because peace is built together, not alone.
              </p>
              <p className="text-[0.95rem] text-[#6b7686] leading-relaxed mb-8">
                Whether you run a school, a government program, an NGO, or a
                community initiative, there's a partnership model that fits.
              </p>
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 bg-[#0b4da2] text-white font-bold text-[0.86rem] px-6 py-3.5 rounded-full no-underline shadow-[0_8px_20px_rgba(11,77,162,0.25)] transition-all duration-200 hover:bg-[#083b7c] hover:-translate-y-0.5 hover:shadow-[0_12px_28px_rgba(11,77,162,0.35)]"
              >
                Start a Conversation
                <ArrowRightIcon />
              </Link>
            </div>

            {/* Partner types */}
            <div className="lg:col-span-7">
              <div className="grid sm:grid-cols-2 gap-5">
                {partnerTypes.map((type, i) => (
                  <div
                    key={i}
                    className="group relative bg-white rounded-2xl p-6 border border-[#e6e9ef] shadow-[0_2px_12px_rgba(11,77,162,0.05)] transition-all duration-300 hover:shadow-[0_16px_36px_rgba(11,77,162,0.14)] hover:-translate-y-1.5 hover:border-[#0b4da2]/25"
                  >
                    <div className="grid place-items-center w-11 h-11 rounded-xl bg-[#e8f0fb] text-[#0b4da2] mb-4 transition-colors duration-300 group-hover:bg-[#0b4da2] group-hover:text-white">
                      {type.icon}
                    </div>
                    <h3 className="text-[0.98rem] font-extrabold text-[#1a1a1a] mb-3 tracking-tight">
                      {type.title}
                    </h3>
                    <ul className="space-y-2">
                      {type.items.map((item, j) => (
                        <li
                          key={j}
                          className="flex items-start gap-2.5 text-[0.82rem] text-[#6b7686] leading-snug"
                        >
                          <span className="shrink-0 grid place-items-center w-4 h-4 rounded-full bg-[#e8f0fb] text-[#0b4da2] mt-0.5">
                            <CheckIcon />
                          </span>
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================= WHY PARTNER ================= */}
      <section className="relative bg-[#f7f9fc] py-16 md:py-24">
        <div className="max-w-[1280px] mx-auto px-6 md:px-10">
          <div className="text-center max-w-2xl mx-auto mb-12 md:mb-16">
            <span className="inline-block text-[0.7rem] font-bold uppercase tracking-[0.22em] text-[#0b4da2] mb-3">
              <span className="inline-block w-8 h-[2px] bg-[#0b4da2] align-middle mr-3" />
              Why Partner
            </span>
            <h2 className="text-2xl md:text-3xl lg:text-[2.1rem] font-extrabold text-[#1a1a1a] tracking-tight leading-tight">
              What you gain from partnering with APEE.
            </h2>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {benefits.map((benefit, i) => (
              <div
                key={i}
                className="bg-white rounded-2xl p-6 border border-[#e6e9ef] transition-all duration-300 hover:shadow-[0_12px_28px_rgba(11,77,162,0.10)] hover:-translate-y-1 hover:border-[#0b4da2]/25"
              >
                <div className="text-[0.72rem] font-bold text-[#0b4da2] tabular-nums mb-3">
                  {String(i + 1).padStart(2, "0")}
                </div>
                <h3 className="text-[0.95rem] font-extrabold text-[#1a1a1a] mb-2 tracking-tight">
                  {benefit.title}
                </h3>
                <p className="text-[0.84rem] text-[#6b7686] leading-relaxed">
                  {benefit.text}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ================= CTA ================= */}
      <PageCTA
        eyebrow="Let's Work Together"
        title="Ready to explore a partnership?"
        description="Reach out to discuss how your organization and APEE can collaborate on peace education, youth empowerment, and community development."
        buttons={[
          { label: "Contact Us", href: "/contact", variant: "primary" },
          {
            label: "Explore Resources",
            href: "/resources",
            variant: "secondary",
          },
        ]}
      />
    </div>
  );
}
