/**
 * Master list of public site pages.
 *
 * This is the SINGLE source of truth for:
 *  - Admin "pick a page" dropdowns (hero CTAs, FAQ links, etc.)
 *  - A future sitemap.xml generator
 *  - Anywhere else that needs the shape of the public site
 *
 * Rules:
 *  - Only PUBLIC pages. No /admin, no API routes, no auth.
 *  - `href` is what you store in the DB. Treat as stable.
 *  - `label` is the human-readable name shown in admin pickers.
 *  - `group` is used to visually cluster options in dropdowns.
 *  - `kind` is optional metadata — use it to filter the picker
 *    (e.g. hero CTAs might exclude blog detail pages).
 */

export type PageKind =
  | "home"
  | "landing"
  | "listing"
  | "detail"
  | "form"
  | "legal";

export type SitemapEntry = {
  /** Path stored in the DB. Always starts with `/`. */
  href: string;
  /** Human-readable name shown in admin pickers. */
  label: string;
  /** Visual grouping in dropdowns. */
  group: string;
  /** Optional — narrow down where this page makes sense as a target. */
  kind: PageKind;
};

export const SITEMAP: SitemapEntry[] = [
  // ---- Main ----
  { href: "/", label: "Home", group: "Main", kind: "home" },
  { href: "/about", label: "About", group: "Main", kind: "landing" },
  { href: "/contact", label: "Contact", group: "Main", kind: "form" },
  { href: "/donate", label: "Donate", group: "Main", kind: "form" },

  // ---- About ----
  { href: "/about/who-we-are", label: "Who we are", group: "About", kind: "landing" },
  { href: "/about/what-we-do", label: "What we do", group: "About", kind: "landing" },
  { href: "/about/our-staff", label: "Our staff", group: "About", kind: "listing" },
  { href: "/about/partners", label: "Partners", group: "About", kind: "listing" },
  { href: "/about/gallery", label: "Gallery", group: "About", kind: "listing" },
  { href: "/about/faqs", label: "FAQs", group: "About", kind: "listing" },

  // ---- Projects ----
  { href: "/projects", label: "Projects", group: "Projects", kind: "listing" },
  { href: "/projects?filter=flagship", label: "Flagship projects", group: "Projects", kind: "listing" },
  { href: "/projects?filter=active", label: "Current projects", group: "Projects", kind: "listing" },
  { href: "/projects?filter=previous", label: "Previous projects", group: "Projects", kind: "listing" },

  // ---- Resources ----
  { href: "/resources", label: "Resources", group: "Resources", kind: "listing" },
  { href: "/resources/publications", label: "Publications", group: "Resources", kind: "listing" },
  { href: "/resources/blog", label: "Blog", group: "Resources", kind: "listing" },
  { href: "/resources/policy-briefs", label: "Policy briefs", group: "Resources", kind: "listing" },
  { href: "/resources/strategic-plan", label: "Strategic plan", group: "Resources", kind: "detail" },
  { href: "/resources/annual-reports", label: "Annual reports", group: "Resources", kind: "listing" },
  { href: "/resources/constitution", label: "Constitution", group: "Resources", kind: "detail" },

  // ---- Get involved ----
  { href: "/get-involved", label: "Get involved", group: "Get involved", kind: "landing" },
  { href: "/get-involved/partner", label: "Partner with us", group: "Get involved", kind: "form" },
  { href: "/get-involved/host", label: "Host our activities", group: "Get involved", kind: "form" },
  { href: "/get-involved/invite", label: "Invite us for an event", group: "Get involved", kind: "form" },
  { href: "/get-involved/volunteer", label: "Volunteer with us", group: "Get involved", kind: "form" },
  { href: "/internship", label: "Internship & fellowship", group: "Get involved", kind: "landing" },
  { href: "/internship/apply/volunteer", label: "Apply as volunteer", group: "Get involved", kind: "form" },

  // ---- Legal ----
  { href: "/privacy", label: "Privacy policy", group: "Legal", kind: "legal" },
  { href: "/terms", label: "Terms of use", group: "Legal", kind: "legal" },
];

/* ---------------------------------------------------------------- */

/**
 * Group order for dropdown rendering. Anything not listed sorts last.
 */
export const SITEMAP_GROUP_ORDER: string[] = [
  "Main",
  "About",
  "Projects",
  "Resources",
  "Get involved",
  "Legal",
];

/**
 * Lookup by href. Use this when you have a stored href and need the label.
 * Returns undefined if the href isn't in the sitemap (e.g. an external link
 * or a detail page like /projects/my-slug that the editor typed manually).
 */
export function findSitemapEntry(href: string): SitemapEntry | undefined {
  return SITEMAP.find((e) => e.href === href);
}

/**
 * Filter helper for different picker contexts.
 *  - `hero`  — most CTAs; excludes legal pages.
 *  - `faq`   — broader; includes everything.
 *  - `nav`   — only landing/listing pages (no forms, no legal).
 */
export function filterSitemap(
  context: "hero" | "faq" | "nav" = "faq",
): SitemapEntry[] {
  switch (context) {
    case "hero":
      return SITEMAP.filter((e) => e.kind !== "legal");
    case "nav":
      return SITEMAP.filter(
        (e) => e.kind === "landing" || e.kind === "listing",
      );
    case "faq":
    default:
      return SITEMAP;
  }
}
