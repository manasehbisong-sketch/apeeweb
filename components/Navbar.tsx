"use client";

import { useEffect, useState, useRef, useCallback } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import type { JSX } from "react";
import { SearchDialog } from "@/components/site/search-dialog";

/* ================= NAV DATA ================= */
type NavChild = { label: string; href: string; description?: string };
type NavItem = {
  label: string;
  href?: string;
  children?: NavChild[];
  /** Optional short blurb shown in the desktop mega-menu featured panel. */
  blurb?: string;
};

const navItems: NavItem[] = [
  { label: "Home", href: "/" },
  {
    label: "About",
    blurb:
      "Learn who we are, the people behind APEE Cameroon, and the values that drive our work.",
    children: [
      { label: "About Us", href: "/about", description: "Our mission, vision and story" },
      { label: "Who We Are", href: "/about/who-we-are", description: "Leadership and team" },
      { label: "What We Do", href: "/about/what-we-do", description: "Programs and impact" },
      { label: "Our Staff", href: "/about/our-staff", description: "Meet the team" },
      { label: "Partners", href: "/about/partners", description: "Organizations we work with" },
      { label: "Photo Gallery", href: "/about/gallery", description: "Moments from the field" },
      { label: "FAQs", href: "/about/faqs", description: "Common questions answered" },
    ],
  },
  {
    label: "Projects",
    blurb:
      "From flagship initiatives to active and completed work — explore the projects shaping education in Cameroon.",
    children: [
      { label: "Our Projects", href: "/projects", description: "All projects overview" },
      { label: "Flagship Projects", href: "/projects?filter=flagship", description: "Signature initiatives" },
      { label: "Current Projects", href: "/projects?filter=active", description: "Ongoing work" },
      { label: "Previous Projects", href: "/projects?filter=previous", description: "Completed archive" },
    ],
  },
  {
    label: "Resources",
    blurb:
      "Publications, policy briefs, reports and tools for educators, partners and the public.",
    children: [
      { label: "Publications", href: "/resources/publications", description: "Research and reports" },
      { label: "Blog", href: "/resources/blog", description: "Stories and updates" },
      { label: "Policy Briefs", href: "/resources/policy-briefs", description: "Policy analysis" },
      { label: "Strategic Plan", href: "/resources/strategic-plan", description: "Our roadmap" },
      { label: "Annual Reports", href: "/resources/annual-reports", description: "Yearly impact" },
      { label: "Our Constitution", href: "/resources/constitution", description: "Governing document" },
    ],
  },
  { label: "Internship & Fellowship", href: "/internship" },
  {
    label: "Get Involved",
    blurb:
      "Partner with us, host an activity, invite us to an event, or volunteer your time.",
    children: [
      { label: "Partner With Us", href: "/get-involved/partner", description: "Collaborate with APEE" },
      { label: "Host Our Activities", href: "/get-involved/host", description: "Bring us to your community" },
      { label: "Invite Us for an Event", href: "/get-involved/invite", description: "Speaking and workshops" },
      { label: "Volunteer With Us", href: "/get-involved/volunteer", description: "Give your time" },
    ],
  },
  { label: "Contact", href: "/contact" },
];

function isNavItemActive(item: NavItem, pathname: string) {
  if (item.href) return pathname === item.href;
  return (
    item.children?.some(({ href }) => isHrefActive(href, pathname)) ?? false
  );
}

function isHrefActive(href: string, pathname: string) {
  const path = href.split("?")[0];
  return pathname === path || pathname.startsWith(`${path}/`);
}

function isNavChildActive(href: string, pathname: string) {
  return pathname === href.split("?")[0];
}

const contactInfo = {
  email: "info@apeecameroon.org",
  phone: "(+237) 673885590",
};

const socials = [
  { label: "Facebook", href: "https://facebook.com", icon: "facebook" },
  { label: "Twitter", href: "https://twitter.com", icon: "twitter" },
  { label: "LinkedIn", href: "https://linkedin.com", icon: "linkedin" },
  { label: "Instagram", href: "https://instagram.com", icon: "instagram" },
];

