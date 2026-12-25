"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  UserPlus,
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

export default function NewAdminPage() {
  const router = useRouter();

  const [checking, setChecking] = useState(true);
  const [denied, setDenied] = useState(false);
  const [superAdminExists, setSuperAdminExists] = useState(false);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [role, setRole] = useState<"admin" | "super_admin">("admin");
  const [perms, setPerms] = useState<Set<Permission>>(new Set());
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [busy, setBusy] = useState(false);

  /* -------- Auth gate -------- */
  useEffect(() => {
    let cancelled = false;

    async function check() {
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

      const { data: superAdmins } = await supabase
        .from("profiles")
        .select("id")
        .eq("admin_role", "super_admin")
        .limit(1);

      if (!cancelled) {
        setSuperAdminExists(!!superAdmins?.length);
        setChecking(false);
      }
    }

    check();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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

  function generatePassword() {
    const chars =
      "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%";
    let pw = "";
    for (let i = 0; i < 14; i++) {
      pw += chars[Math.floor(Math.random() * chars.length)];
    }
    setPassword(pw);
    setShowPw(true);
  }

  /* -------- Submit -------- */
  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(false);

    if (role === "admin" && perms.size === 0) {
      setError("Select at least one permission, or choose 'All'.");
      return;
    }
    if (role === "super_admin" && superAdminExists) {
      setError("A super admin already exists.");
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

    const permissions: Permission[] | "all" =
      role === "super_admin" || allSelected ? "all" : Array.from(perms);

    const url = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/functions/v1/admin-users`;

    try {
      const res = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({
          action: "create",
          name,
          email,
          password,
          role,
          permissions,
        }),
      });

      const json = await res.json().catch(() => ({}));
      setBusy(false);

      if (!res.ok) {
        setError(json?.error ?? "Failed to create admin.");
        return;
      }

      setSuccess(true);
      setTimeout(() => {
        router.push("/admin/admins");
        router.refresh();
      }, 900);
    } catch (e) {
      setBusy(false);
      setError(e instanceof Error ? e.message : "Network error");
    }
  }

  /* -------- Loading / denied -------- */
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
        Only super admins can add new admins.
      </div>
    );
  }

  /* -------- Form -------- */
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Add admin</h1>
        <p className="mt-1 text-sm text-slate-500">
          Create an admin account, set their credentials, and choose what they
          can manage.
        </p>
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
            <span>Admin created. Redirecting…</span>
          </div>
        )}

        {/* Account */}
        <section className="space-y-4">
          <h2 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Account
          </h2>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <Label>Full name</Label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                placeholder="Jane Doe"
                className={inputCls}
              />
            </div>
            <div>
              <Label>Email</Label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="jane@apee.org"
                className={inputCls}
              />
            </div>
          </div>

          <div>
            <Label>Temporary password</Label>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <input
                  type={showPw ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={8}
                  className={`${inputCls} pr-10`}
                />
                <button
                  type="button"
                  tabIndex={-1}
                  onClick={() => setShowPw((v) => !v)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-slate-700"
                >
                  {showPw ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
              <button
                type="button"
                onClick={generatePassword}
                className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600 transition hover:bg-slate-50"
              >
                Generate
              </button>
            </div>
            <p className="mt-1 text-xs text-slate-400">
              Share this with the user — they can change it after login.
            </p>
          </div>
        </section>

        {/* Role */}
        <section className="space-y-3 border-t border-slate-100 pt-6">
          <h2 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Role
          </h2>
          <div className="flex gap-2">
            {(["admin", "super_admin"] as const).map((r) => {
              const disabled = r === "super_admin" && superAdminExists;
              return (
                <button
                  key={r}
                  type="button"
                  disabled={disabled}
                  onClick={() => setRole(r)}
                  className={`flex-1 rounded-lg border px-3 py-2.5 text-sm font-medium transition ${
                    role === r
                      ? "border-blue-500 bg-blue-50 text-blue-800"
                      : "border-slate-200 text-slate-600 hover:bg-slate-50"
                  } ${disabled ? "cursor-not-allowed opacity-40" : ""}`}
                >
                  {r === "admin" ? "Admin" : "Super admin"}
                </button>
              );
            })}
          </div>
          {superAdminExists && (
            <p className="text-xs text-amber-600">
              A super admin already exists. Only one is allowed.
            </p>
          )}
        </section>

        {/* Permissions */}
        {role === "admin" && (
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
              {ALL_PERMISSIONS.map((p) => (
                <label
                  key={p}
                  className="flex cursor-pointer items-center gap-2 rounded px-2 py-1.5 text-xs text-slate-700 transition hover:bg-slate-50"
                >
                  <input
                    type="checkbox"
                    checked={perms.has(p)}
                    onChange={() => togglePerm(p)}
                    className="h-3.5 w-3.5 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                  />
                  <span className="capitalize">{p.replace(/_/g, " ")}</span>
                </label>
              ))}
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

        {/* Submit */}
        <div className="flex justify-end border-t border-slate-100 pt-6">
          <button
            type="submit"
            disabled={busy || success}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-800 disabled:opacity-60"
          >
            {busy ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <UserPlus className="h-4 w-4" />
            )}
            {busy ? "Creating…" : "Create admin"}
          </button>
        </div>
      </form>
    </div>
  );
}

/* ---------- Primitives ---------- */
const inputCls =
  "w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20";

function Label({ children }: { children: React.ReactNode }) {
  return (
    <label className="mb-1.5 block text-sm font-medium text-slate-700">
      {children}
    </label>
  );
}
