"use client";

import { createClient } from "@/lib/supabase/client";

/* ============================================================
   Types
   ============================================================ */
export type StaffInput = {
  name: string;
  role: string;
  credentials?: string | null;
  image?: string | null;
  tags?: string[];
  is_founder?: boolean;
  display_order?: number;
  published?: boolean;
};

export type StaffUpdate = Partial<StaffInput>;

export type WriteResult<T = unknown> =
  | ({ ok: true } & T)
  | { ok: false; error: string };

/* ============================================================
   Config
   ============================================================ */
const FN_URL = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/functions/v1/staff-write`;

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
  if (!res.ok) return { ok: false, error: json?.error ?? "Request failed" };
  return { ok: true, ...json } as { ok: true } & T;
}

/* ============================================================
   API
   ============================================================ */
export const staffApi = {
  async create(data: StaffInput, file?: File) {
    return call<{ row: unknown }>({
      action: "create",
      data,
      file: file ? await fileToBase64(file) : undefined,
    });
  },

  async update(id: string, data: StaffUpdate, file?: File) {
    return call<{ row: unknown }>({
      action: "update",
      id,
      data,
      file: file ? await fileToBase64(file) : undefined,
    });
  },

  async delete(id: string) {
    return call<{ ok: true }>({ action: "delete", id });
  },
};