/* ================= ICONS (unchanged) ================= */
const MenuIcon = () => (
  <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
    <line x1="3" y1="6" x2="21" y2="6" />
    <line x1="3" y1="12" x2="21" y2="12" />
    <line x1="3" y1="18" x2="21" y2="18" />
  </svg>
);

const CloseIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
    <line x1="6" y1="6" x2="18" y2="18" />
    <line x1="18" y1="6" x2="6" y2="18" />
  </svg>
);

const ChevronIcon = ({ className }: { className?: string }) => (
  <svg className={className} width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="6 9 12 15 18 9" />
  </svg>
);

const SearchIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="11" cy="11" r="8" />
    <line x1="21" y1="21" x2="16.65" y2="16.65" />
  </svg>
);

const MailIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="4" width="20" height="16" rx="2" />
    <path d="m22 6-10 7L2 6" />
  </svg>
);

const PhoneIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.9.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z" />
  </svg>
);

const HeartIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 21s-7.5-4.5-9.5-9C1 8.5 3 5 6.5 5c2 0 3.5 1 5.5 3.5C14 6 15.5 5 17.5 5 21 5 23 8.5 21.5 12c-2 4.5-9.5 9-9.5 9z" />
  </svg>
);

const ArrowIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="5" y1="12" x2="19" y2="12" />
    <polyline points="12 5 19 12 12 19" />
  </svg>
);

const SocialIcon = ({ name }: { name: string }) => {
  const icons: Record<string, JSX.Element> = {
    facebook: (
      <path d="M22 12a10 10 0 1 0-11.56 9.88v-6.99H7.9V12h2.54V9.8c0-2.5 1.49-3.89 3.77-3.89 1.09 0 2.24.2 2.24.2v2.46h-1.26c-1.24 0-1.63.77-1.63 1.56V12h2.78l-.44 2.89h-2.34v6.99A10 10 0 0 0 22 12z" />
    ),
    twitter: (
      <path d="M18.9 2h3.3l-7.2 8.24L23.4 22h-6.63l-5.19-6.79L5.64 22H2.33l7.71-8.81L1.5 2h6.8l4.69 6.2L18.9 2zm-1.16 18h1.83L7.34 3.9H5.38L17.74 20z" />
    ),
    linkedin: (
      <path d="M4.98 3.5A2.5 2.5 0 1 1 0 3.5a2.5 2.5 0 0 1 4.98 0zM.22 8.02h4.56V24H.22V8.02zM8.34 8.02h4.37v2.18h.06c.61-1.15 2.1-2.36 4.32-2.36 4.62 0 5.47 3.04 5.47 6.99V24h-4.56v-7.1c0-1.69-.03-3.87-2.36-3.87-2.36 0-2.72 1.84-2.72 3.75V24H8.34V8.02z" />
    ),
    instagram: (
      <path d="M12 2.16c3.2 0 3.58.01 4.85.07 1.17.05 1.8.25 2.23.41.56.22.96.48 1.38.9.42.42.68.82.9 1.38.16.42.36 1.06.41 2.23.06 1.27.07 1.65.07 4.85s-.01 3.58-.07 4.85c-.05 1.17-.25 1.8-.41 2.23-.22.56-.48.96-.9 1.38-.42.42-.82.68-1.38.9-.42.16-1.06.36-2.23.41-1.27.06-1.65.07-4.85.07s-3.58-.01-4.85-.07c-1.17-.05-1.8-.25-2.23-.41a3.72 3.72 0 0 1-1.38-.9 3.72 3.72 0 0 1-.9-1.38c-.16-.42-.36-1.06-.41-2.23C2.17 15.58 2.16 15.2 2.16 12s.01-3.58.07-4.85c.05-1.17.25-1.8.41-2.23.22-.56.48-.96.9-1.38.42-.42.82-.68 1.38-.9.42-.16 1.06-.36 2.23-.41C8.42 2.17 8.8 2.16 12 2.16zM12 0C8.74 0 8.33.01 7.05.07 5.78.13 4.9.33 4.14.63c-.79.31-1.46.72-2.13 1.38A5.9 5.9 0 0 0 .63 4.14C.33 4.9.13 5.78.07 7.05.01 8.33 0 8.74 0 12s.01 3.67.07 4.95c.06 1.27.26 2.15.56 2.91.31.79.72 1.46 1.38 2.13a5.9 5.9 0 0 0 2.13 1.38c.76.3 1.64.5 2.91.56C8.33 23.99 8.74 24 12 24s3.67-.01 4.95-.07c1.27-.06 2.15-.26 2.91-.56a5.9 5.9 0 0 0 2.13-1.38 5.9 5.9 0 0 0 1.38-2.13c.3-.76.5-1.64.56-2.91.06-1.28.07-1.69.07-4.95s-.01-3.67-.07-4.95c-.06-1.27-.26-2.15-.56-2.91a5.9 5.9 0 0 0-1.38-2.13A5.9 5.9 0 0 0 19.86.63c-.76-.3-1.64-.5-2.91-.56C15.67.01 15.26 0 12 0zm0 5.84A6.16 6.16 0 1 0 18.16 12 6.16 6.16 0 0 0 12 5.84zm0 10.16A4 4 0 1 1 16 12a4 4 0 0 1-4 4zm7.85-10.4a1.44 1.44 0 1 1-1.44-1.44 1.44 1.44 0 0 1 1.44 1.44z" />
    ),
  };
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
      {icons[name]}
    </svg>
  );
};

