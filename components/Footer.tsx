import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Mail, MapPin, Phone } from "lucide-react";

/* ---------- Icons (Socials) ---------- */
const FacebookIcon = () => (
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
    <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
  </svg>
);

const YoutubeIcon = () => (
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
    <path d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33A2.78 2.78 0 0 0 3.4 19c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-1.92 29 29 0 0 0 .46-5.33 29 29 0 0 0-.46-5.33z" />
    <polygon points="9.75 15.02 15.5 11.75 9.75 8.48 9.75 15.02" />
  </svg>
);

const LinkedinIcon = () => (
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
    <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
    <rect x="2" y="9" width="4" height="12" />
    <circle cx="4" cy="4" r="2" />
  </svg>
);

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="apee-site-footer relative w-full overflow-hidden bg-black text-white">
      {/* Background Pattern (Subtle Grid) */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.08]"
        style={{
          backgroundImage:
            "linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)",
          backgroundSize: "40px 40px",
        }}
      />

      {/* Main Footer Content */}
      <div className="relative mx-auto max-w-[1280px] px-6 py-16 md:px-10">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-2 lg:grid-cols-4 lg:gap-8">
          {/* 1. Brand Column */}
          <div className="flex flex-col gap-6 lg:col-span-1">
            <Link href="/" className="flex items-center gap-3">
              <div className="relative flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-white p-1.5">
                <Image
                  src="/EPEE_LOGO.png"
                  alt="APEE Logo"
                  fill
                  sizes="44px"
                  className="object-contain p-1"
                />
              </div>
              <span className="text-xl font-extrabold tracking-tight text-white">
                APEE Cameroon
              </span>
            </Link>
            <p className="text-sm leading-relaxed text-slate-400">
              Association for Peace Education and Empowerment. A youth-focused,
              non-profit organization promoting a culture of peace and
              non-violence.
            </p>
            {/* Social Icons */}
            <div className="flex items-center gap-3">
              {[
                {
                  icon: <FacebookIcon />,
                  href: "https://web.facebook.com/profile.php?id=100084779528574",
                  label: "Facebook",
                },
                {
                  icon: <YoutubeIcon />,
                  href: "https://youtube.com/@apee22?si=ARa_k-_342A201P8",
                  label: "Youtube",
                },
              ].map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={social.label}
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white transition-all duration-300 hover:bg-[#2563eb] hover:text-white"
                >
                  {social.icon}
                </a>
              ))}
            </div>
          </div>

          {/* 2. Quick Links */}
          <div className="flex flex-col gap-4">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400">
              Explore
            </h3>
            <nav className="flex flex-col gap-2.5">
              <FooterLink href="/about">About Us</FooterLink>
              <FooterLink href="/projects">Our Projects</FooterLink>
              <FooterLink href="/resources">Resources</FooterLink>
              <FooterLink href="/internship">Internships</FooterLink>
              <FooterLink href="/contact">Contact Us</FooterLink>
            </nav>
          </div>

          {/* 3. Get Involved */}
          <div className="flex flex-col gap-4">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400">
              Get Involved
            </h3>
            <nav className="flex flex-col gap-2.5">
              <FooterLink href="/internship">Volunteer</FooterLink>
              <FooterLink href="/get-involved">Partner with Us</FooterLink>
              <FooterLink href="/donate">Donate</FooterLink>
              <FooterLink href="/about/faqs">FAQs</FooterLink>
            </nav>
          </div>

          {/* 4. Contact Info */}
          <div className="flex flex-col gap-4">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400">
              Contact
            </h3>
            <ul className="flex flex-col gap-3 text-sm text-slate-400">
              <li className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-slate-500" />
                <span>Yaoundé, Cameroon</span>
              </li>
              <li className="flex items-start gap-3">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-slate-500" />
                <div className="flex flex-col">
                  <a
                    href="tel:+237674773114"
                    className="transition-colors hover:text-white"
                  >
                    +237 674 773 114
                  </a>
                  <a
                    href="tel:+237620856281"
                    className="transition-colors hover:text-white"
                  >
                    +237 620 856 281
                  </a>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-slate-500" />
                <a
                  href="mailto:info@apeecameroon.org"
                  className="transition-colors hover:text-white"
                >
                  info@apeecameroon.org
                </a>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="relative border-t border-white/10 bg-zinc-950">
        <div className="mx-auto flex max-w-[1280px] flex-col items-center justify-between gap-4 px-6 py-6 text-xs text-slate-500 sm:flex-row md:px-10">
          <p>&copy; {currentYear} APEE Cameroon. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <Link
              href="/privacy"
              className="transition-colors hover:text-white"
            >
              Privacy Policy
            </Link>
            <Link href="/terms" className="transition-colors hover:text-white">
              Terms of Service
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

/* ---------- Small Helper Component for Links ---------- */
function FooterLink({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className="group inline-flex items-center gap-2 text-sm text-slate-400 transition-colors hover:text-white"
    >
      <span className="h-1 w-1 rounded-full bg-[#2563eb] opacity-0 transition-opacity duration-200 group-hover:opacity-100" />
      {children}
    </Link>
  );
}
