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

const LinkedInIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
    <path d="M4.98 3.5A2.5 2.5 0 1 1 0 3.5a2.5 2.5 0 0 1 4.98 0zM.22 8.02h4.56V24H.22V8.02zM8.34 8.02h4.37v2.18h.06c.61-1.15 2.1-2.36 4.32-2.36 4.62 0 5.47 3.04 5.47 6.99V24h-4.56v-7.1c0-1.69-.03-3.87-2.36-3.87-2.36 0-2.72 1.84-2.72 3.75V24H8.34V8.02z" />
  </svg>
);

const MailIcon = () => (
  <svg
    width="14"
    height="14"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <rect x="2" y="4" width="20" height="16" rx="2" />
    <path d="m22 6-10 7L2 6" />
  </svg>
);

const AwardIcon = () => (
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
    <circle cx="12" cy="8" r="6" />
    <path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11" />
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

const BookIcon = () => (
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
    <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
    <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
  </svg>
);

/* ================= TYPES ================= */
export type StaffMember = {
  name: string;
  role: string;
  credentials: string;
  image: string;
  tags?: string[];
};

/* ================= MEMBER CARD ================= */
function MemberCard({ member }: { member: StaffMember }) {
  return (
    <article className="group relative bg-white rounded-2xl overflow-hidden border border-[#e6e9ef] shadow-[0_2px_12px_rgba(11,77,162,0.05)] transition-all duration-300 hover:shadow-[0_16px_36px_rgba(11,77,162,0.14)] hover:-translate-y-1.5 hover:border-[#0b4da2]/25">
      <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#e8f0fb]">
        {member.image ? (
          <Image
            src={member.image}
            alt={member.name}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            className="object-cover transition-transform duration-[900ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.06]"
          />
        ) : (
          <div className="absolute inset-0 grid place-items-center text-[#0b4da2] bg-gradient-to-br from-[#e8f0fb] to-[#d4e4f7]">
            <UsersIcon />
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />

        <div className="absolute top-3 right-3 flex flex-col gap-1.5 opacity-0 translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300">
          <button
            aria-label={`${member.name} on LinkedIn`}
            className="grid place-items-center w-7 h-7 rounded-full bg-white/95 text-[#0b4da2] hover:bg-[#0b4da2] hover:text-white transition-colors duration-200"
          >
            <LinkedInIcon />
          </button>
          <button
            aria-label={`Email ${member.name}`}
            className="grid place-items-center w-7 h-7 rounded-full bg-white/95 text-[#0b4da2] hover:bg-[#0b4da2] hover:text-white transition-colors duration-200"
          >
            <MailIcon />
          </button>
        </div>

        <div className="absolute bottom-0 left-0 right-0 p-4">
          <span className="inline-block text-[0.62rem] font-bold uppercase tracking-[0.14em] text-[#8ec1ff] mb-1.5">
            {member.role}
          </span>
          <h3 className="text-[0.98rem] font-extrabold text-white leading-tight tracking-tight">
            {member.name}
          </h3>
        </div>
      </div>

      <div className="p-5">
        <p className="text-[0.84rem] text-[#6b7686] leading-relaxed line-clamp-4 mb-4">
          {member.credentials}
        </p>

        {member.tags && member.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5 pt-3.5 border-t border-[#eef1f6]">
            {member.tags.map((tag, i) => (
              <span
                key={i}
                className="text-[0.66rem] font-semibold text-[#0b4da2] bg-[#e8f0fb] px-2 py-1 rounded-full"
              >
                {tag}
              </span>
            ))}
          </div>
        )}
      </div>
    </article>
  );
}

/* ================= PAGE ================= */
export default function Staff({
  founder,
  members,
}: {
  founder: StaffMember | null;
  members: StaffMember[];
}) {
  usePageHero({
    image:
      "/fieldwork/39.jpeg",
    eyebrow: "About",
    title: "Our Staff",
    description:
      "A team of peace educators, youth leaders, researchers, and professionals driving APEE's mission forward across Cameroon.",
    breadcrumbs: [{ label: "About", href: "/about" }, { label: "Our Staff" }],
  });

  const memberCount = members.length + (founder ? 1 : 0);

  return (
    <div className="bg-white">
      {/* ================= INTRO STATS ================= */}
      <section className="relative py-14 md:py-20">
        <div className="max-w-[1280px] mx-auto px-6 md:px-10">
          <div className="grid lg:grid-cols-12 gap-10 lg:gap-14 items-start">
            <div className="lg:col-span-5">
              <span className="inline-block text-[0.7rem] font-bold uppercase tracking-[0.22em] text-[#0b4da2] mb-3">
                <span className="inline-block w-8 h-[2px] bg-[#0b4da2] align-middle mr-3" />
                The Team
              </span>
              <h2 className="text-2xl md:text-3xl lg:text-[2.1rem] font-extrabold text-[#1a1a1a] tracking-tight leading-tight mb-5">
                Diverse expertise, one shared vision.
              </h2>
              <p className="text-[0.94rem] text-[#6b7686] leading-relaxed">
                APEE's executive team brings together youth leaders, teachers,
                researchers, legal professionals, and communications specialists
                — united by a commitment to peace, education, and youth
                empowerment in Cameroon.
              </p>
            </div>

            <div className="lg:col-span-7 grid grid-cols-3 gap-5 md:gap-6">
              <div className="flex flex-col items-start gap-2">
                <div className="grid place-items-center w-10 h-10 rounded-xl bg-[#e8f0fb] text-[#0b4da2]">
                  <UsersIcon />
                </div>
                <div className="text-[1.5rem] font-extrabold text-[#0b4da2] leading-none tabular-nums">
                  {memberCount}
                </div>
                <div className="text-[0.72rem] font-semibold uppercase tracking-[0.1em] text-[#8892a3]">
                  Executive Members
                </div>
              </div>
              <div className="flex flex-col items-start gap-2">
                <div className="grid place-items-center w-10 h-10 rounded-xl bg-[#e8f0fb] text-[#0b4da2]">
                  <BookIcon />
                </div>
                <div className="text-[1.5rem] font-extrabold text-[#0b4da2] leading-none tabular-nums">
                  4
                </div>
                <div className="text-[0.72rem] font-semibold uppercase tracking-[0.1em] text-[#8892a3]">
                  Universities Represented
                </div>
              </div>
              <div className="flex flex-col items-start gap-2">
                <div className="grid place-items-center w-10 h-10 rounded-xl bg-[#e8f0fb] text-[#0b4da2]">
                  <AwardIcon />
                </div>
                <div className="text-[1.5rem] font-extrabold text-[#0b4da2] leading-none tabular-nums">
                  40+
                </div>
                <div className="text-[0.72rem] font-semibold uppercase tracking-[0.1em] text-[#8892a3]">
                  Combined Years of Experience
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================= FOUNDER FEATURE ================= */}
      {founder && (
        <section className="relative bg-[#f7f9fc] py-16 md:py-24">
          <div className="max-w-[1280px] mx-auto px-6 md:px-10">
            <div className="grid lg:grid-cols-12 gap-10 lg:gap-14 items-stretch">
              <div className="lg:col-span-5 relative rounded-2xl overflow-hidden min-h-[420px] lg:min-h-[520px] shadow-[0_16px_40px_rgba(11,77,162,0.18)]">
                {founder.image ? (
                  <Image
                    src={founder.image}
                    alt={founder.name}
                    fill
                    sizes="(max-width: 1024px) 100vw, 40vw"
                    className="object-cover"
                    priority
                  />
                ) : (
                  <div className="absolute inset-0 grid place-items-center bg-gradient-to-br from-[#0b4da2] to-[#083b7c] text-white">
                    <UsersIcon />
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-[#0b4da2]/85 via-[#0b4da2]/10 to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-6 md:p-8 text-white">
                  <span className="inline-block text-[0.68rem] font-bold uppercase tracking-[0.16em] text-[#8ec1ff] mb-2">
                    {founder.role}
                  </span>
                  <h3 className="text-[1.3rem] md:text-[1.5rem] font-extrabold leading-tight tracking-tight">
                    {founder.name}
                  </h3>
                </div>
              </div>

              <div className="lg:col-span-7 flex flex-col justify-center">
                <span className="inline-block text-[0.7rem] font-bold uppercase tracking-[0.22em] text-[#0b4da2] mb-3">
                  <span className="inline-block w-8 h-[2px] bg-[#0b4da2] align-middle mr-3" />
                  Founder's Message
                </span>
                <h2 className="text-2xl md:text-3xl lg:text-[2rem] font-extrabold text-[#1a1a1a] tracking-tight leading-tight mb-5">
                  Leading the movement for peace education in Cameroon.
                </h2>
                <p className="text-[0.95rem] text-[#3a4150] leading-relaxed mb-6">
                  {founder.credentials}
                </p>

                {founder.tags && founder.tags.length > 0 && (
                  <div className="flex flex-wrap gap-2 mb-8">
                    {founder.tags.map((tag, i) => (
                      <span
                        key={i}
                        className="inline-flex items-center gap-1.5 text-[0.72rem] font-semibold text-[#0b4da2] bg-[#e8f0fb] px-3 py-1.5 rounded-full"
                      >
                        <AwardIcon />
                        {tag}
                      </span>
                    ))}
                  </div>
                )}

                <div className="flex flex-wrap gap-3">
                  <Link
                    href="/about"
                    className="inline-flex items-center gap-2 bg-[#0b4da2] text-white font-bold text-[0.86rem] px-6 py-3.5 rounded-full no-underline shadow-[0_8px_20px_rgba(11,77,162,0.25)] transition-all duration-200 hover:bg-[#083b7c] hover:-translate-y-0.5 hover:shadow-[0_12px_28px_rgba(11,77,162,0.35)]"
                  >
                    About APEE
                    <ArrowRightIcon />
                  </Link>
                  <Link
                    href="/contact"
                    className="inline-flex items-center gap-2 bg-white text-[#0b4da2] font-bold text-[0.86rem] px-6 py-3.5 rounded-full no-underline border border-[#0b4da2]/25 transition-all duration-200 hover:bg-[#e8f0fb] hover:border-[#0b4da2] hover:-translate-y-0.5"
                  >
                    Contact Us
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ================= EXECUTIVE MEMBERS GRID ================= */}
      {members.length > 0 && (
        <section className="py-16 md:py-24">
          <div className="max-w-[1280px] mx-auto px-6 md:px-10">
            <div className="text-center max-w-2xl mx-auto mb-12 md:mb-16">
              <span className="inline-block text-[0.7rem] font-bold uppercase tracking-[0.22em] text-[#0b4da2] mb-3">
                <span className="inline-block w-8 h-[2px] bg-[#0b4da2] align-middle mr-3" />
                Executive Members
              </span>
              <h2 className="text-2xl md:text-3xl lg:text-[2.1rem] font-extrabold text-[#1a1a1a] tracking-tight leading-tight">
                Meet the People Behind APEE
              </h2>
              <p className="mt-3 text-[0.94rem] text-[#6b7686] leading-relaxed">
                A dedicated team of professionals who volunteer their time,
                expertise, and passion to advance peace and youth empowerment.
              </p>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-7">
              {members.map((member, i) => (
                <MemberCard key={i} member={member} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ================= JOIN THE TEAM ================= */}
      <section className="relative bg-[#f7f9fc] py-16 md:py-24">
        <div className="max-w-[1280px] mx-auto px-6 md:px-10">
          <div className="grid lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            <div className="lg:col-span-7">
              <span className="inline-block text-[0.7rem] font-bold uppercase tracking-[0.22em] text-[#0b4da2] mb-3">
                <span className="inline-block w-8 h-[2px] bg-[#0b4da2] align-middle mr-3" />
                Join Our Team
              </span>
              <h2 className="text-2xl md:text-3xl lg:text-[2rem] font-extrabold text-[#1a1a1a] tracking-tight leading-tight mb-5">
                Become a volunteer or intern with APEE.
              </h2>
              <p className="text-[0.95rem] text-[#3a4150] leading-relaxed mb-4">
                We welcome passionate individuals between 18 and 35 who want to
                contribute to peacebuilding, education, or community
                development. Volunteers receive free training in public speaking
                and peace thematic — and gain real field experience with our
                campaigns, peace clubs, and events.
              </p>
              <p className="text-[0.95rem] text-[#3a4150] leading-relaxed mb-8">
                Academic internship opportunities are also available for
                students whose programs align with our work.
              </p>
              <div className="flex flex-wrap gap-3">
                <Link
                  href="/internship"
                  className="inline-flex items-center gap-2 bg-[#0b4da2] text-white font-bold text-[0.86rem] px-6 py-3.5 rounded-full no-underline shadow-[0_8px_20px_rgba(11,77,162,0.25)] transition-all duration-200 hover:bg-[#083b7c] hover:-translate-y-0.5 hover:shadow-[0_12px_28px_rgba(11,77,162,0.35)]"
                >
                  Learn About Opportunities
                  <ArrowRightIcon />
                </Link>
                <Link
                  href="/get-involved/volunteer"
                  className="inline-flex items-center gap-2 bg-white text-[#0b4da2] font-bold text-[0.86rem] px-6 py-3.5 rounded-full no-underline border border-[#0b4da2]/25 transition-all duration-200 hover:bg-[#e8f0fb] hover:border-[#0b4da2] hover:-translate-y-0.5"
                >
                  Apply to Volunteer
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="relative bg-white rounded-2xl border border-[#e6e9ef] p-8 shadow-[0_8px_24px_rgba(11,77,162,0.08)]">
                <div
                  className="absolute -top-12 -right-12 w-40 h-40 rounded-full bg-[#0b4da2]/5 blur-3xl"
                  aria-hidden
                />
                <div className="relative space-y-6">
                  <div className="flex items-start gap-4">
                    <div className="grid place-items-center w-11 h-11 rounded-xl bg-[#0b4da2] text-white shrink-0">
                      <UsersIcon />
                    </div>
                    <div>
                      <div className="text-[0.95rem] font-extrabold text-[#1a1a1a] tracking-tight mb-1">
                        Real Experience
                      </div>
                      <p className="text-[0.84rem] text-[#6b7686] leading-relaxed">
                        Work directly with schools, communities, and young
                        peacebuilders.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-4 pt-6 border-t border-[#eef1f6]">
                    <div className="grid place-items-center w-11 h-11 rounded-xl bg-[#0b4da2] text-white shrink-0">
                      <BookIcon />
                    </div>
                    <div>
                      <div className="text-[0.95rem] font-extrabold text-[#1a1a1a] tracking-tight mb-1">
                        Free Training
                      </div>
                      <p className="text-[0.84rem] text-[#6b7686] leading-relaxed">
                        Public speaking, peace thematic, field preparation — all
                        provided.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-4 pt-6 border-t border-[#eef1f6]">
                    <div className="grid place-items-center w-11 h-11 rounded-xl bg-[#0b4da2] text-white shrink-0">
                      <AwardIcon />
                    </div>
                    <div>
                      <div className="text-[0.95rem] font-extrabold text-[#1a1a1a] tracking-tight mb-1">
                        Attestation
                      </div>
                      <p className="text-[0.84rem] text-[#6b7686] leading-relaxed">
                        Receive a certificate of participation for your
                        dedicated service.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <PageCTA
        eyebrow="Be Part of the Team"
        title="Help us build a more peaceful Cameroon."
        description="Whether you bring skills, time, or funding — there's a place for you in APEE's mission to empower youth and promote peace education."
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
