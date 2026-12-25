"use client";

import { createClient } from "@/lib/supabase/client";

/* ============================================================
   Types
   ============================================================ */
export type HeroInput = {
  eyebrow: string;
  title: string;
  description: string;
  image?: string;
  cta_label: string;
  cta_href: string;
  cta_secondary_label?: string | null;
  cta_secondary_href?: string | null;
  display_order?: number;
  published?: boolean;
};

export type HeroUpdate = Partial<HeroInput>;

export type HeroRow = {
  id: string;
  eyebrow: string;
  title: string;
  description: string;
  image: string;
  cta_label: string;
  cta_href: string;
  cta_secondary_label: string | null;
  cta_secondary_href: string | null;
  display_order: number;
  published: boolean;
  created_at: string;
  updated_at: string;
};

/**
 * Response shape from `call<T>` — edge function's body is spread at the
 * top level, so `result.row` works for create/update/delete.
 */
export type WriteResult<T = unknown> =
  | ({ ok: true } & T)
  | { ok: false; error: string };

/* ============================================================
   Config
   ============================================================ */
const FN_URL = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/functions/v1/hero-write`;

/* ============================================================
   Helpers
   ============================================================ */
async function fileToBase64(file: File) {
  return new Promise<{
    filename: string;
    contentType: string;
    fileBase64: string;
  }>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const base64 = (reader.result as string).split(",")[1] ?? "";
      resolve({
        filename: file.name,
        contentType: file.type || "application/octet-stream",
        fileBase64: base64,
      });
    };
    reader.onerror = () => reject(new Error("Read failed"));
    reader.readAsDataURL(file);
  });
}

async function call<T>(body: Record<string, unknown>): Promise<WriteResult<T>> {
  const supabase = createClient();
  const {
    data: { session },
  } = await supabase.auth.getSession();
  if (!session) return { ok: false, error: "Not signed in." };

  const res = await fetch(FN_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${session.access_token}`,
    },
    body: JSON.stringify(body),
  });

  const json = await res.json().catch(() => ({}));

  if (!res.ok) {
    return { ok: false, error: json?.error ?? "Request failed" };
  }

  /* Spread so `row`, `ok`, etc. are top-level */
  return { ok: true, ...json } as { ok: true } & T;
}

/* ============================================================
   API
   ============================================================ */
export const heroApi = {
  /** Create a hero slide. Requires an image file. */
  async create(data: HeroInput, file: File) {
    return call<{ row: HeroRow }>({
      action: "create",
      data,
      file: await fileToBase64(file),
    });
  },

  /** Update a hero slide. Image file optional — omit to keep current. */
  async update(id: string, data: HeroUpdate, file?: File) {
    return call<{ row: HeroRow }>({
      action: "update",
      id,
      data,
      file: file ? await fileToBase64(file) : undefined,
    });
  },

  /** Delete a hero slide and its storage image. */
  async delete(id: string) {
    return call<{ ok: true }>({ action: "delete", id });
  },

  /** Convenience — toggle published without going through `update` manually. */
  async togglePublish(id: string, published: boolean) {
    return call<{ row: HeroRow }>({
      action: "update",
      id,
      data: { published },
    });
  },
};
