// lib/admin/profile.ts
import { createClient } from "@/lib/supabase/client";

const EDGE_URL = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/functions/v1/profile`;

type ApiResult<T = unknown> =
  | { ok: true; data: T }
  | { ok: false; error: string };

export type ProfileRow = {
  id: string;
  name: string | null;
  email: string | null;
  avatar_url: string | null;
  admin_role: "admin" | "super_admin" | null;
  updated_at: string;
};

type FilePayload = {
  filename: string;
  contentType: string;
  fileBase64: string;
};

async function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      resolve(result.split(",")[1]);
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

export const profileApi = {
  async updateProfile(params: {
    name?: string;
    avatar_url?: string | null;
    avatar_file?: File;
    remove_avatar?: boolean;
  }): Promise<ApiResult<{ row: ProfileRow }>> {
    const payload: Record<string, unknown> = {
      action: "update-profile",
    };

    if (params.name !== undefined) payload.name = params.name;
    if (params.avatar_url !== undefined) payload.avatar_url = params.avatar_url;
    if (params.remove_avatar) payload.remove_avatar = true;

    if (params.avatar_file) {
      payload.avatar_file = await buildFilePayload(params.avatar_file);
    }

    return callEdge(payload);
  },

  async changePassword(params: {
    current_password: string;
    new_password: string;
  }): Promise<ApiResult<{ ok: true }>> {
    return callEdge({ action: "change-password", ...params });
  },
};
