import type { ReactNode } from "react";

/* ================= ITEM ================= */

/** Content types a resource can have. Tighten/expand to match your data. */
export type ResourceContentType =
  | "article"
  | "video"
  | "podcast"
  | "pdf"
  | "link"
  | "newsletter"
  | "publication"
  | "brief"
  | "blog"
  | "other";

export type ResourceListingItem = {
  id: string;
  title: string;
  description: string;
  href: string;

  /**
   * Content type of this item. Used by ResourceListing to choose layout,
   * badge label, icon, and filter behavior. Optional because some data
   * sources (and older rows) don't provide it — the component should
   * fall back to a sensible default (e.g. "article").
   */
  contentType?: ResourceContentType | string;

  /* Optional metadata — component renders what's present */
  coverImage?: string;
  publishedAt?: string;
  author?: string;
  fileSize?: string;
  pageCount?: number;
  readTime?: number;

  /** Short pills shown on the row/card */
  tags?: string[];
  /** SDG or category chips shown in the featured card */
  chips?: string[];

  /** A quote/recommendation/highlight shown in the featured card and rows */
  highlight?: string;
  /** A bullet list of highlights (mainly for newsletter issues) */
  bullets?: string[];

  /** Feature this item at the top of the page */
  featured?: boolean;

  /** Optional issue/volume number (newsletter) */
  issueNumber?: number;
};

/* ================= FILTER CONFIG ================= */
export type FilterMode = "tags" | "years" | "topics" | "chips" | "none";

export type ResourceListingFilter = {
  /** Where the pill values come from */
  mode: FilterMode;
  /** Label to show above the pill group (optional) */
  label?: string;
};

/* ================= CTA CONFIG ================= */
export type ResourceListingCTA = {
  eyebrow?: string;
  title: string;
  description: string;
  buttons?: {
    label: string;
    href: string;
    variant?: "primary" | "secondary";
  }[];
};

/* ================= MAIN CONFIG ================= */
export type ResourceListingConfig = {
  /* Hero */
  hero: {
    image: string;
    eyebrow: string;
    title: string;
    description: string;
    breadcrumbs: { label: string; href?: string }[];
  };

  /* Intro (below hero, above featured) */
  intro?: {
    eyebrow?: string;
    heading: string;
    description?: string;
  };

  /* Item presentation */
  layout: "grid" | "list";

  /** What the featured card should show */
  featuredLabel?: string;
  /** Render featured card even if only 1 item exists */
  alwaysShowFeatured?: boolean;

  /* Filter */
  filter?: ResourceListingFilter;

  /* Search */
  searchPlaceholder?: string;
  /** Hide the search input entirely */
  hideSearch?: boolean;

  /* Empty state */
  emptyTitle?: string;
  emptyDescription?: string;

  /* Bottom CTA */
  cta: ResourceListingCTA;

  /* Row-specific options */
  rowVariant?: "publication" | "brief" | "newsletter" | "blog" | "generic";
};

/* ================= MAIN COMPONENT PROPS ================= */
export type ResourceListingProps = {
  items: ResourceListingItem[];
  config: ResourceListingConfig;
  /** Optional extra content rendered between the grid and the CTA */
  footerSlot?: ReactNode;
};
