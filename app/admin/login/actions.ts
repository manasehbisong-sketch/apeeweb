
"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type AuthState = { error?: string } | undefined;

export async function loginAction(
  _prev: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const requestedNext = String(formData.get("next") ?? "/admin");

  if (!email || !password) {
    return { error: "Email and password are required." };
  }

  // Prevent external redirects and redirecting back to the login page.
  const next =
    requestedNext.startsWith("/") &&
    !requestedNext.startsWith("//") &&
    !requestedNext.startsWith("/admin/login")
      ? requestedNext
      : "/admin";

  const supabase = await createClient();

  const { data: signIn, error } =
    await supabase.auth.signInWithPassword({
      email,
      password,
    });

  if (error || !signIn.user) {
    return { error: "Invalid email or password." };
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("admin_role")
    .eq("id", signIn.user.id)
    .maybeSingle();

  if (profileError) {
    await supabase.auth.signOut();
    return { error: "Profile lookup failed. Try again." };
  }

  if (!profile?.admin_role) {
    await supabase.auth.signOut();

    return {
      error:
        "This account is not authorized for admin access. Contact a super admin.",
    };
  }

  redirect(next);
}
