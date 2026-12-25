
"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import Sidebar, { type SidebarUser } from "./_components/Sidebar";
import Header, { type HeaderUser } from "./_components/Header";
import type { AdminPermission } from "./_components/nav-config";

const AUTH_TIMEOUT = 8000;

export default function AdminLayout({
  children,
}: {
  children: ReactNode;
}) {
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [redirecting, setRedirecting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [headerUser, setHeaderUser] = useState<HeaderUser | null>(null);
  const [sidebarUser, setSidebarUser] = useState<SidebarUser | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const redirect = (path: string) => {
      if (cancelled) return;

      setRedirecting(true);
      setLoading(false);
      router.replace(path);
    };

    async function load() {
      let supabase;

      /* 1. Initialize Supabase */
      try {
        supabase = createClient();
      } catch (e) {
        console.error("[admin-layout] Supabase initialization failed:", e);

        if (!cancelled) {
          setError("Failed to initialize authentication. Please refresh.");
          setLoading(false);
        }

        return;
      }

      /* 2. Verify authenticated user */
      let user;

      try {
        const result = await Promise.race([
          supabase.auth.getUser(),

          new Promise<never>((_, reject) =>
            setTimeout(
              () => reject(new Error("Authentication timed out.")),
              AUTH_TIMEOUT,
            ),
          ),
        ]);

        if (cancelled) return;

        if (result.error) {
          // A missing session means the user is not authenticated.
          if (result.error.name === "AuthSessionMissingError") {
            redirect("/admin/login");
            return;
          }

          throw result.error;
        }

        user = result.data.user;

        // No authenticated user: redirect to login.
        if (!user) {
          redirect("/admin/login");
          return;
        }
      } catch (e) {
        if (cancelled) return;

        // Handle session-related errors without showing a false system error.
        const message =
          e instanceof Error ? e.message : String(e);

        if (
          message.includes("AuthSessionMissingError") ||
          message.toLowerCase().includes("auth session missing")
        ) {
          redirect("/admin/login");
          return;
        }

        console.error("[admin-layout] Authentication failed:", e);

        setError(
          "Could not verify your session. Please refresh or sign in again.",
        );
        setLoading(false);
        return;
      }

      if (cancelled) return;

      /* 3. Load admin profile */
      let profile;
      let profileErr;

      try {
        const result = await supabase
          .from("profiles")
          .select("name, email, avatar_url, admin_role")
          .eq("id", user.id)
          .maybeSingle();

        profile = result.data;
        profileErr = result.error;
      } catch (e) {
        if (cancelled) return;

        console.error("[admin-layout] Profile request failed:", e);

        setError("Could not load your profile. Please try again.");
        setLoading(false);
        return;
      }

      if (cancelled) return;

      if (profileErr) {
        console.error("[admin-layout] Profile fetch error:", profileErr);

        setError("Could not load your profile. Contact an admin.");
        setLoading(false);
        return;
      }

      /* 4. Verify admin role */
      if (!profile?.admin_role) {
        redirect("/");
        return;
      }

      /* 5. Load permissions for regular admins */
      let permissions: AdminPermission[] = [];

      if (profile.admin_role === "admin") {
        try {
          const { data: perms, error: permsErr } = await supabase
            .from("admin_permissions")
            .select("permission")
            .eq("user_id", user.id);

          if (cancelled) return;

          if (permsErr) {
            console.error(
              "[admin-layout] Permission fetch error:",
              permsErr,
            );

            setError("Could not load admin permissions. Please try again.");
            setLoading(false);
            return;
          }

          permissions = (perms ?? []).map(
            (p) => p.permission as AdminPermission,
          );
        } catch (e) {
          if (cancelled) return;

          console.error("[admin-layout] Permission request failed:", e);

          setError("Could not load admin permissions. Please try again.");
          setLoading(false);
          return;
        }
      }

      if (cancelled) return;

      /* 6. Build user information */
      const displayName: string =
        profile.name?.trim() || user.email?.split("@")[0] || "Admin";

      const email: string = profile.email ?? user.email ?? "";

      const adminRole: "admin" | "super_admin" =
        profile.admin_role === "super_admin" ? "super_admin" : "admin";

      const role =
        adminRole === "super_admin" ? "Super Admin" : "Admin";

      const initials = displayName
        .split(/\s+/)
        .map((w: string) => w[0] ?? "")
        .filter(Boolean)
        .slice(0, 2)
        .join("")
        .toUpperCase();

      /* 7. Update UI */
      if (cancelled) return;

      setHeaderUser({
        name: displayName,
        email,
        role,
        initials,
        avatarUrl: profile.avatar_url ?? undefined,
      });

      setSidebarUser({
        name: displayName,
        adminRole,
        permissions,
      });

      setLoading(false);
    }

    load();

    return () => {
      cancelled = true;
    };
  }, [router]);

  /* Redirecting */
  if (redirecting) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <p className="text-sm text-slate-500">Redirecting…</p>
      </div>
    );
  }

  /* Error */
  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
        <div className="w-full max-w-md rounded-2xl border border-red-200 bg-red-50 p-6 text-center">
          <p className="text-sm font-medium text-red-800">{error}</p>

          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-4 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-700"
          >
            Refresh
          </button>
        </div>
      </div>
    );
  }

  /* Loading */
  if (loading || !headerUser || !sidebarUser) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-slate-200 border-t-blue-600" />

          <p className="text-sm text-slate-500">Loading…</p>
        </div>
      </div>
    );
  }

  /* Admin dashboard */
  return (
    <div className="admin-shell flex min-h-screen bg-slate-50">
      <Sidebar
        user={sidebarUser}
        mobileOpen={mobileOpen}
        onMobileClose={() => setMobileOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Header
          user={headerUser}
          onMenuClick={() => setMobileOpen(true)}
        />

        <main className="flex-1 overflow-y-auto p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