/* ================= BRAND (unchanged) ================= */
function Brand({
  size = "md",
  variant = "light",
  priority = false,
}: {
  size?: "sm" | "md" | "lg";
  variant?: "light" | "dark";
  priority?: boolean;
}) {
  const logoSize = size === "lg" ? "h-12" : size === "sm" ? "h-8" : "h-9";
  const titleSize =
    size === "lg"
      ? "text-base sm:text-lg"
      : size === "sm"
        ? "text-xs"
        : "text-sm sm:text-[0.95rem]";
  const subSize =
    size === "lg" ? "text-[0.62rem]" : size === "sm" ? "text-[0.55rem]" : "text-[0.58rem]";

  const titleColor = variant === "dark" ? "text-white" : "text-[#0b4da2]";
  const subColor = variant === "dark" ? "text-white/70" : "text-slate-500";
  const dividerColor = variant === "dark" ? "bg-white/25" : "bg-slate-200";

  return (
    <Link
      href="/"
      className="flex shrink-0 items-center gap-2.5 no-underline sm:gap-3"
      aria-label="APEE Cameroon — Home"
    >
      <Image
        src="/EPEE_LOGO.png"
        alt="APEE Cameroon logo"
        width={160}
        height={52}
        priority={priority}
        className={`${logoSize} w-auto object-contain`}
      />
      <span className={`h-7 w-px ${dividerColor}`} aria-hidden />
      <span className="flex flex-col leading-none">
        <span
          className={`font-extrabold tracking-tight ${titleSize} ${titleColor}`}
          style={{ letterSpacing: "-0.01em" }}
        >
          APEE CAMEROON
        </span>
        <span
          className={`mt-1 font-semibold uppercase tracking-[0.14em] ${subSize} ${subColor}`}
        >
          Education · Opportunity
        </span>
      </span>
    </Link>
  );
}

