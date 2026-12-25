"use client";

import { useMemo } from "react";

type Props = {
  text: string | null | undefined;
  query: string;
  className?: string;
  maxLength?: number;
};

export function Highlight({
  text,
  query,
  className = "rounded bg-amber-100 px-0.5 text-slate-900",
  maxLength,
}: Props) {
  const segments = useMemo(() => {
    if (!text) return [] as { text: string; match: boolean }[];

    const q = query.trim();
    if (!q) return [{ text, match: false }];

    const terms = q
      .split(/\s+/)
      .filter(Boolean)
      .sort((a, b) => b.length - a.length)
      .map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));

    if (terms.length === 0) return [{ text, match: false }];

    const re = new RegExp(`(${terms.join("|")})`, "gi");
    let working = text;

    if (maxLength && working.length > maxLength) {
      const firstMatch = working.search(re);
      if (firstMatch >= 0) {
        const start = Math.max(0, firstMatch - Math.floor(maxLength / 3));
        const end = Math.min(working.length, start + maxLength);
        working =
          (start > 0 ? "…" : "") +
          working.slice(start, end) +
          (end < working.length ? "…" : "");
      } else {
        working = working.slice(0, maxLength) + "…";
      }
    }

    const parts: { text: string; match: boolean }[] = [];
    let lastIndex = 0;
    let m: RegExpExecArray | null;
    re.lastIndex = 0;

    while ((m = re.exec(working)) !== null) {
      if (m.index > lastIndex) {
        parts.push({ text: working.slice(lastIndex, m.index), match: false });
      }
      parts.push({ text: m[0], match: true });
      lastIndex = m.index + m[0].length;
      if (m[0].length === 0) re.lastIndex++;
    }
    if (lastIndex < working.length) {
      parts.push({ text: working.slice(lastIndex), match: false });
    }

    return parts;
  }, [text, query, maxLength]);

  if (!text) return null;
  if (segments.length === 0) return <>{text}</>;

  return (
    <>
      {segments.map((seg, i) =>
        seg.match ? (
          <mark key={i} className={className}>
            {seg.text}
          </mark>
        ) : (
          <span key={i}>{seg.text}</span>
        ),
      )}
    </>
  );
}
