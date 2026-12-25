"use client";

import { createClient } from "@/lib/supabase/client";

/* ============================================================
   Types
   ============================================================ */
export type GalleryInput = {
  alt: string;
  caption?: string | null;
  category: string;
  aspect?: number;
  display_order?: number;
  published?: boolean;
};

export type GalleryUpdate = Partial<GalleryInput>;

export type GalleryBatchItem = {
  data: GalleryInput;
  file: File;
};

/**
 * Response shape from `call<T>`. The `{ ok: true } & T` intersection
 * means the edge function's response body is spread at the top level —
 * so `result.row` works for `create`/`delete`, and `result.succeeded`,
 * `result.failed`, etc. work for `create-many`.
 */
export type WriteResult<T = unknown> =
  | ({ ok: true } & T)
  | { ok: false; error: string };

export type BatchResult = {
  succeeded: number;
  failed: number;
  rows: unknown[];
  errors: { index: number; error: string }[];
};

export type SingleResult = {
  row: unknown;
};

/* ============================================================
   Config
   ============================================================ */
const FN_URL = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/functions/v1/gallery-write`;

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

  /* Spread the JSON so both single (`row`) and batch (`succeeded`,
     `failed`, etc.) fields land at the top level. */
  return { ok: true, ...json } as { ok: true } & T;
}

/* ============================================================
   API
   ============================================================ */
export const galleryApi = {
  /** Single upload — kept for compatibility. */
  async create(data: GalleryInput, file: File) {
    return call<SingleResult>({
      action: "create",
      data,
      file: await fileToBase64(file),
    });
  },

  /** Batch upload — one request for many images. */
  async createMany(items: GalleryBatchItem[]) {
    const payloadItems = await Promise.all(
      items.map(async (item) => ({
        data: item.data,
        file: await fileToBase64(item.file),
      })),
    );

    return call<BatchResult>({
      action: "create-many",
      items: payloadItems,
    });
  },

  /** Update one or more fields on an existing image. */
  async update(id: string, data: GalleryUpdate) {
    return call<SingleResult>({
      action: "update",
      id,
      data,
    });
  },

  /** Flip the published flag on an image. */
  async togglePublish(id: string, published: boolean) {
    return call<SingleResult>({
      action: "update",
      id,
      data: { published },
    });
  },

  /** Delete an image (also removes the storage file). */
  async delete(id: string) {
    return call<SingleResult>({ action: "delete", id });
  },
};
