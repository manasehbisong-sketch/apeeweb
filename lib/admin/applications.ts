// lib/admin/applications.ts
import { createClient } from "@/lib/supabase/client";

const EDGE_URL = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/functions/v1/applications`;

type ApiResult<T = unknown> =
  | { ok: true; data: T }
  | { ok: false; error: string };

export type ApplicationKind = "internship" | "program" | "volunteer";
export type ApplicationStatus =
  | "pending"
  | "reviewing"
  | "accepted"
  | "rejected"
  | "archived";

export type ApplicationRow = {
  id: string;
  kind: ApplicationKind;
  status: ApplicationStatus;
  full_name: string;
  email: string;
  phone: string | null;
  organization: string | null;
  message: string | null;
  metadata: Record<string, unknown>;
  reviewed_by: string | null;
  reviewed_at: string | null;
  created_at: string;
  updated_at: string;
};

type ListResult = {
  ok: true;
  rows: ApplicationRow[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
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

export const applicationsApi = {
  async list(params: {
    kind?: ApplicationKind | null;
    status?: ApplicationStatus | null;
    search?: string | null;
    page?: number;
    pageSize?: number;
  }): Promise<ApiResult<ListResult>> {
    return callEdge({
      action: "list",
      kind: params.kind ?? null,
      status: params.status ?? null,
      search: params.search ?? null,
      page: params.page ?? 1,
      pageSize: params.pageSize ?? 50,
    });
  },

  async get(id: string): Promise<ApiResult<{ row: ApplicationRow }>> {
    return callEdge({ action: "get", id });
  },

  async updateStatus(
    id: string,
    status: ApplicationStatus,
  ): Promise<ApiResult<{ row: ApplicationRow }>> {
    return callEdge({ action: "update-status", id, status });
  },

  async cvUrl(path: string): Promise<ApiResult<{ signedUrl: string }>> {
    return callEdge({ action: "cv-url", path });
  },
};
