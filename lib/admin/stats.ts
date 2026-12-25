// lib/admin/stats.ts
import { createClient } from "@/lib/supabase/client";

const EDGE_URL = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/functions/v1/stats`;

type ApiResult<T = unknown> =
  | { ok: true; data: T }
  | { ok: false; error: string };

export type StatRow = {
  id: string;
  key: string;
  label: string;
  value: string;
  description: string | null;
  icon: string | null;
  display_order: number;
  published: boolean;
  created_at: string;
  updated_at: string;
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

export const statsApi = {
  async create(data: {
    key: string;
    label: string;
    value: string;
    description?: string | null;
    icon?: string | null;
    display_order?: number;
    published?: boolean;
  }): Promise<ApiResult<{ row: StatRow }>> {
    return callEdge({ action: "create", data });
  },

  async update(
    id: string,
    data: {
      key?: string;
      label?: string;
      value?: string;
      description?: string | null;
      icon?: string | null;
      display_order?: number;
      published?: boolean;
    },
  ): Promise<ApiResult<{ row: StatRow }>> {
    return callEdge({ action: "update", id, data });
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
