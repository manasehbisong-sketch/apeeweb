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

const RadioIcon = () => (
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
    <circle cx="12" cy="12" r="2" />
    <path d="M16.24 7.76a6 6 0 0 1 0 8.49m-8.48-.01a6 6 0 0 1 0-8.49m11.31-2.82a10 10 0 0 1 0 14.14m-14.14 0a10 10 0 0 1 0-14.14" />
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

const CalendarIcon = () => (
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
    <rect x="3" y="4" width="18" height="18" rx="2" />
    <line x1="16" y1="2" x2="16" y2="6" />
    <line x1="8" y1="2" x2="8" y2="6" />
    <line x1="3" y1="10" x2="21" y2="10" />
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

/* ================= DATA ================= */
const eventCategories = [
  {
    icon: <MicIcon />,
    title: "Speaking & Training",
    items: [
      "Conferences",
      "Training sessions",
      "Seminars and workshops",
      "Orientations / Matriculations",
      "Graduation ceremonies",
    ],
  },
  {
    icon: <RadioIcon />,
    title: "Media & Online",
    items: [
      "Radio and television programs",
      "Podcasts and interviews",
      "Online campaigns",
      "Webinars",
      "Social media collaborations",
    ],
  },
  {
    icon: <UsersIcon />,
    title: "Community & Youth",
    items: [
      "Sensitization campaigns",
      "Youth mentorship",
      "Rehabilitation programs",
      "Youth camps",
      "Primary and secondary school activities",
    ],
  },
  {
    icon: <CalendarIcon />,
    title: "Projects & Partnerships",
    items: [
      "Project execution",
      "Community development projects",
      "Meetings and consultations",
      "Co-hosted events",
    ],
  },
];

/* ================= PAGE ================= */
export default function InviteUsPage() {
  usePageHero({
    image:
      "/fieldwork/22.jpeg",
    eyebrow: "Get Involved",
    title: "Invite Us for an Event",
    description:
      "We are open to invitations for events, activities, or projects that align with our mission and vision — organized anywhere in the world.",
    breadcrumbs: [
      { label: "Get Involved", href: "/get-involved" },
      { label: "Invite Us" },
    ],
  });

  return (
    <div className="bg-white">
      {/* ================= INTRO + CATEGORIES ================= */}
      <section className="relative py-16 md:py-24">
        <div className="max-w-[1280px] mx-auto px-6 md:px-10">
          <div className="max-w-3xl mx-auto text-center mb-12 md:mb-16">
            <span className="inline-block text-[0.7rem] font-bold uppercase tracking-[0.22em] text-[#0b4da2] mb-3">
              <span className="inline-block w-8 h-[2px] bg-[#0b4da2] align-middle mr-3" />
              We Say Yes To
            </span>
            <h2 className="text-2xl md:text-3xl lg:text-[2.1rem] font-extrabold text-[#1a1a1a] tracking-tight leading-tight mb-4">
              Events we honour invitations for.
            </h2>
            <p className="text-[0.95rem] text-[#6b7686] leading-relaxed">
              If your event aligns with our mission, we'd be glad to hear from
              you. We accept invitations across a wide range of formats.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 gap-6 md:gap-7">
            {eventCategories.map((cat, i) => (
              <div
                key={i}
                className="group relative bg-white rounded-2xl p-7 border border-[#e6e9ef] shadow-[0_2px_12px_rgba(11,77,162,0.05)] transition-all duration-300 hover:shadow-[0_16px_36px_rgba(11,77,162,0.14)] hover:-translate-y-1.5 hover:border-[#0b4da2]/25"
              >
                <div className="grid place-items-center w-12 h-12 rounded-xl bg-[#e8f0fb] text-[#0b4da2] mb-5 transition-colors duration-300 group-hover:bg-[#0b4da2] group-hover:text-white">
                  {cat.icon}
                </div>
                <h3 className="text-[1.02rem] font-extrabold text-[#1a1a1a] mb-4 tracking-tight">
                  {cat.title}
                </h3>
                <ul className="space-y-2">
                  {cat.items.map((item, j) => (
                    <li
                      key={j}
                      className="flex items-start gap-2.5 text-[0.85rem] text-[#6b7686] leading-snug"
                    >
                      <span className="shrink-0 w-1.5 h-1.5 rounded-full bg-[#0b4da2] mt-2" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ================= GLOBAL REACH ================= */}
      <section className="relative bg-[#f7f9fc] py-16 md:py-24">
        <div className="max-w-[1280px] mx-auto px-6 md:px-10">
          <div className="grid lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            <div className="lg:col-span-5">
              <span className="inline-block text-[0.7rem] font-bold uppercase tracking-[0.22em] text-[#0b4da2] mb-3">
                <span className="inline-block w-8 h-[2px] bg-[#0b4da2] align-middle mr-3" />
                Anywhere in the World
              </span>
              <h2 className="text-2xl md:text-3xl lg:text-[2rem] font-extrabold text-[#1a1a1a] tracking-tight leading-tight mb-5">
                Based in Yaoundé, ready to travel.
              </h2>
              <p className="text-[0.95rem] text-[#3a4150] leading-relaxed mb-6">
                Our team has delivered sessions in person and virtually across
                Cameroon. We also accept invitations from organizations abroad
                for conferences, webinars, and international collaborations.
              </p>
              <div className="flex flex-wrap gap-3">
                <Link
                  href="/contact"
                  className="inline-flex items-center gap-2 bg-[#0b4da2] text-white font-bold text-[0.86rem] px-6 py-3.5 rounded-full no-underline shadow-[0_8px_20px_rgba(11,77,162,0.25)] transition-all duration-200 hover:bg-[#083b7c] hover:-translate-y-0.5"
                >
                  Send an Invitation
                  <ArrowRightIcon />
                </Link>
                <Link
                  href="/about/our-staff"
                  className="inline-flex items-center gap-2 bg-white text-[#0b4da2] font-bold text-[0.86rem] px-6 py-3.5 rounded-full no-underline border border-[#0b4da2]/25 transition-all duration-200 hover:bg-[#e8f0fb] hover:border-[#0b4da2] hover:-translate-y-0.5"
                >
                  Meet Our Speakers
                </Link>
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="bg-white rounded-2xl border border-[#e6e9ef] p-7 md:p-8 shadow-[0_8px_24px_rgba(11,77,162,0.06)]">
                <div className="flex items-start gap-4">
                  <div className="shrink-0 grid place-items-center w-12 h-12 rounded-xl bg-[#0b4da2] text-white">
                    <GlobeIcon />
                  </div>
                  <div>
                    <h3 className="text-[1rem] font-extrabold text-[#1a1a1a] tracking-tight mb-2.5">
                      What to include in your invitation
                    </h3>
                    <ul className="space-y-2">
                      {[
                        "Name and type of event",
                        "Date, time, and duration",
                        "Location (physical or virtual)",
                        "Expected audience and size",
                        "The specific role you'd like us to play",
                        "Any logistical details (travel, materials, honorarium)",
                      ].map((item, i) => (
                        <li
                          key={i}
                          className="flex items-start gap-2.5 text-[0.86rem] text-[#3a4150] leading-snug"
                        >
                          <span className="shrink-0 w-1.5 h-1.5 rounded-full bg-[#0b4da2] mt-2" />
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================= CTA ================= */}
      <PageCTA
        eyebrow="Send an Invitation"
        title="Planning something we should be part of?"
        description="Reach out with the details and we'll get back to you as soon as possible."
        buttons={[
          { label: "Contact Us", href: "/contact", variant: "primary" },
          {
            label: "Other Ways to Help",
            href: "/get-involved",
            variant: "secondary",
          },
        ]}
      />
    </div>
  );
}
