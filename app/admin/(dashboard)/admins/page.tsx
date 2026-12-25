"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Crown,
  Shield,
  Search,
  UserPlus,
  Mail,
  Calendar,
  Pencil,
  Trash2,
  ShieldOff,
  Loader2,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

type Admin = {
  id: string;
  name: string | null;
  email: string | null;
  avatar_url: string | null;
  admin_role: "admin" | "super_admin";
  created_at: string;
};

type Perm = { user_id: string; permission: string };

type ConfirmState =
  | { kind: "delete"; admin: Admin }
  | { kind: "demote"; admin: Admin }
  | null;

export default function AdminsPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [denied, setDenied] = useState(false);
  const [admins, setAdmins] = useState<Admin[]>([]);
  const [permissions, setPermissions] = useState<Perm[]>([]);
  const [q, setQ] = useState("");

  const [confirm, setConfirm] = useState<ConfirmState>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [banner, setBanner] = useState<{
    kind: "ok" | "err";
    text: string;
  } | null>(null);

  const load = useCallback(async () => {
    const supabase = createClient();

    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      router.replace("/admin/login");
      return;
    }

    const { data: me } = await supabase
      .from("profiles")
      .select("admin_role")
      .eq("id", user.id)
      .maybeSingle();

    if (me?.admin_role !== "super_admin") {
      setDenied(true);
      setLoading(false);
      return;
    }

    const [{ data: adminsData }, { data: permsData }] = await Promise.all([
      supabase
        .from("profiles")
        .select("id, name, email, avatar_url, admin_role, created_at")
        .not("admin_role", "is", null)
        .order("created_at", { ascending: false }),
      supabase.from("admin_permissions").select("user_id, permission"),
    ]);

    setAdmins((adminsData ?? []) as Admin[]);
    setPermissions(permsData ?? []);
    setLoading(false);
  }, [router]);

  useEffect(() => {
    load();
  }, [load]);

  /* -------- call edge function -------- */
  async function callAdminUsers(body: Record<string, unknown>) {
    const supabase = createClient();
    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session) throw new Error("Session expired");

    const url = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/functions/v1/admin-users`;
    const res = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${session.access_token}`,
      },
      body: JSON.stringify(body),
    });

    const json = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(json?.error ?? "Request failed");
    return json;
  }

  /* -------- actions -------- */
  async function handleDemote(admin: Admin) {
    setBusyId(admin.id);
    try {
      await callAdminUsers({ action: "demote", userId: admin.id });
      setBanner({ kind: "ok", text: `${admin.name ?? "Admin"} demoted.` });
      setConfirm(null);
      await load();
    } catch (e) {
      setBanner({
        kind: "err",
        text: e instanceof Error ? e.message : "Failed to demote",
      });
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(admin: Admin) {
    setBusyId(admin.id);
    try {
      await callAdminUsers({ action: "delete", userId: admin.id });
      setBanner({ kind: "ok", text: `${admin.name ?? "Admin"} deleted.` });
      setConfirm(null);
      await load();
    } catch (e) {
      setBanner({
        kind: "err",
        text: e instanceof Error ? e.message : "Failed to delete",
      });
    } finally {
      setBusyId(null);
    }
  }

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-slate-200 border-t-blue-600" />
      </div>
    );
  }

  if (denied) {
    return (
      <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
        Only super admins can manage other admins.
      </div>
    );
  }

  const permsByUser: Record<string, string[]> = {};
  permissions.forEach((p) => {
    (permsByUser[p.user_id] ??= []).push(p.permission);
  });

  const filtered = q
    ? admins.filter(
        (a) =>
          (a.name ?? "").toLowerCase().includes(q.toLowerCase()) ||
          (a.email ?? "").toLowerCase().includes(q.toLowerCase()),
      )
    : admins;

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Admins</h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage admin accounts and their permissions.
          </p>
        </div>
        <Link
          href="/admin/admins/new"
          className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-800"
        >
          <UserPlus className="h-4 w-4" />
          Add admin
        </Link>
      </div>

      {banner && (
        <div
          className={`flex items-start gap-2 rounded-lg border px-3 py-2 text-sm ${
            banner.kind === "ok"
              ? "border-emerald-200 bg-emerald-50 text-emerald-700"
              : "border-red-200 bg-red-50 text-red-700"
          }`}
        >
          {banner.kind === "ok" ? (
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          ) : (
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          )}
          <span className="flex-1">{banner.text}</span>
          <button
            onClick={() => setBanner(null)}
            className="text-xs text-slate-500 hover:text-slate-700"
          >
            Dismiss
          </button>
        </div>
      )}

      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search by name or email…"
          className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
        />
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-5 py-3 font-medium">Admin</th>
              <th className="px-5 py-3 font-medium">Role</th>
              <th className="px-5 py-3 font-medium">Permissions</th>
              <th className="px-5 py-3 font-medium">Joined</th>
              <th className="px-5 py-3 text-right font-medium">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.map((admin) => {
              const perms = permsByUser[admin.id] ?? [];
              const initials = (admin.name ?? admin.email ?? "?")
                .split(/\s+/)
                .map((w) => w[0])
                .filter(Boolean)
                .slice(0, 2)
                .join("")
                .toUpperCase();

              const isSuper = admin.admin_role === "super_admin";
              const rowBusy = busyId === admin.id;

              return (
                <tr key={admin.id} className="hover:bg-slate-50/60">
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      {admin.avatar_url ? (
                        <img
                          src={admin.avatar_url}
                          alt={admin.name ?? ""}
                          className="h-9 w-9 rounded-full object-cover"
                        />
                      ) : (
                        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-blue-700 text-xs font-semibold text-white">
                          {initials}
                        </div>
                      )}
                      <div className="min-w-0">
                        <p className="truncate font-medium text-slate-900">
                          {admin.name ?? "—"}
                        </p>
                        <div className="flex items-center gap-1 text-xs text-slate-500">
                          <Mail className="h-3 w-3" />
                          <span className="truncate">{admin.email ?? "—"}</span>
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3">
                    {isSuper ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-700 ring-1 ring-amber-200">
                        <Crown className="h-3 w-3" /> Super admin
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2 py-0.5 text-xs font-medium text-blue-700 ring-1 ring-blue-200">
                        <Shield className="h-3 w-3" /> Admin
                      </span>
                    )}
                  </td>
                  <td className="px-5 py-3">
                    {isSuper ? (
                      <span className="text-xs text-slate-500">
                        All permissions
                      </span>
                    ) : perms.length === 0 ? (
                      <span className="text-xs text-slate-400">None</span>
                    ) : (
                      <div className="flex flex-wrap gap-1">
                        {perms.slice(0, 3).map((p) => (
                          <span
                            key={p}
                            className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium capitalize text-slate-600"
                          >
                            {p.replace(/_/g, " ")}
                          </span>
                        ))}
                        {perms.length > 3 && (
                          <span className="text-[10px] text-slate-400">
                            +{perms.length - 3}
                          </span>
                        )}
                      </div>
                    )}
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-1 text-xs text-slate-500">
                      <Calendar className="h-3 w-3" />
                      {new Date(admin.created_at).toLocaleDateString("en", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </div>
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex items-center justify-end gap-1">
                      <Link
                        href={`/admin/admins/${admin.id}/edit`}
                        className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
                        title="Edit"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        Edit
                      </Link>

                      {!isSuper && (
                        <>
                          <button
                            type="button"
                            onClick={() =>
                              setConfirm({ kind: "demote", admin })
                            }
                            disabled={rowBusy}
                            className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-amber-700 transition hover:bg-amber-50 disabled:opacity-40"
                            title="Demote to regular user"
                          >
                            {rowBusy ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            ) : (
                              <ShieldOff className="h-3.5 w-3.5" />
                            )}
                            Demote
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              setConfirm({ kind: "delete", admin })
                            }
                            disabled={rowBusy}
                            className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-red-600 transition hover:bg-red-50 disabled:opacity-40"
                            title="Delete user"
                          >
                            {rowBusy ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            ) : (
                              <Trash2 className="h-3.5 w-3.5" />
                            )}
                            Delete
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        {filtered.length === 0 && (
          <div className="px-5 py-10 text-center text-sm text-slate-500">
            {q ? "No admins match your search." : "No admins yet."}
          </div>
        )}
      </div>

      {/* Confirm dialog */}
      {confirm && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/50 p-4"
          onClick={() => (busyId ? null : setConfirm(null))}
        >
          <div
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start gap-3">
              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
                  confirm.kind === "delete"
                    ? "bg-red-50 text-red-600"
                    : "bg-amber-50 text-amber-600"
                }`}
              >
                {confirm.kind === "delete" ? (
                  <Trash2 className="h-5 w-5" />
                ) : (
                  <ShieldOff className="h-5 w-5" />
                )}
              </div>
              <div className="min-w-0">
                <h3 className="text-base font-semibold text-slate-900">
                  {confirm.kind === "delete"
                    ? "Delete this user?"
                    : "Demote this admin?"}
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  {confirm.kind === "delete" ? (
                    <>
                      <span className="font-medium text-slate-700">
                        {confirm.admin.name ?? confirm.admin.email}
                      </span>{" "}
                      will be permanently removed from the system, including
                      their account and permissions. This cannot be undone.
                    </>
                  ) : (
                    <>
                      <span className="font-medium text-slate-700">
                        {confirm.admin.name ?? confirm.admin.email}
                      </span>{" "}
                      will lose their admin role and all permissions. They can
                      still sign in as a regular user.
                    </>
                  )}
                </p>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirm(null)}
                disabled={!!busyId}
                className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() =>
                  confirm.kind === "delete"
                    ? handleDelete(confirm.admin)
                    : handleDemote(confirm.admin)
                }
                disabled={!!busyId}
                className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold text-white transition disabled:opacity-60 ${
                  confirm.kind === "delete"
                    ? "bg-red-600 hover:bg-red-700"
                    : "bg-amber-600 hover:bg-amber-700"
                }`}
              >
                {busyId && <Loader2 className="h-4 w-4 animate-spin" />}
                {confirm.kind === "delete" ? "Delete" : "Demote"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
