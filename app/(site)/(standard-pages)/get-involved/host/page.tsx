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

/* ================= DATA ================= */
const venueTypes = [
  "Auditoriums",
  "Town halls",
  "Conference halls",
  "College premises",
  "Church premises",
  "Playgrounds",
  "Community centers",
  "Other suitable spaces",
];

const eventTypes = [
  "Sensitization campaigns",
  "Peace club sessions",
  "Public speaking masterclasses",
  "Youth dialogues & workshops",
  "International day commemorations",
  "Community clean-up activities",
  "Volunteer training sessions",
  "Inter-college peace events",
];

/* ================= PAGE ================= */
export default function HostActivitiesPage() {
  usePageHero({
    image:
      "/fieldwork/21.jpeg",
    eyebrow: "Get Involved",
    title: "Host Our Activities",
    description:
      "Do you have a space that can host our peace activities? We'd be glad to work with you — for a workshop, a campaign, or a community event.",
    breadcrumbs: [
      { label: "Get Involved", href: "/get-involved" },
      { label: "Host Our Activities" },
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
                Offer a Space
              </span>
              <h2 className="text-2xl md:text-3xl lg:text-[2.1rem] font-extrabold text-[#1a1a1a] tracking-tight leading-tight mb-5">
                Every great campaign needs a great venue.
              </h2>
              <p className="text-[0.95rem] text-[#6b7686] leading-relaxed mb-8">
                If you have an open space that can host our peace activities, we
                shall be glad to work with you. Whether it's a one-time event or
                a recurring program, hosting is a direct way to contribute to
                peacebuilding in your community.
              </p>

              <Link
                href="/contact"
                className="inline-flex items-center gap-2 bg-[#0b4da2] text-white font-bold text-[0.86rem] px-6 py-3.5 rounded-full no-underline shadow-[0_8px_20px_rgba(11,77,162,0.25)] transition-all duration-200 hover:bg-[#083b7c] hover:-translate-y-0.5 hover:shadow-[0_12px_28px_rgba(11,77,162,0.35)]"
              >
                Offer a Venue
                <ArrowRightIcon />
              </Link>
            </div>

            <div className="lg:col-span-7">
              {/* What we look for */}
              <div className="bg-[#f7f9fc] border border-[#e6e9ef] rounded-2xl p-6 md:p-7 mb-6">
                <div className="flex items-start gap-4 mb-5">
                  <div className="shrink-0 grid place-items-center w-11 h-11 rounded-xl bg-[#0b4da2] text-white">
                    <BuildingIcon />
                  </div>
                  <div>
                    <h3 className="text-[1.02rem] font-extrabold text-[#1a1a1a] tracking-tight mb-1.5">
                      Spaces we work in
                    </h3>
                    <p className="text-[0.86rem] text-[#6b7686] leading-relaxed">
                      Our event venues include, but are not limited to:
                    </p>
                  </div>
                </div>
                <div className="grid sm:grid-cols-2 gap-2">
                  {venueTypes.map((v) => (
                    <div key={v} className="flex items-start gap-2.5 py-1.5">
                      <span className="shrink-0 grid place-items-center w-4 h-4 rounded-full bg-[#0b4da2] text-white mt-0.5">
                        <CheckIcon />
                      </span>
                      <span className="text-[0.85rem] text-[#3a4150] leading-snug font-medium">
                        {v}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Events we host */}
              <div className="bg-white border border-[#e6e9ef] rounded-2xl p-6 md:p-7">
                <h3 className="text-[1.02rem] font-extrabold text-[#1a1a1a] tracking-tight mb-4">
                  Activities we host
                </h3>
                <div className="flex flex-wrap gap-2">
                  {eventTypes.map((e) => (
                    <span
                      key={e}
                      className="inline-flex items-center gap-1.5 text-[0.78rem] font-semibold text-[#0b4da2] bg-[#e8f0fb] px-3 py-1.5 rounded-full"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-[#0b4da2]" />
                      {e}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================= CTA ================= */}
      <PageCTA
        eyebrow="Ready to Host?"
        title="Have a space? Let's put it to work."
        description="Get in touch and we'll discuss how your venue can support our next campaign, workshop, or community event."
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
