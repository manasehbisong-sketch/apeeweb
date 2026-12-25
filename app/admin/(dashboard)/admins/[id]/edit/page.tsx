"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Crown,
  Loader2,
  Save,
  Shield,
  ShieldCheck,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

const ALL_PERMISSIONS = [
  "publication",
  "blog",
  "policy_brief",
  "newsletter",
  "strategic_plan",
  "annual_report",
  "constitution",
  "programs",
  "gallery",
  "partners",
  "faqs",
  "volunteering",
  "contact",
  "stats",
  "staff",
] as const;

type Permission = (typeof ALL_PERMISSIONS)[number];

type Target = {
  id: string;
  name: string | null;
  email: string | null;
  admin_role: "admin" | "super_admin";
};

export default function EditAdminPage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const targetId = params?.id;

  const [checking, setChecking] = useState(true);
  const [denied, setDenied] = useState(false);
  const [notFound, setNotFound] = useState(false);

  const [target, setTarget] = useState<Target | null>(null);
  const [name, setName] = useState("");
  const [perms, setPerms] = useState<Set<Permission>>(new Set());
  const [originalPerms, setOriginalPerms] = useState<Set<Permission>>(
    new Set(),
  );

  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [busy, setBusy] = useState(false);

  /* -------- Load -------- */
  useEffect(() => {
    if (!targetId) return;
    let cancelled = false;

    async function load() {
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
        if (!cancelled) {
          setDenied(true);
          setChecking(false);
        }
        return;
      }

      const { data: profile } = await supabase
        .from("profiles")
        .select("id, name, email, admin_role")
        .eq("id", targetId)
        .maybeSingle();

      if (!profile || !profile.admin_role) {
        if (!cancelled) {
          setNotFound(true);
          setChecking(false);
        }
        return;
      }

      const { data: permRows } = await supabase
        .from("admin_permissions")
        .select("permission")
        .eq("user_id", targetId);

      if (cancelled) return;

      const loadedPerms = new Set(
        (permRows ?? [])
          .map((r) => r.permission as Permission)
          .filter((p): p is Permission =>
            (ALL_PERMISSIONS as readonly string[]).includes(p),
          ),
      );

      setTarget(profile as Target);
      setName(profile.name ?? "");
      setPerms(new Set(loadedPerms));
      setOriginalPerms(new Set(loadedPerms));
      setChecking(false);
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [targetId, router]);

  const isSuper = target?.admin_role === "super_admin";
  const allSelected = perms.size === ALL_PERMISSIONS.length;

  function togglePerm(p: Permission) {
    setPerms((prev) => {
      const next = new Set(prev);
      next.has(p) ? next.delete(p) : next.add(p);
      return next;
    });
  }

  function toggleAll() {
    setPerms(allSelected ? new Set() : new Set(ALL_PERMISSIONS));
  }

  /* -------- Save -------- */
  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(false);

    if (!target) return;

    if (target.admin_role === "admin" && perms.size === 0) {
      setError("Select at least one permission, or choose 'All'.");
      return;
    }

    setBusy(true);

    const supabase = createClient();
    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session) {
      setBusy(false);
      setError("Session expired. Please sign in again.");
      return;
    }

    const permsArray = allSelected ? [...ALL_PERMISSIONS] : Array.from(perms);

    try {
      const url = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/functions/v1/admin-users`;
      const res = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({
          action: "update",
          userId: target.id,
          name,
          permissions: isSuper ? "all" : permsArray,
        }),
      });

      const json = await res.json().catch(() => ({}));
      setBusy(false);

      if (!res.ok) {
        setError(json?.error ?? "Failed to save changes.");
        return;
      }

      setSuccess(true);
      setTimeout(() => {
        router.push("/admin/admins");
        router.refresh();
      }, 800);
    } catch (e) {
      setBusy(false);
      setError(e instanceof Error ? e.message : "Network error");
    }
  }

  /* -------- States -------- */
  if (checking) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-slate-200 border-t-blue-600" />
      </div>
    );
  }

  if (denied) {
    return (
      <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
        Only super admins can edit admins.
      </div>
    );
  }

  if (notFound || !target) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-600">
        <p className="font-medium text-slate-900">Admin not found</p>
        <p className="mt-1">
          This account may have been deleted or never existed.
        </p>
        <Link
          href="/admin/admins"
          className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-blue-700 hover:text-blue-800"
        >
          <ArrowLeft className="h-4 w-4" /> Back to admins
        </Link>
      </div>
    );
  }

  const inputCls =
    "w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20";

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex items-start gap-3">
        <Link
          href="/admin/admins"
          className="mt-1 inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition hover:bg-slate-50"
          aria-label="Back"
        >
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Edit admin</h1>
          <p className="mt-1 text-sm text-slate-500">
            Update the profile and permissions for{" "}
            <span className="font-medium text-slate-700">
              {target.name ?? target.email}
            </span>
            .
          </p>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:p-8"
      >
        {error && (
          <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}
        {success && (
          <div className="flex items-start gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
            <span>Saved. Redirecting…</span>
          </div>
        )}

        {/* Account */}
        <section className="space-y-4">
          <h2 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Account
          </h2>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              Full name
            </label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className={inputCls}
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              Email
            </label>
            <input
              value={target.email ?? ""}
              readOnly
              disabled
              className={`${inputCls} cursor-not-allowed bg-slate-50 text-slate-500`}
            />
            <p className="mt-1 text-xs text-slate-400">
              Email changes must be made via the auth system and are disabled
              here.
            </p>
          </div>
        </section>

        {/* Role (read-only) */}
        <section className="space-y-3 border-t border-slate-100 pt-6">
          <h2 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Role
          </h2>
          <div className="flex items-center gap-2">
            {isSuper ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-sm font-medium text-amber-700 ring-1 ring-amber-200">
                <Crown className="h-4 w-4" /> Super admin
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-sm font-medium text-blue-700 ring-1 ring-blue-200">
                <Shield className="h-4 w-4" /> Admin
              </span>
            )}
            <span className="text-xs text-slate-400">
              (role changes go through Demote / Add admin)
            </span>
          </div>
        </section>

        {/* Permissions */}
        {!isSuper && (
          <section className="space-y-3 border-t border-slate-100 pt-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Permissions
              </h2>
              <button
                type="button"
                onClick={toggleAll}
                className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium text-blue-700 transition hover:bg-blue-50"
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                {allSelected ? "Clear all" : "Select all"}
              </button>
            </div>

            <div className="grid grid-cols-2 gap-1 rounded-lg border border-slate-200 p-3 sm:grid-cols-3">
              {ALL_PERMISSIONS.map((p) => {
                const changed =
                  perms.has(p) !== originalPerms.has(p);
                return (
                  <label
                    key={p}
                    className={`flex cursor-pointer items-center gap-2 rounded px-2 py-1.5 text-xs text-slate-700 transition hover:bg-slate-50 ${
                      changed ? "bg-amber-50/60" : ""
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={perms.has(p)}
                      onChange={() => togglePerm(p)}
                      className="h-3.5 w-3.5 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                    />
                    <span className="capitalize">{p.replace(/_/g, " ")}</span>
                  </label>
                );
              })}
            </div>

            <p className="text-xs text-slate-400">
              {perms.size === 0
                ? "None selected"
                : allSelected
                  ? "All 15 permissions"
                  : `${perms.size} permission${perms.size > 1 ? "s" : ""} selected`}
            </p>
          </section>
        )}

        {isSuper && (
          <section className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800">
            Super admins have access to everything. Permissions cannot be
            edited for this role.
          </section>
        )}

        {/* Submit */}
        <div className="flex items-center justify-between border-t border-slate-100 pt-6">
          <Link
            href="/admin/admins"
            className="text-sm font-medium text-slate-600 hover:text-slate-900"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={busy || success}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-800 disabled:opacity-60"
          >
            {busy ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            {busy ? "Saving…" : "Save changes"}
          </button>
        </div>
      </form>
    </div>
  );
}
