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

/* ================= PAGE ================= */
export default function VolunteerPage() {
  usePageHero({
    image:
      "/fieldwork/25.jpeg",
    eyebrow: "Get Involved",
    title: "Volunteer With Us",
    description:
      "Bring your time, skills, and ideas to our peacebuilding work. Volunteers are at the heart of everything we do.",
    breadcrumbs: [
      { label: "Get Involved", href: "/get-involved" },
      { label: "Volunteer" },
    ],
  });

  return (
    <div className="bg-white">
      <section className="relative py-16 md:py-24">
        <div className="max-w-[1280px] mx-auto px-6 md:px-10">
          <div className="grid lg:grid-cols-12 gap-10 lg:gap-14 items-start">
            <div className="lg:col-span-5 lg:sticky lg:top-28">
              <span className="inline-block text-[0.7rem] font-bold uppercase tracking-[0.22em] text-[#0b4da2] mb-3">
                <span className="inline-block w-8 h-[2px] bg-[#0b4da2] align-middle mr-3" />
                Join the Team
              </span>
              <h2 className="text-2xl md:text-3xl lg:text-[2.1rem] font-extrabold text-[#1a1a1a] tracking-tight leading-tight mb-5">
                Volunteers power our mission.
              </h2>
              <p className="text-[0.95rem] text-[#6b7686] leading-relaxed mb-6">
                From sensitization campaigns to peace clubs to community
                clean-ups, our volunteers are present at every step. You'll
                receive free training, real field experience, and a formal
                attestation of service.
              </p>

              <div className="flex flex-wrap gap-3">
                <Link
                  href="/internship/apply/volunteer"
                  className="inline-flex items-center gap-2 bg-[#0b4da2] text-white font-bold text-[0.86rem] px-6 py-3.5 rounded-full no-underline shadow-[0_8px_20px_rgba(11,77,162,0.25)] transition-all duration-200 hover:bg-[#083b7c] hover:-translate-y-0.5 hover:shadow-[0_12px_28px_rgba(11,77,162,0.35)]"
                >
                  Apply to Volunteer
                  <ArrowRightIcon />
                </Link>
                <Link
                  href="/internship"
                  className="inline-flex items-center gap-2 bg-white text-[#0b4da2] font-bold text-[0.86rem] px-6 py-3.5 rounded-full no-underline border border-[#0b4da2]/25 transition-all duration-200 hover:bg-[#e8f0fb] hover:border-[#0b4da2] hover:-translate-y-0.5"
                >
                  Learn More
                </Link>
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="bg-[#f7f9fc] border border-[#e6e9ef] rounded-2xl p-7 md:p-8">
                <h3 className="text-[1.02rem] font-extrabold text-[#1a1a1a] tracking-tight mb-5">
                  What you get as a volunteer
                </h3>
                <div className="grid sm:grid-cols-2 gap-5">
                  {[
                    {
                      title: "Free Training",
                      text: "Public speaking and peace thematic, delivered by experienced practitioners.",
                    },
                    {
                      title: "Real Field Work",
                      text: "Campaigns, peace clubs, and community activities — not just theory.",
                    },
                    {
                      title: "Mentorship",
                      text: "Work alongside educators, youth leaders, and peacebuilders.",
                    },
                    {
                      title: "Attestation",
                      text: "A formal certificate for your service — useful for your CV.",
                    },
                  ].map((item, i) => (
                    <div key={i} className="flex items-start gap-3">
                      <span className="shrink-0 grid place-items-center w-6 h-6 rounded-full bg-[#0b4da2] text-white mt-0.5">
                        <CheckIcon />
                      </span>
                      <div>
                        <div className="text-[0.9rem] font-bold text-[#1a1a1a] mb-1">
                          {item.title}
                        </div>
                        <p className="text-[0.84rem] text-[#6b7686] leading-relaxed">
                          {item.text}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <PageCTA
        eyebrow="Ready to Start?"
        title="Applications take about 5 minutes."
        description="Fill out the volunteer application and our team will be in touch within two weeks."
        buttons={[
          {
            label: "Apply to Volunteer",
            href: "/internship/apply/volunteer",
            variant: "primary",
          },
          {
            label: "Explore Fellowship",
            href: "/internship/apply/fellowship",
            variant: "secondary",
          },
        ]}
      />
    </div>
  );
}