/* ================= COMPONENT ================= */
export default function Navbar() {
  const pathname = usePathname();
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [openMobileItem, setOpenMobileItem] = useState<string | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const hoverTimer = useRef<NodeJS.Timeout | null>(null);
  const headerRef = useRef<HTMLElement | null>(null);

  /* Close everything on route change */
  useEffect(() => {
    setSidebarOpen(false);
    setOpenDropdown(null);
    setOpenMobileItem(null);
    setSearchOpen(false);
  }, [pathname]);

  /* Lock body scroll when drawer open */
  useEffect(() => {
    document.body.style.overflow = sidebarOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [sidebarOpen]);

  /* Cmd/Ctrl + K opens search; Escape closes overlays */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen(true);
      }
      if (e.key === "Escape") {
        setOpenDropdown(null);
        setSidebarOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  /* Click outside closes desktop dropdown */
  useEffect(() => {
    if (!openDropdown) return;
    const onClick = (e: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setOpenDropdown(null);
      }
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, [openDropdown]);

  const clearHoverTimer = () => {
    if (hoverTimer.current) {
      clearTimeout(hoverTimer.current);
      hoverTimer.current = null;
    }
  };

  const handleMouseEnter = useCallback((label: string) => {
    clearHoverTimer();
    setOpenDropdown(label);
  }, []);

  const handleMouseLeave = useCallback(() => {
    clearHoverTimer();
    hoverTimer.current = setTimeout(() => setOpenDropdown(null), 140);
  }, []);

  const toggleMobileItem = (label: string) =>
    setOpenMobileItem((prev) => (prev === label ? null : label));

  const openSearchFromDrawer = () => {
    setSidebarOpen(false);
    setTimeout(() => setSearchOpen(true), 300);
  };

  /* Keyboard navigation between top-level items */
  const onTopLevelKeyDown = (
    e: React.KeyboardEvent<HTMLElement>,
    index: number,
  ) => {
    const items = navItems;
    if (e.key === "ArrowRight") {
      e.preventDefault();
      const next = items[(index + 1) % items.length];
      const el = document.querySelector<HTMLElement>(
        `[data-nav-index="${(index + 1) % items.length}"]`,
      );
      el?.focus();
      if (next.children) setOpenDropdown(next.label);
      else setOpenDropdown(null);
    }
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      const prevIndex = (index - 1 + items.length) % items.length;
      const prev = items[prevIndex];
      const el = document.querySelector<HTMLElement>(
        `[data-nav-index="${prevIndex}"]`,
      );
      el?.focus();
      if (prev.children) setOpenDropdown(prev.label);
      else setOpenDropdown(null);
    }
    if (e.key === "Escape") {
      setOpenDropdown(null);
      (e.currentTarget as HTMLElement).blur();
    }
  };

  return (
    <>
      {/* ============ HEADER ============ */}
      <header
        ref={headerRef}
        className="apee-site-header sticky top-0 z-[1000] w-full bg-white/95 backdrop-blur-md shadow-[0_1px_0_rgba(11,77,162,0.06),0_8px_24px_-12px_rgba(11,77,162,0.12)]"
        style={{ WebkitBackdropFilter: "blur(12px)" }}
      >
        {/* ---------- TOP ROW (desktop only) ---------- */}
        <div className="hidden min-[961px]:block bg-[#0a0f1a] text-white">
          <div className="max-w-[1280px] mx-auto px-5 h-[68px] flex items-center justify-between gap-6">
            <Brand size="lg" variant="dark" priority />

            <div className="flex items-center gap-6">
              <a
                href={`mailto:${contactInfo.email}`}
                className="group flex items-center gap-2.5 text-[0.82rem] font-medium text-white/80 no-underline whitespace-nowrap transition-colors duration-200 hover:text-white"
              >
                <span className="grid place-items-center w-8 h-8 rounded-full bg-white/10 ring-1 ring-white/10 transition-all duration-200 group-hover:bg-[#0b4da2] group-hover:ring-[#0b4da2]">
                  <MailIcon />
                </span>
                <span className="flex flex-col leading-tight">
                  <span className="text-[0.6rem] uppercase tracking-[0.14em] text-white/50 font-semibold">
                    Send Us an Email
                  </span>
                  <span>{contactInfo.email}</span>
                </span>
              </a>

              <a
                href={`tel:${contactInfo.phone.replace(/[^\d+]/g, "")}`}
                className="group flex items-center gap-2.5 text-[0.82rem] font-medium text-white/80 no-underline whitespace-nowrap transition-colors duration-200 hover:text-white"
              >
                <span className="grid place-items-center w-8 h-8 rounded-full bg-white/10 ring-1 ring-white/10 transition-all duration-200 group-hover:bg-[#0b4da2] group-hover:ring-[#0b4da2]">
                  <PhoneIcon />
                </span>
                <span className="flex flex-col leading-tight">
                  <span className="text-[0.6rem] uppercase tracking-[0.14em] text-white/50 font-semibold">
                    Call Us
                  </span>
                  <span>{contactInfo.phone}</span>
                </span>
              </a>

              <span className="w-px h-7 bg-white/15" />

              <Link
                href="/donate"
                className="group inline-flex items-center gap-1.5 bg-[#0b4da2] text-white font-bold text-[0.82rem] px-5 py-2 rounded-full no-underline whitespace-nowrap shadow-[0_4px_14px_-2px_rgba(11,77,162,0.5)] ring-1 ring-white/10 transition-all duration-200 hover:bg-[#0a3c8a] hover:-translate-y-px hover:shadow-[0_8px_20px_-4px_rgba(11,77,162,0.6)] max-[1080px]:px-4 max-[1080px]:text-[0.78rem]"
              >
                <HeartIcon />
                Donate
                <span className="transition-transform duration-200 group-hover:translate-x-0.5">
                  <ArrowIcon />
                </span>
              </Link>
            </div>
          </div>
        </div>

        {/* ---------- BOTTOM ROW ---------- */}
        <div className="border-b border-[#e6e9ef]">
          <div className="max-w-[1280px] mx-auto h-[64px] px-5 grid grid-cols-[auto_1fr_auto] items-center gap-4 max-[960px]:h-[68px] max-[960px]:grid-cols-[44px_1fr_auto] max-[960px]:px-3.5">
            {/* LEFT — hamburger on mobile */}
            <div className="flex items-center">
              <button
                className="hidden max-[960px]:grid place-items-center bg-transparent border-none cursor-pointer p-1.5 text-[#0b4da2] rounded-lg transition-colors hover:bg-[#e8f0fb] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0b4da2]/40"
                aria-label="Open menu"
                aria-expanded={sidebarOpen}
                onClick={() => setSidebarOpen(true)}
              >
                <MenuIcon />
              </button>
            </div>

            {/* CENTER — mobile brand */}
            <div className="hidden max-[960px]:flex justify-center items-center">
              <Brand size="md" variant="light" priority />
            </div>

            {/* CENTER — desktop nav */}
            <nav
              className="apee-main-nav flex justify-center items-center gap-0.5 max-[960px]:hidden"
              aria-label="Main navigation"
            >
              {navItems.map((item, index) =>
                item.children ? (
                  <div
                    key={item.label}
                    className="relative"
                    onMouseEnter={() => handleMouseEnter(item.label)}
                    onMouseLeave={handleMouseLeave}
                  >
                    <button
                      data-nav-index={index}
                      data-active={isNavItemActive(item, pathname)}
                      onKeyDown={(e) => onTopLevelKeyDown(e, index)}
                      className={`relative inline-flex items-center gap-1 px-3.5 py-2.5 text-[0.88rem] font-semibold rounded-lg bg-transparent border-none cursor-pointer font-[inherit] whitespace-nowrap transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0b4da2]/40 max-[1080px]:px-2.5 max-[1080px]:text-[0.83rem] ${
                        openDropdown === item.label
                          ? "text-[#0b4da2] bg-[#e8f0fb]"
                          : "text-[#1a1a1a] hover:text-[#0b4da2] hover:bg-[#e8f0fb]"
                      }`}
                      aria-haspopup="true"
                      aria-expanded={openDropdown === item.label}
                      onClick={() =>
                        setOpenDropdown((p) =>
                          p === item.label ? null : item.label,
                        )
                      }
                    >
                      {item.label}
                      <ChevronIcon
                        className={`transition-transform duration-300 ${
                          openDropdown === item.label
                            ? "rotate-180"
                            : "group-hover:rotate-180"
                        }`}
                      />
                      <span
                        className={`pointer-events-none absolute inset-x-2.5 -bottom-px h-[2px] rounded-full bg-[#0b4da2] origin-center transition-transform duration-300 ${
                          openDropdown === item.label
                            ? "scale-x-100"
                            : "scale-x-0"
                        }`}
                        aria-hidden
                      />
                    </button>

                    {/* ---------- DESKTOP MEGA MENU ---------- */}
                    <div
                      role="menu"
                      aria-label={`${item.label} menu`}
                      className={`apee-mega-menu fixed w-[min(880px,calc(100vw-2rem))] origin-top rounded-2xl bg-white ring-1 ring-black/[0.06] shadow-[0_24px_60px_-12px_rgba(11,77,162,0.22),0_8px_20px_-8px_rgba(0,0,0,0.08)] overflow-hidden transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                        openDropdown === item.label
                          ? "opacity-100 visible translate-y-0 scale-100"
                          : "opacity-0 invisible -translate-y-2 scale-[0.985] pointer-events-none"
                      }`}
                      onMouseEnter={clearHoverTimer}
                      onMouseLeave={handleMouseLeave}
                    >
                      <div className="grid grid-cols-[1fr_260px]">
                        {/* Child links grid */}
                        <div className="p-5">
                          <p className="m-0 mb-3 px-2 text-[0.62rem] font-bold uppercase tracking-[0.16em] text-slate-400">
                            {item.label}
                          </p>
                          <div className="grid grid-cols-2 gap-1.5">
                            {item.children.map((child) => (
                              <Link
                                key={child.href}
                                href={child.href}
                                data-active={isNavChildActive(child.href, pathname)}
                                role="menuitem"
                                className="apee-nav-child-link group/link flex items-start gap-3 rounded-xl px-3 py-2.5 no-underline transition-colors duration-200 hover:bg-[#e8f0fb] focus-visible:outline-none focus-visible:bg-[#e8f0fb] focus-visible:ring-2 focus-visible:ring-[#0b4da2]/40"
                              >
                                <span className="mt-1 grid place-items-center w-7 h-7 shrink-0 rounded-lg bg-[#f2f6fc] text-[#0b4da2] ring-1 ring-[#e1e9f7] transition-all duration-200 group-hover/link:bg-[#0b4da2] group-hover/link:text-white group-hover/link:ring-[#0b4da2]">
                                  <ArrowIcon />
                                </span>
                                <span className="flex flex-col min-w-0">
                                  <span className="text-[0.86rem] font-semibold text-[#0f172a] transition-colors group-hover/link:text-[#0b4da2]">
                                    {child.label}
                                  </span>
                                  {child.description && (
                                    <span className="mt-0.5 text-[0.74rem] leading-snug text-slate-500 truncate">
                                      {child.description}
                                    </span>
                                  )}
                                </span>
                              </Link>
                            ))}
                          </div>
                        </div>

                        {/* Featured panel */}
                        <div className="relative p-5 bg-gradient-to-br from-[#0b4da2] to-[#083b7c] text-white overflow-hidden">
                          <div
                            className="pointer-events-none absolute -right-10 -top-10 w-40 h-40 rounded-full bg-white/10 blur-2xl"
                            aria-hidden
                          />
                          <div
                            className="pointer-events-none absolute -left-6 bottom-0 w-28 h-28 rounded-full bg-white/5 blur-xl"
                            aria-hidden
                          />
                          <p className="m-0 text-[0.62rem] font-bold uppercase tracking-[0.18em] text-white/60">
                            Explore
                          </p>
                          <p className="mt-2 mb-4 text-[0.95rem] font-semibold leading-snug">
                            {item.blurb ?? `Discover everything under ${item.label}.`}
                          </p>
                          <Link
                            href={item.children[0].href}
                            className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3.5 py-2 text-[0.78rem] font-semibold text-white no-underline ring-1 ring-white/20 transition-all duration-200 hover:bg-white hover:text-[#0b4da2]"
                          >
                            Start exploring
                            <ArrowIcon />
                          </Link>
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div key={item.label} className="relative">
                    <Link
                      data-nav-index={index}
                      data-active={isNavItemActive(item, pathname)}
                      onKeyDown={(e) => onTopLevelKeyDown(e, index)}
                      href={item.href!}
                      className="inline-flex items-center gap-1 px-3.5 py-2.5 text-[0.88rem] font-semibold text-[#1a1a1a] no-underline rounded-lg whitespace-nowrap transition-colors duration-200 hover:text-[#0b4da2] hover:bg-[#e8f0fb] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0b4da2]/40 max-[1080px]:px-2.5 max-[1080px]:text-[0.83rem]"
                    >
                      {item.label}
                    </Link>
                  </div>
                ),
              )}

              {/* Divider + Search */}
              <span className="w-px h-6 bg-[#e6e9ef] ml-5 mr-2" aria-hidden />
              <button
                type="button"
                aria-label="Search"
                aria-haspopup="dialog"
                aria-expanded={searchOpen}
                onClick={() => setSearchOpen(true)}
                className="group/search inline-flex items-center gap-1.5 rounded-full bg-transparent border-none cursor-pointer px-2 py-1 text-[#1a1a1a] transition-colors duration-200 hover:text-[#0b4da2] hover:bg-[#e8f0fb] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0b4da2]/40"
              >
                <span className="grid place-items-center w-7 h-7 rounded-full">
                  <SearchIcon />
                </span>
                <kbd className="hidden rounded border border-[#e6e9ef] bg-[#f7f9fc] px-1.5 py-0.5 text-[10px] font-medium text-slate-500 group-hover/search:border-[#cfe0f7] lg:inline-block">
                  ⌘K
                </kbd>
              </button>
            </nav>

            {/* RIGHT — Donate (mobile only) */}
            <div className="flex items-center justify-end">
              <Link
                href="/donate"
                className="hidden max-[960px]:inline-flex items-center gap-1.5 bg-[#0b4da2] text-white font-bold text-[0.82rem] px-4 py-2.5 rounded-full no-underline whitespace-nowrap shadow-[0_4px_12px_rgba(11,77,162,0.25)] transition-all duration-200 hover:bg-[#083b7c] max-[380px]:px-3 max-[380px]:py-2 max-[380px]:text-[0.78rem]"
              >
                <HeartIcon />
                <span className="max-[380px]:hidden">Donate</span>
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Overlay */}
      <div
        className={`apee-mobile-overlay fixed inset-0 bg-[rgba(10,20,40,0.5)] backdrop-blur-[2px] z-[1100] transition-all duration-300 ${
          sidebarOpen ? "opacity-100 visible" : "opacity-0 invisible"
        }`}
        onClick={() => setSidebarOpen(false)}
        aria-hidden={!sidebarOpen}
      />

      {/* ============ MOBILE SIDEBAR ============ */}
      <aside
        className={`apee-mobile-drawer fixed top-0 left-0 bottom-0 w-[min(88vw,360px)] bg-white z-[1200] flex flex-col overflow-y-auto shadow-[8px_0_40px_rgba(0,0,0,0.18)] transition-transform duration-[380ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
        aria-hidden={!sidebarOpen}
        aria-label="Mobile navigation"
      >
        <div className="sticky top-0 z-10 flex items-center justify-between px-4 py-3 border-b border-[#eef1f6] bg-white/95 backdrop-blur-md">
          <Brand size="sm" variant="light" />
          <button
            className="grid place-items-center w-[34px] h-[34px] rounded-lg border-none bg-slate-100 text-slate-700 cursor-pointer transition-colors duration-200 hover:bg-slate-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0b4da2]/40"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close menu"
          >
            <CloseIcon />
          </button>
        </div>

        {/* Mobile search trigger */}
        <div className="px-4 pt-3">
          <button
            type="button"
            onClick={openSearchFromDrawer}
            className="flex w-full items-center gap-2.5 rounded-xl border border-[#e1e6ee] bg-[#f7f9fc] px-3 py-2.5 text-sm text-slate-500 transition-all hover:bg-white hover:text-slate-700 hover:border-[#cfe0f7] hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0b4da2]/40"
            aria-label="Search the site"
          >
            <SearchIcon />
            <span className="flex-1 text-left">Search the site…</span>
            <kbd className="hidden rounded border border-[#e6e9ef] bg-white px-1.5 py-0.5 text-[10px] font-medium text-slate-400 sm:inline-block">
              ⌘K
            </kbd>
          </button>
        </div>

        <nav className="flex-1 py-2">
          {navItems.map((item) =>
            item.children ? (
              <div key={item.label} className="border-b border-[#f2f4f8]">
                <button
                  data-active={isNavItemActive(item, pathname)}
                  className="flex items-center justify-between w-full px-5 py-3.5 text-[0.95rem] font-semibold text-[#1a1a1a] bg-transparent border-none text-left cursor-pointer font-[inherit] transition-colors duration-[180ms] hover:bg-[#e8f0fb] hover:text-[#0b4da2] focus-visible:outline-none focus-visible:bg-[#e8f0fb]"
                  onClick={() => toggleMobileItem(item.label)}
                  aria-expanded={openMobileItem === item.label}
                  aria-controls={`mobile-panel-${item.label}`}
                >
                  {item.label}
                  <ChevronIcon
                    className={`transition-transform duration-300 ${
                      openMobileItem === item.label ? "rotate-180" : ""
                    }`}
                  />
                </button>
                <div
                  id={`mobile-panel-${item.label}`}
                  className={`bg-[#f7f9fc] overflow-hidden transition-[max-height] duration-[400ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    openMobileItem === item.label ? "max-h-[720px]" : "max-h-0"
                  }`}
                >
                  <div className="py-1.5">
                    {item.children.map((child, i) => (
                      <Link
                        key={child.href}
                        href={child.href}
                        data-active={isNavChildActive(child.href, pathname)}
                        style={{
                          transitionDelay:
                            openMobileItem === item.label
                              ? `${i * 30}ms`
                              : "0ms",
                        }}
                        className={`flex items-start gap-2.5 py-[11px] pr-5 pl-9 text-[0.88rem] font-medium text-[#45505f] no-underline border-l-[3px] border-transparent transition-all duration-[200ms] hover:bg-[#e8f0fb] hover:text-[#0b4da2] hover:border-l-[#0b4da2] ${
                          openMobileItem === item.label
                            ? "opacity-100 translate-x-0"
                            : "opacity-0 -translate-x-2"
                        }`}
                      >
                        <span className="mt-1 text-[#9aa7b8]">›</span>
                        <span className="flex flex-col">
                          <span>{child.label}</span>
                          {child.description && (
                            <span className="mt-0.5 text-[0.72rem] text-slate-400">
                              {child.description}
                            </span>
                          )}
                        </span>
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div key={item.label} className="border-b border-[#f2f4f8]">
                <Link
                  href={item.href!}
                  data-active={isNavItemActive(item, pathname)}
                  className="flex items-center justify-between w-full px-5 py-3.5 text-[0.95rem] font-semibold text-[#1a1a1a] no-underline transition-colors duration-[180ms] hover:bg-[#e8f0fb] hover:text-[#0b4da2]"
                >
                  {item.label}
                </Link>
              </div>
            ),
          )}
        </nav>

        <div className="px-5 pt-[18px] pb-6 border-t border-[#eef1f6] bg-[#f9fafc]">
          <p className="text-[0.72rem] font-bold uppercase tracking-[1px] text-[#8892a3] m-0 mb-2">
            Get in touch
          </p>
          <a
            href={`mailto:${contactInfo.email}`}
            className="flex items-center gap-2.5 text-[0.86rem] text-[#1a1a1a] no-underline py-1.5 transition-colors duration-[180ms] hover:text-[#0b4da2]"
          >
            <MailIcon /> {contactInfo.email}
          </a>
          <a
            href={`tel:${contactInfo.phone.replace(/[^\d+]/g, "")}`}
            className="flex items-center gap-2.5 text-[0.86rem] text-[#1a1a1a] no-underline py-1.5 transition-colors duration-[180ms] hover:text-[#0b4da2]"
          >
            <PhoneIcon /> {contactInfo.phone}
          </a>

          <p className="text-[0.72rem] font-bold uppercase tracking-[1px] text-[#8892a3] m-0 mt-[18px] mb-2">
            Follow us
          </p>
          <div className="flex gap-2.5 mt-1.5">
            {socials.map((s) => (
              <a
                key={s.label}
                href={s.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={s.label}
                className="grid place-items-center w-[38px] h-[38px] rounded-full bg-white border border-[#e1e6ee] text-[#0b4da2] transition-all duration-200 hover:bg-[#0b4da2] hover:text-white hover:-translate-y-0.5 hover:shadow-[0_6px_16px_-4px_rgba(11,77,162,0.45)]"
              >
                <SocialIcon name={s.icon} />
              </a>
            ))}
          </div>
        </div>
      </aside>

      {/* ============ SEARCH DIALOG ============ */}
      <SearchDialog open={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}
