// lib/admin/contact-messages.ts
import { createClient } from "@/lib/supabase/client";

const EDGE_URL = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/functions/v1/contact-messages`;

type ApiResult<T = unknown> =
  | { ok: true; data: T }
  | { ok: false; error: string };

export type ContactStatus = "new" | "read" | "replied" | "archived";

export type ContactMessageRow = {
  id: string;
  full_name: string;
  email: string;
  phone: string | null;
  subject: string;
  message: string;
  status: ContactStatus;
  replied_by: string | null;
  replied_at: string | null;
  user_agent: string | null;
  created_at: string;
  updated_at: string;
};

export type ContactCounts = {
  new: number;
  read: number;
  replied: number;
  archived: number;
  all: number;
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

export const contactMessagesApi = {
  async list(params: {
    status?: ContactStatus | null;
    search?: string | null;
    page?: number;
    pageSize?: number;
  }): Promise<
    ApiResult<{
      rows: ContactMessageRow[];
      total: number;
      page: number;
      pageSize: number;
      totalPages: number;
    }>
  > {
    return callEdge({
      action: "list",
      status: params.status ?? null,
      search: params.search ?? null,
      page: params.page ?? 1,
      pageSize: params.pageSize ?? 50,
    });
  },

  async get(id: string): Promise<ApiResult<{ row: ContactMessageRow }>> {
    return callEdge({ action: "get", id });
  },

  async updateStatus(
    id: string,
    status: ContactStatus,
  ): Promise<ApiResult<{ row: ContactMessageRow }>> {
    return callEdge({ action: "update-status", id, status });
  },

  async delete(id: string): Promise<ApiResult<{ ok: true }>> {
    return callEdge({ action: "delete", id });
  },

  async counts(): Promise<ApiResult<{ counts: ContactCounts }>> {
    return callEdge({ action: "counts" });
  },
};
