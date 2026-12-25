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

const AwardIcon = () => (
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
    <circle cx="12" cy="8" r="6" />
    <path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11" />
  </svg>
);

const BookIcon = () => (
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
    <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
    <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
  </svg>
);

const CompassIcon = () => (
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
    <polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76" />
  </svg>
);

const MapPinIcon = () => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M21 10c0 7-9 13-9 13S3 17 3 10a9 9 0 0 1 18 0z" />
    <circle cx="12" cy="10" r="3" />
  </svg>
);

const ClockIcon = () => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <circle cx="12" cy="12" r="10" />
    <polyline points="12 6 12 12 16 14" />
  </svg>
);

const StarIcon = () => (
  <svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 2l2.9 6.9 7.4.6-5.6 4.8 1.7 7.2L12 17.8 5.6 21.5 7.3 14.3 1.7 9.5l7.4-.6L12 2z" />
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

/* ================= DATA ================= */
const volunteerBenefits = [
  {
    icon: <GraduationIcon />,
    title: "Free Training",
    text: "Public speaking, peace thematic, and field preparation — all provided at no cost.",
  },
  {
    icon: <MegaphoneIcon />,
    title: "Real Campaign Work",
    text: "Join sensitization campaigns, school visits, community events, and peace clubs.",
  },
  {
    icon: <UsersIcon />,
    title: "Mentorship",
    text: "Work alongside experienced peacebuilders, educators, and youth leaders.",
  },
  {
    icon: <AwardIcon />,
    title: "Attestation",
    text: "Receive a formal certificate of completion for your dedicated service.",
  },
];

const skillsSought = [
  {
    label: "ICT & Digital Skills",
    detail: "Website support, social media, graphic design, data management",
  },
  {
    label: "Report Writing & Documentation",
    detail: "Activity reports, success stories, research, M&E support",
  },
  {
    label: "Youth Engagement",
    detail: "Mobilizing young people, youth leadership, mentoring",
  },
  {
    label: "Peace Education",
    detail: "Peacebuilding, conflict prevention, human rights, tolerance",
  },
  {
    label: "Team Building & Leadership",
    detail: "Facilitating teamwork, leadership development, training",
  },
  {
    label: "Public Speaking & Communication",
    detail: "Facilitation, presentations, advocacy, storytelling",
  },
  {
    label: "Project & Community Development",
    detail: "Project planning, fundraising, partnerships, mobilization",
  },
];

const whoCanJoin = [
  "Young leaders and youth advocates",
  "Students and recent graduates",
  "Teachers and educators",
  "Community volunteers",
  "Peace and development enthusiasts",
  "Community-based actors and emerging leaders",
];

const pafTopics = [
  {
    icon: <HeartIcon />,
    label: "Self-discovery, humanity & a culture of peace",
  },
  { icon: <GlobeIcon />, label: "Digital citizenship & digital peacebuilding" },
  {
    icon: <MegaphoneIcon />,
    label: "Public speaking & effective communication",
  },
  {
    icon: <CompassIcon />,
    label: "AI for self-growth & digital content creation",
  },
  { icon: <TargetIcon />, label: "Hate speech & mis/dis/mal-information" },
  { icon: <BookIcon />, label: "Fact-checking & peace storytelling" },
  {
    icon: <UsersIcon />,
    label: "Conflict prevention, management & transformation",
  },
  { icon: <CheckIcon />, label: "Alternative Dispute Resolution (ADR)" },
  { icon: <StarIcon />, label: "Leadership & social cohesion" },
  { icon: <GlobeIcon />, label: "Global citizenship & peace education" },
  { icon: <UsersIcon />, label: "Youth, Peace and Security" },
  { icon: <CompassIcon />, label: "Entrepreneurship & innovation for peace" },
  { icon: <GlobeIcon />, label: "Global opportunities" },
];

const pafFocusAreas = [
  "Conflict identification",
  "Conflict prevention",
  "Conflict management",
  "Conflict resolution",
  "Conflict transformation",
];

const PAF_APPLY_URL =
  "https://docs.google.com/forms/d/e/1FAIpQLScLveS_rbFDYaCXSn3Bj_xnS0dlMrYO14gYqMqw4MwwQ1h7QA/viewform?usp=preview";

/* ================= PAGE ================= */
export default function InternshipPage() {
  usePageHero({
    image:
      "/fieldwork/26.jpeg",
    eyebrow: "Opportunities",
    title: "Internship & Fellowship",
    description:
      "Join APEE as a volunteer, intern, or Peace Ambassador Fellow — and help us build a more peaceful, empowered Cameroon.",
    breadcrumbs: [{ label: "Internship & Fellowship" }],
  });

  return (
    <div className="bg-white">
      {/* ================= VOLUNTEER & INTERNSHIP OPPORTUNITIES ================= */}
      <section className="relative py-16 md:py-24">
        <div className="max-w-[1280px] mx-auto px-6 md:px-10">
          <div className="grid lg:grid-cols-12 gap-10 lg:gap-14 items-start">
            {/* Left: heading */}
            <div className="lg:col-span-5 lg:sticky lg:top-28">
              <span className="inline-block text-[0.7rem] font-bold uppercase tracking-[0.22em] text-[#0b4da2] mb-3">
                <span className="inline-block w-8 h-[2px] bg-[#0b4da2] align-middle mr-3" />
                Volunteer & Internship
              </span>
              <h2 className="text-2xl md:text-3xl lg:text-[2.1rem] font-extrabold text-[#1a1a1a] tracking-tight leading-tight mb-5">
                Bring your skills to the peacebuilding field.
              </h2>
              <p className="text-[0.95rem] text-[#6b7686] leading-relaxed mb-6">
                We welcome volunteers with a strong passion for peace-building
                and peace advocacy. Our volunteers take part in all
                sensitization campaigns and other activities executed during
                their period of volunteerism.
              </p>
              <p className="text-[0.95rem] text-[#6b7686] leading-relaxed mb-8">
                We also offer internship opportunities to young professionals
                and students whose academic programs align with our activities.
                APEE empowers all volunteers and interns with the skills needed
                in the field — and provides professional and academic support.
              </p>

              {/* Eligibility chip */}
              <div className="inline-flex items-center gap-2 text-[0.82rem] font-bold text-[#0b4da2] bg-[#e8f0fb] px-3.5 py-2 rounded-full mb-8">
                <UsersIcon />
                Open to ages 18 – 35
              </div>

              <div className="flex flex-wrap gap-3">
                <Link
                  href="/internship/apply/volunteer"
                  className="inline-flex items-center gap-2 bg-[#0b4da2] text-white font-bold text-[0.86rem] px-6 py-3.5 rounded-full no-underline shadow-[0_8px_20px_rgba(11,77,162,0.25)] transition-all duration-200 hover:bg-[#083b7c] hover:-translate-y-0.5 hover:shadow-[0_12px_28px_rgba(11,77,162,0.35)]"
                >
                  Apply to Volunteer
                  <ArrowRightIcon />
                </Link>
                <Link
                  href="/contact"
                  className="inline-flex items-center gap-2 bg-white text-[#0b4da2] font-bold text-[0.86rem] px-6 py-3.5 rounded-full no-underline border border-[#0b4da2]/25 transition-all duration-200 hover:bg-[#e8f0fb] hover:border-[#0b4da2] hover:-translate-y-0.5"
                >
                  Ask a Question
                </Link>
              </div>
            </div>

            {/* Right: benefits grid */}
            <div className="lg:col-span-7">
              <div className="grid sm:grid-cols-2 gap-5">
                {volunteerBenefits.map((benefit, i) => (
                  <div
                    key={i}
                    className="group relative bg-white rounded-2xl p-6 border border-[#e6e9ef] shadow-[0_2px_12px_rgba(11,77,162,0.05)] transition-all duration-300 hover:shadow-[0_16px_36px_rgba(11,77,162,0.14)] hover:-translate-y-1.5 hover:border-[#0b4da2]/25"
                  >
                    <div className="grid place-items-center w-11 h-11 rounded-xl bg-[#e8f0fb] text-[#0b4da2] mb-4 transition-colors duration-300 group-hover:bg-[#0b4da2] group-hover:text-white">
                      {benefit.icon}
                    </div>
                    <h3 className="text-[0.98rem] font-extrabold text-[#1a1a1a] mb-2.5 tracking-tight leading-snug">
                      {benefit.title}
                    </h3>
                    <p className="text-[0.85rem] text-[#6b7686] leading-relaxed">
                      {benefit.text}
                    </p>
                  </div>
                ))}
              </div>

              {/* Training note */}
              <div className="mt-8 relative bg-[#f7f9fc] border border-[#e6e9ef] rounded-2xl p-6 overflow-hidden">
                <div
                  className="absolute -top-12 -right-12 w-40 h-40 rounded-full bg-[#0b4da2]/5 blur-2xl"
                  aria-hidden
                />
                <div className="relative flex items-start gap-4">
                  <div className="shrink-0 grid place-items-center w-11 h-11 rounded-xl bg-[#0b4da2] text-white">
                    <BookIcon />
                  </div>
                  <div>
                    <h3 className="text-[0.98rem] font-extrabold text-[#1a1a1a] mb-1.5 tracking-tight">
                      Free training for every volunteer
                    </h3>
                    <p className="text-[0.86rem] text-[#6b7686] leading-relaxed">
                      Before deployment, every volunteer receives training in
                      public speaking and peace thematic. You'll be fully
                      prepared to lead campaigns and engage the public with
                      confidence.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================= SKILLS WE'RE LOOKING FOR ================= */}
      <section className="relative bg-[#f7f9fc] py-16 md:py-24">
        <div className="max-w-[1280px] mx-auto px-6 md:px-10">
          <div className="text-center max-w-2xl mx-auto mb-12 md:mb-16">
            <span className="inline-block text-[0.7rem] font-bold uppercase tracking-[0.22em] text-[#0b4da2] mb-3">
              <span className="inline-block w-8 h-[2px] bg-[#0b4da2] align-middle mr-3" />
              Skills We're Looking For
            </span>
            <h2 className="text-2xl md:text-3xl lg:text-[2.1rem] font-extrabold text-[#1a1a1a] tracking-tight leading-tight">
              Where you can make the biggest impact.
            </h2>
            <p className="mt-3 text-[0.95rem] text-[#6b7686] leading-relaxed">
              We particularly welcome volunteers with experience or interest in
              any of these areas — but we value passion above all else.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {skillsSought.map((skill, i) => (
              <div
                key={i}
                className="group flex flex-col bg-white rounded-2xl p-6 border border-[#e6e9ef] transition-all duration-300 hover:shadow-[0_16px_36px_rgba(11,77,162,0.10)] hover:-translate-y-1 hover:border-[#0b4da2]/25"
              >
                <div className="flex items-start gap-3 mb-3">
                  <span className="shrink-0 grid place-items-center w-6 h-6 rounded-full bg-[#0b4da2] text-white mt-0.5">
                    <CheckIcon />
                  </span>
                  <h3 className="text-[0.95rem] font-extrabold text-[#1a1a1a] leading-snug tracking-tight group-hover:text-[#0b4da2] transition-colors duration-200">
                    {skill.label}
                  </h3>
                </div>
                <p className="text-[0.82rem] text-[#6b7686] leading-relaxed pl-9">
                  {skill.detail}
                </p>
              </div>
            ))}
          </div>

          {/* Who can volunteer strip */}
          <div className="mt-12 max-w-4xl mx-auto text-center">
            <p className="text-[0.78rem] font-bold uppercase tracking-[0.16em] text-[#8892a3] mb-4">
              Who can volunteer
            </p>
            <div className="flex flex-wrap justify-center gap-2">
              {whoCanJoin.map((who, i) => (
                <span
                  key={i}
                  className="inline-flex items-center gap-1.5 text-[0.78rem] font-semibold text-[#0b4da2] bg-white border border-[#e6e9ef] px-3.5 py-2 rounded-full"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-[#0b4da2]" />
                  {who}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ================= APEE PEACE AMBASSADORS FELLOWSHIP ================= */}
      <section className="relative py-16 md:py-24">
        <div className="max-w-[1280px] mx-auto px-6 md:px-10">
          {/* PAF Hero */}
          <div className="relative rounded-3xl overflow-hidden bg-[#0b4da2] shadow-[0_16px_40px_rgba(11,77,162,0.18)]">
            <div
              className="absolute inset-0 opacity-[0.08] pointer-events-none"
              aria-hidden
              style={{
                backgroundImage:
                  "radial-gradient(circle at 1px 1px, white 1px, transparent 0)",
                backgroundSize: "28px 28px",
              }}
            />

            <div className="relative p-8 md:p-12 lg:p-16 text-white">
              <div className="grid lg:grid-cols-12 gap-10 lg:gap-14 items-center">
                {/* Left: title + info */}
                <div className="lg:col-span-7">
                  <span className="inline-flex items-center gap-1.5 bg-white/15 backdrop-blur-sm text-white text-[0.68rem] font-bold uppercase tracking-[0.14em] px-3 py-1.5 rounded-full mb-5">
                    <StarIcon />
                    Upcoming Program
                  </span>

                  <h2 className="text-3xl md:text-4xl lg:text-[2.4rem] font-extrabold leading-[1.1] tracking-tight mb-4">
                    APEE Peace Ambassadors Fellowship
                  </h2>

                  <p className="text-[0.9rem] md:text-[0.95rem] italic text-[#8ec1ff] mb-6">
                    "Transforming the Future Through Action"
                  </p>

                  <p className="text-[0.95rem] md:text-[1rem] text-white/85 leading-relaxed mb-7 max-w-xl">
                    A 5-week capacity-building program designed to equip young
                    people and professionals with the knowledge, skills, and
                    values needed to become effective peacebuilders, community
                    leaders, and agents of positive change.
                  </p>

                  {/* Detail chips */}
                  <div className="flex flex-wrap gap-2 mb-8">
                    <span className="inline-flex items-center gap-1.5 bg-white/10 border border-white/15 text-white text-[0.78rem] font-medium px-3.5 py-2 rounded-full">
                      <MapPinIcon />
                      Obili, Yaoundé
                    </span>
                    <span className="inline-flex items-center gap-1.5 bg-white/10 border border-white/15 text-white text-[0.78rem] font-medium px-3.5 py-2 rounded-full">
                      <UsersIcon />
                      Ages 18+
                    </span>
                    <span className="inline-flex items-center gap-1.5 bg-white/10 border border-white/15 text-white text-[0.78rem] font-medium px-3.5 py-2 rounded-full">
                      <ClockIcon />5 weeks
                    </span>
                    <span className="inline-flex items-center gap-1.5 bg-white/10 border border-white/15 text-white text-[0.78rem] font-medium px-3.5 py-2 rounded-full">
                      <AwardIcon />
                      Certificate awarded
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-3">
                    <Link
                      href="/internship/apply/fellowship"
                      className="inline-flex items-center gap-2 bg-white text-[#0b4da2] font-bold text-[0.88rem] px-6 py-3.5 rounded-full no-underline shadow-[0_8px_20px_rgba(0,0,0,0.15)] transition-all duration-200 hover:bg-[#e8f0fb] hover:-translate-y-0.5"
                    >
                      Apply to the Fellowship
                      <ArrowRightIcon />
                    </Link>
                    <a
                      href={PAF_APPLY_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm border border-white/40 text-white font-bold text-[0.88rem] px-6 py-3.5 rounded-full no-underline transition-all duration-200 hover:bg-white/20 hover:-translate-y-0.5"
                    >
                      External Form
                    </a>
                  </div>
                </div>

                {/* Right: focus areas */}
                <div className="lg:col-span-5">
                  <div className="bg-white/5 backdrop-blur-sm border border-white/15 rounded-2xl p-6 md:p-7">
                    <p className="text-[0.7rem] font-bold uppercase tracking-[0.16em] text-[#8ec1ff] mb-4">
                      Key Focus Areas
                    </p>
                    <ul className="space-y-2.5">
                      {pafFocusAreas.map((area, i) => (
                        <li
                          key={i}
                          className="flex items-start gap-2.5 text-[0.88rem] text-white/90 leading-snug"
                        >
                          <span className="shrink-0 grid place-items-center w-4 h-4 rounded-full bg-[#8ec1ff]/20 text-[#8ec1ff] mt-0.5">
                            <CheckIcon />
                          </span>
                          {area}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* What you'll learn */}
          <div className="mt-12 md:mt-16">
            <div className="text-center max-w-2xl mx-auto mb-10 md:mb-12">
              <span className="inline-block text-[0.7rem] font-bold uppercase tracking-[0.22em] text-[#0b4da2] mb-3">
                <span className="inline-block w-8 h-[2px] bg-[#0b4da2] align-middle mr-3" />
                Curriculum
              </span>
              <h3 className="text-2xl md:text-3xl font-extrabold text-[#1a1a1a] tracking-tight leading-tight">
                What you'll learn
              </h3>
              <p className="mt-3 text-[0.94rem] text-[#6b7686] leading-relaxed">
                A 5-week immersive curriculum spanning peace, technology,
                leadership, and personal growth.
              </p>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {pafTopics.map((topic, i) => (
                <div
                  key={i}
                  className="group flex items-start gap-3 bg-white rounded-xl p-4 border border-[#e6e9ef] transition-all duration-200 hover:border-[#0b4da2]/25 hover:bg-[#f7f9fc]"
                >
                  <span className="shrink-0 grid place-items-center w-8 h-8 rounded-lg bg-[#e8f0fb] text-[#0b4da2] transition-colors duration-200 group-hover:bg-[#0b4da2] group-hover:text-white">
                    {topic.icon}
                  </span>
                  <span className="text-[0.86rem] text-[#3a4150] leading-snug font-medium pt-1">
                    {topic.label}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Who can apply */}
          <div className="mt-12 md:mt-16 bg-[#f7f9fc] border border-[#e6e9ef] rounded-2xl p-7 md:p-10">
            <div className="grid lg:grid-cols-12 gap-8 lg:gap-12 items-center">
              <div className="lg:col-span-5">
                <span className="inline-block text-[0.7rem] font-bold uppercase tracking-[0.22em] text-[#0b4da2] mb-3">
                  <span className="inline-block w-8 h-[2px] bg-[#0b4da2] align-middle mr-3" />
                  Eligibility
                </span>
                <h3 className="text-2xl md:text-[1.6rem] font-extrabold text-[#1a1a1a] tracking-tight leading-tight mb-3">
                  Who can apply
                </h3>
                <p className="text-[0.9rem] text-[#6b7686] leading-relaxed">
                  The Fellowship is open to individuals 18 years and above who
                  are passionate about peacebuilding, youth empowerment, and
                  community development.
                </p>
              </div>

              <div className="lg:col-span-7">
                <div className="grid sm:grid-cols-2 gap-3">
                  {whoCanJoin.map((who, i) => (
                    <div
                      key={i}
                      className="flex items-start gap-3 bg-white rounded-xl p-3.5 border border-[#e6e9ef]"
                    >
                      <span className="shrink-0 grid place-items-center w-5 h-5 rounded-full bg-[#0b4da2] text-white mt-0.5">
                        <CheckIcon />
                      </span>
                      <span className="text-[0.85rem] text-[#3a4150] leading-snug font-medium">
                        {who}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================= CTA ================= */}
      <PageCTA
        eyebrow="Ready to Apply?"
        title="Join a growing community of peacebuilders."
        description="Whether you volunteer, intern, or join the Peace Ambassadors Fellowship — you'll be part of a movement transforming the future through action."
        buttons={[
          {
            label: "Apply to Volunteer",
            href: "/internship/apply/volunteer",
            variant: "primary",
          },
          {
            label: "Apply to Fellowship",
            href: "/internship/apply/fellowship",
            variant: "secondary",
          },
        ]}
      />
    </div>
  );
}
