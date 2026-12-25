// lib/types/home.ts

export type HeroSlide = {
  id: string;
  eyebrow: string;
  title: string;
  description: string;
  image: string;
  cta_label: string;
  cta_href: string;
  cta_secondary_label: string | null;
  cta_secondary_href: string | null;
};

export type Stat = {
  id: string;
  label: string;
  value: string;
  display_order: number;
};

export type Program = {
  id: string;
  slug: string;
  title: string;
  image: string | null;
  location: string | null;
  status: string;
  badge: string | null;
  category: string | null;
};

export type Partner = {
  id: string;
  name: string;
  logo_url: string | null;
};

export type Article = {
  id: string;
  slug: string;
  title: string;
  description: string;
  cover_image: string | null;
  published_at: string | null;
  read_time: number | null;
  author: string | null;
};
