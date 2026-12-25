"use client";

import { createClient } from "@/lib/supabase/client";

export type ResourceKind =
  | "publication"
  | "blog"
  | "policy_brief"
  | "newsletter"
  | "strategic_plan"
  | "annual_report"
  | "constitution";

export type ResourceInput = {
  kind: ResourceKind;
  title: string;
  description: string;
  content_type: "pdf" | "tiptap";
  content?: string | null;
  href?: string;
  author?: string | null;
  published_at?: string | null;
  read_time?: number | null;
  issue_number?: number | null;
};

export type WriteResult<T = unknown> =
  | { ok: true; row: T }
  | { ok: false; error: string };

const FN_URL = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/functions/v1/resource-write`;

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
  return { ok: true, row: json.row as T };
}

export const resourceApi = {
  async create(data: ResourceInput, file?: File) {
    return call({
      action: "create",
      data,
      file: file ? await fileToBase64(file) : undefined,
    });
  },
  async update(id: string, data: Partial<ResourceInput>, file?: File) {
    return call({
      action: "update",
      id,
      data,
      file: file ? await fileToBase64(file) : undefined,
    });
  },
};
