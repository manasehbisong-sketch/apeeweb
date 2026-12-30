"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CalendarDays, Clock } from "lucide-react";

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

export default function LatestNews({ articles }: { articles: Article[] }) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [started, setStarted] = useState(false);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setStarted(true);
          obs.disconnect();
        }
      },
      { threshold: 0.1 },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  // Don't render the section if there are no articles
  if (!articles || articles.length === 0) return null;

  const featured = articles[0];
  const secondary = articles.slice(1, 3);

  return (
    <section
      ref={sectionRef}
      className="apee-news relative w-full bg-[#faf8f3] py-20 md:py-28"
      aria-labelledby="news-heading"
    >
      <div className="mx-auto max-w-[1280px] px-6 md:px-10">
        {/* Header */}
        <div className="mb-12 flex flex-col md:flex-row md:items-end md:justify-between gap-6">
          <div>
            <p className="inline-block text-[0.7rem] font-bold uppercase tracking-[0.22em] text-[#0b4da2] mb-3">
              <span className="inline-block w-8 h-[2px] bg-[#0b4da2] align-middle mr-3" />
              From the field
            </p>
            <h2
              id="news-heading"
              className="text-3xl font-extrabold tracking-tight text-[#1a1a1a] md:text-4xl"
            >
              Latest Articles
            </h2>
          </div>

          <Link
            href="/resources?kind=blog"
            className="group inline-flex items-center gap-2 text-[#0b4da2] font-bold text-sm no-underline transition-all duration-200 hover:gap-3"
          >
            View all articles
            <span className="grid place-items-center w-6 h-6 rounded-full bg-[#0b4da2]/10 transition-colors group-hover:bg-[#0b4da2] group-hover:text-white">
              <ArrowRight className="h-3 w-3" />
            </span>
          </Link>
        </div>

        {/* Bento Layout Grid */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-8">
          {/* 1. FEATURED ARTICLE */}
          <div
            className={`lg:col-span-7 transition-all duration-1000 ease-out ${
              started ? "opacity-100 translate-y-0" : "opacity-0 translate-y-12"
            }`}
          >
            <Link
              href={`/resources/blog/${featured.slug}`}
              className="group relative flex h-full min-h-[400px] flex-col justify-end overflow-hidden rounded-[2rem] bg-slate-900 shadow-xl lg:min-h-[500px]"
            >
              {/* Image */}
              {featured.cover_image ? (
                <Image
                  src={featured.cover_image}
                  alt={featured.title}
                  fill
                  sizes="(max-width: 1024px) 100vw, 60vw"
                  className="object-cover transition-transform duration-[1500ms] ease-out group-hover:scale-105"
                />
              ) : (
                <div className="absolute inset-0 bg-gradient-to-br from-[#0b4da2] to-[#082f66]" />
              )}

              {/* Gradient Overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-black/10" />

              {/* Content */}
              <div className="relative z-10 p-8 md:p-10">
                <div className="mb-4 flex flex-wrap items-center gap-4 text-xs font-medium text-white/80">
                  <span className="flex items-center gap-1.5">
                    <CalendarDays className="h-3.5 w-3.5" />
                    {featured.published_at
                      ? new Date(featured.published_at).toLocaleDateString(
                          "en-US",
                          { month: "short", day: "numeric", year: "numeric" },
                        )
                      : "Recent"}
                  </span>
                  {featured.read_time && (
                    <span className="flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5" />
                      {featured.read_time} min read
                    </span>
                  )}
                </div>

                <h3 className="mb-3 text-2xl font-extrabold leading-tight tracking-tight text-white md:text-3xl lg:text-4xl group-hover:text-[#8ec1ff] transition-colors duration-300">
                  {featured.title}
                </h3>

                {featured.description && (
                  <p className="line-clamp-2 max-w-2xl text-sm leading-relaxed text-white/80 md:text-base">
                    {featured.description}
                  </p>
                )}
              </div>
            </Link>
          </div>

          {/* 2. SECONDARY ARTICLES */}
          <div className="flex flex-col gap-6 lg:col-span-5 lg:gap-8">
            {secondary.map((article, index) => (
              <div
                key={article.id}
                className={`h-full transition-all duration-1000 ease-out ${
                  started
                    ? "opacity-100 translate-x-0"
                    : "opacity-0 translate-x-12"
                }`}
                style={{ transitionDelay: `${200 + index * 150}ms` }}
              >
                <Link
                  href={`/resources/blog/${article.slug}`}
                  className="group flex h-full flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg sm:flex-row"
                >
                  {/* Thumbnail */}
                  <div className="relative h-48 w-full shrink-0 overflow-hidden bg-slate-100 sm:h-auto sm:w-2/5">
                    {article.cover_image ? (
                      <Image
                        src={article.cover_image}
                        alt={article.title}
                        fill
                        sizes="(max-width: 640px) 100vw, 20vw"
                        className="object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                    ) : (
                      <div className="absolute inset-0 bg-gradient-to-br from-slate-100 to-slate-200" />
                    )}
                  </div>

                  {/* Content */}
                  <div className="flex flex-1 flex-col justify-center p-6">
                    <p className="mb-2 text-xs font-semibold text-[#0b4da2]">
                      {article.published_at
                        ? new Date(article.published_at).toLocaleDateString(
                            "en-US",
                            { month: "short", day: "numeric" },
                          )
                        : "Recent"}
                    </p>
                    <h3 className="mb-2 line-clamp-2 text-lg font-bold leading-snug tracking-tight text-[#1a1a1a] group-hover:text-[#0b4da2] transition-colors">
                      {article.title}
                    </h3>
                    {article.description && (
                      <p className="line-clamp-2 text-sm text-slate-500">
                        {article.description}
                      </p>
                    )}
                  </div>
                </Link>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
