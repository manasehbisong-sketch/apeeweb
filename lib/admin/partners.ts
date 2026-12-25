// lib/admin/partners.ts
import { createClient } from "@/lib/supabase/client";

const EDGE_URL = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/functions/v1/partners`;

type ApiResult<T = unknown> =
  | { ok: true; data: T }
  | { ok: false; error: string };

export type PartnerRow = {
  id: string;
  name: string;
  short: string | null;
  logo_url: string | null;
  website_url: string | null;
  display_order: number;
  published: boolean;
  created_at: string;
  updated_at: string;
};

type FilePayload = {
  filename: string;
  contentType: string;
  fileBase64: string;
};

async function callEdge<T>(body: unknown): Promise<ApiResult<T>> {
  try {
    const supabase = createClient();
    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session?.access_token) {
      return { ok: false, error: "Not authenticated" };
    }

    const res = await fetch(EDGE_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${session.access_token}`,
        apikey: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
      },
      body: JSON.stringify(body),
    });

    const data = await res.json();

    if (!res.ok) {
      return { ok: false, error: data.error || `HTTP ${res.status}` };
    }

    return { ok: true, data: data as T };
  } catch (e) {
    return {
      ok: false,
      error: e instanceof Error ? e.message : "Network error",
    };
  }
}

async function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      resolve(result.split(",")[1]); // strip data:image/...;base64,
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

async function buildFilePayload(file: File): Promise<FilePayload> {
  return {
    filename: file.name,
    contentType: file.type,
    fileBase64: await fileToBase64(file),
  };
}

export const partnersApi = {
  async create(
    data: {
      name: string;
      short?: string | null;
      website_url?: string | null;
      display_order?: number;
      published?: boolean;
    },
    logoFile?: File,
  ): Promise<ApiResult<{ row: PartnerRow }>> {
    const file = logoFile ? await buildFilePayload(logoFile) : null;
    return callEdge({ action: "create", data, file });
  },

  async update(
    id: string,
    data: {
      name?: string;
      short?: string | null;
      website_url?: string | null;
      display_order?: number;
      published?: boolean;
    },
    logoFile?: File,
  ): Promise<ApiResult<{ row: PartnerRow }>> {
    const file = logoFile ? await buildFilePayload(logoFile) : null;
    return callEdge({ action: "update", id, data, file });
  },

  async delete(id: string): Promise<ApiResult<{ ok: true }>> {
    return callEdge({ action: "delete", id });
  },

  async reorder(
    ids: string[],
  ): Promise<ApiResult<{ ok: true; count: number }>> {
    return callEdge({ action: "reorder", ids });
  },
};
