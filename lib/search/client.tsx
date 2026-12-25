
// lib/search/client.ts
// Pure logic. No React. No JSX. No components.

export type SearchHit = {
  id: string;
  type: "page" | "resource" | "program" | "partner" | "staff";
  title: string;
  subtitle?: string;
  excerpt?: string;
  image?: string;
  href: string;
  hrefKind?: "internal" | "external";
};

export type SearchGroup = {
  label: string;
  type: SearchHit["type"];
  items: SearchHit[];
};

type SearchResponse = {
  q?: string;
  groups: SearchGroup[];
  total?: number;
  error?: string;
};

export async function searchRemote(
  query: string,
  signal?: AbortSignal,
): Promise<{ groups: SearchGroup[] }> {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const publishableKey =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!supabaseUrl || !publishableKey) {
    throw new Error("Supabase search configuration is missing.");
  }

  const trimmedQuery = query.trim();

  if (trimmedQuery.length < 2) {
    return { groups: [] };
  }

  const endpoint = `${supabaseUrl.replace(/\/+$/, "")}/functions/v1/search`;

  const params = new URLSearchParams({
    q: trimmedQuery,
  });

  const res = await fetch(`${endpoint}?${params.toString()}`, {
    method: "GET",
    signal,
    headers: {
      Accept: "application/json",
      apikey: publishableKey,
      Authorization: `Bearer ${publishableKey}`,
    },
    cache: "no-store",
  });

  if (!res.ok) {
    const errorText = await res.text().catch(() => "");
    console.error("Supabase search error:", res.status, errorText);
    throw new Error(`Search failed (${res.status})`);
  }

  const data = (await res.json()) as SearchResponse;

  if (!Array.isArray(data.groups)) {
    throw new Error("Invalid search response from server.");
  }

  return {
    groups: data.groups,
  };
}
