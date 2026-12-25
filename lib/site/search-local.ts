import { SITEMAP, type SitemapEntry } from "./sitemap";

export type LocalHit = {
  type: "page";
  id: string;
  title: string;
  subtitle: string;
  excerpt: null;
  image: null;
  href: string;
  hrefKind: "internal";
  published_at: null;
};

/**
 * Fuzzy-ish search against the local sitemap.
 *
 * - Case-insensitive, whitespace-tolerant
 * - Multi-term: "about staff" matches both words anywhere in the label
 * - Matches label, group, and href
 * - Ranks: exact label → label starts-with → label contains → group → href
 */
export function searchSitemap(query: string, limit = 5): LocalHit[] {
  const q = query.trim().toLowerCase();
  if (q.length < 2) return [];

  const terms = q.split(/\s+/).filter(Boolean);
  if (terms.length === 0) return [];

  const scored = SITEMAP.map((e) => {
    const label = e.label.toLowerCase();
    const href = e.href.toLowerCase();
    const group = e.group.toLowerCase();

    // Every term must appear somewhere in the entry — otherwise skip it.
    // This is what makes "about staff" match the "Our staff" page
    // (label has "staff", group has "about") without matching random
    // entries that only contain "about".
    const haystack = `${label} ${group} ${href}`;
    if (!terms.every((t) => haystack.includes(t))) return null;

    let score = 0;

    if (terms.length === 1) {
      // Single-term — the original tiered scoring
      if (label === q) score = 100;
      else if (label.startsWith(q)) score = 80;
      else if (label.includes(q)) score = 60;
      else if (group.includes(q)) score = 40;
      else if (href.includes(q)) score = 30;
    } else {
      // Multi-term — reward when *all* terms hit the label,
      // or the phrase appears verbatim.
      if (label === q) score = 100;
      else if (label.startsWith(q)) score = 90;
      else if (label.includes(q)) score = 80;
      else if (terms.every((t) => label.includes(t))) score = 70;
      else if (terms.every((t) => group.includes(t))) score = 50;
      else if (label.includes(terms[0])) score = 45;
      else score = 35;
    }

    // Small tiebreaker: shorter labels are usually more relevant.
    score -= Math.min(label.length, 20) * 0.1;

    return { entry: e, score };
  })
    .filter((x): x is { entry: SitemapEntry; score: number } => x !== null)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);

  return scored.map(({ entry }) => ({
    type: "page",
    id: entry.href,
    title: entry.label,
    subtitle: entry.group,
    excerpt: null,
    image: null,
    href: entry.href,
    hrefKind: "internal",
    published_at: null,
  }));
}
