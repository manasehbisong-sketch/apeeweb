"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Loader2,
  AlertCircle,
  CheckCircle2,
  User,
  Lock,
  Mail,
  ShieldCheck,
  KeyRound,
  ImagePlus,
  Trash2,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { profileApi, type ProfileRow } from "@/lib/admin/profile";

/* ================= CONSTANTS ================= */
const MAX_AVATAR_BYTES = 2 * 1024 * 1024; // 2 MB
const ALLOWED_MIME = ["image/png", "image/jpeg", "image/webp", "image/gif"];

export default function AdminProfilePage() {
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState<ProfileRow | null>(null);

  // Profile form state
  const [name, setName] = useState("");
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string>("");
  const [removeAvatar, setRemoveAvatar] = useState(false);
  const [avatarError, setAvatarError] = useState<string | null>(null);
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [profileSuccess, setProfileSuccess] = useState(false);

  // Password form state
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [savingPassword, setSavingPassword] = useState(false);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [passwordSuccess, setPasswordSuccess] = useState(false);

  /* ================= LOAD ================= */
  useEffect(() => {
    (async () => {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        router.replace("/admin/login");
        return;
      }

      const { data } = await supabase
        .from("profiles")
        .select("id, name, email, avatar_url, admin_role, updated_at")
        .eq("id", user.id)
        .single();

      if (data) {
        setProfile(data as ProfileRow);
        setName(data.name ?? "");
        setAvatarPreview(data.avatar_url ?? "");
      }
      setLoading(false);
    })();
  }, [router]);

  /* ================= AVATAR HANDLERS ================= */
  function handleAvatarSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setAvatarError(null);

    if (!ALLOWED_MIME.includes(file.type)) {
      setAvatarError("Only PNG, JPG, WebP, or GIF images are allowed.");
      return;
    }

    if (file.size > MAX_AVATAR_BYTES) {
      const mb = (file.size / (1024 * 1024)).toFixed(1);
      setAvatarError(`File is ${mb} MB. Maximum allowed is 2 MB.`);
      return;
    }

    setAvatarFile(file);
    setAvatarPreview(URL.createObjectURL(file));
    setRemoveAvatar(false);
  }

  function handleAvatarRemove() {
    setAvatarFile(null);
    setAvatarPreview("");
    setRemoveAvatar(true);
    setAvatarError(null);
  }

  /* ================= SAVE PROFILE ================= */
  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    setProfileError(null);
    setProfileSuccess(false);

    if (!name.trim()) {
      setProfileError("Display name is required.");
      return;
    }

    setSavingProfile(true);

    const result = await profileApi.updateProfile({
      name: name.trim(),
      avatar_file: avatarFile ?? undefined,
      remove_avatar: removeAvatar,
    });

    setSavingProfile(false);

    if (!result.ok) {
      setProfileError(result.error);
      return;
    }

    setProfile(result.data.row);
    setName(result.data.row.name ?? "");
    setAvatarPreview(result.data.row.avatar_url ?? "");
    setAvatarFile(null);
    setRemoveAvatar(false);
    setProfileSuccess(true);
    setTimeout(() => setProfileSuccess(false), 3000);
    router.refresh();
  }

  /* ================= CHANGE PASSWORD ================= */
  async function handleChangePassword(e: React.FormEvent) {
    e.preventDefault();
    setPasswordError(null);
    setPasswordSuccess(false);

    if (newPassword.length < 8) {
      setPasswordError("New password must be at least 8 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError("New passwords don't match.");
      return;
    }
    if (newPassword === currentPassword) {
      setPasswordError("New password must be different from the current one.");
      return;
    }

    setSavingPassword(true);

    const result = await profileApi.changePassword({
      current_password: currentPassword,
      new_password: newPassword,
    });

    setSavingPassword(false);

    if (!result.ok) {
      setPasswordError(result.error);
      return;
    }

    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setPasswordSuccess(true);
    setTimeout(() => setPasswordSuccess(false), 3000);
  }

  /* ================= LOADING / EMPTY ================= */
  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-slate-200 border-t-blue-600" />
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
        Profile not found.
      </div>
    );
  }

  /* ================= DERIVED ================= */
  const initials = (profile.name || profile.email || "A")
    .split(/[\s@]+/)
    .map((w) => w[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();

  const displayAvatar = avatarPreview || null;

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">My profile</h1>
        <p className="mt-1 text-sm text-slate-500">
          Manage your account details and password.
        </p>
      </div>

      {/* ================= HEADER CARD ================= */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5">
        <div className="flex items-center gap-4">
          {displayAvatar ? (
            <img
              src={displayAvatar}
              alt={profile.name ?? "Avatar"}
              className="h-16 w-16 shrink-0 rounded-full object-cover ring-2 ring-slate-100"
            />
          ) : (
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-blue-700 text-lg font-bold text-white ring-2 ring-slate-100">
              {initials}
            </div>
          )}
          <div className="min-w-0">
            <h2 className="truncate text-lg font-semibold text-slate-900">
              {profile.name || "Unnamed"}
            </h2>
            <p className="truncate text-sm text-slate-500">{profile.email}</p>
            <div className="mt-1 inline-flex items-center gap-1 rounded-full bg-blue-50 px-2 py-0.5 text-[11px] font-medium text-blue-700 ring-1 ring-blue-200">
              <ShieldCheck className="h-3 w-3" />
              {profile.admin_role === "super_admin" ? "Super Admin" : "Admin"}
            </div>
          </div>
        </div>
      </div>

      {/* ================= PROFILE FORM ================= */}
      <form
        onSubmit={handleSaveProfile}
        className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4"
      >
        <div className="flex items-center gap-2 mb-2">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-slate-100 text-slate-500">
            <User className="h-4 w-4" />
          </span>
          <div>
            <h3 className="text-sm font-semibold text-slate-900">
              Profile details
            </h3>
            <p className="text-xs text-slate-500">
              Shown on your admin activity
            </p>
          </div>
        </div>

        {/* Avatar picker */}
        <div>
          <label className="block text-[0.8rem] font-semibold text-slate-800 mb-1.5">
            Profile photo
          </label>
          <div className="flex items-center gap-4">
            {displayAvatar ? (
              <img
                src={displayAvatar}
                alt="Avatar preview"
                className="h-16 w-16 shrink-0 rounded-full object-cover ring-2 ring-slate-100"
              />
            ) : (
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-blue-700 text-lg font-bold text-white ring-2 ring-slate-100">
                {initials}
              </div>
            )}
            <div className="flex flex-col gap-1.5">
              <div className="flex flex-wrap gap-2">
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50">
                  <ImagePlus className="h-3.5 w-3.5" />
                  Upload
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/gif"
                    onChange={handleAvatarSelect}
                    className="hidden"
                    disabled={savingProfile}
                  />
                </label>
                {displayAvatar && (
                  <button
                    type="button"
                    onClick={handleAvatarRemove}
                    disabled={savingProfile}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Remove
                  </button>
                )}
              </div>
              <p className="text-[11px] text-slate-400">
                PNG, JPG, WebP, or GIF · max 2 MB
              </p>
            </div>
          </div>
          {avatarError && (
            <p className="mt-2 text-[11px] font-medium text-red-600">
              {avatarError}
            </p>
          )}
        </div>

        {/* Display name */}
        <div>
          <label className="block text-[0.8rem] font-semibold text-slate-800 mb-1.5">
            Display name
          </label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your name"
            className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
            required
            disabled={savingProfile}
          />
        </div>

        {/* Email (read-only) */}
        <div>
          <label className="block text-[0.8rem] font-semibold text-slate-800 mb-1.5">
            Email
          </label>
          <div className="flex items-center gap-2 rounded-lg border border-slate-100 bg-slate-50 px-3.5 py-2.5">
            <Mail className="h-4 w-4 text-slate-400 shrink-0" />
            <span className="text-sm text-slate-600 truncate">
              {profile.email}
            </span>
          </div>
          <p className="mt-1 text-[11px] text-slate-400">
            Email changes are disabled. Contact the super admin if you need to
            change it.
          </p>
        </div>

        {profileError && (
          <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{profileError}</span>
          </div>
        )}

        {profileSuccess && (
          <div className="flex items-start gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
            <span>Profile updated.</span>
          </div>
        )}

        <div className="pt-2">
          <button
            type="submit"
            disabled={savingProfile}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-800 disabled:opacity-60"
          >
            {savingProfile ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <CheckCircle2 className="h-4 w-4" />
            )}
            {savingProfile ? "Saving…" : "Save changes"}
          </button>
        </div>
      </form>

      {/* ================= PASSWORD FORM ================= */}
      <form
        onSubmit={handleChangePassword}
        className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4"
      >
        <div className="flex items-center gap-2 mb-2">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-slate-100 text-slate-500">
            <Lock className="h-4 w-4" />
          </span>
          <div>
            <h3 className="text-sm font-semibold text-slate-900">
              Change password
            </h3>
            <p className="text-xs text-slate-500">
              You'll need your current password to confirm.
            </p>
          </div>
        </div>

        <div>
          <label className="block text-[0.8rem] font-semibold text-slate-800 mb-1.5">
            Current password
          </label>
          <div className="relative">
            <KeyRound className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="••••••••"
              autoComplete="current-password"
              className="w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
              required
              disabled={savingPassword}
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-[0.8rem] font-semibold text-slate-800 mb-1.5">
              New password
            </label>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="At least 8 characters"
              autoComplete="new-password"
              className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
              required
              minLength={8}
              disabled={savingPassword}
            />
          </div>
          <div>
            <label className="block text-[0.8rem] font-semibold text-slate-800 mb-1.5">
              Confirm new password
            </label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Repeat password"
              autoComplete="new-password"
              className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
              required
              minLength={8}
              disabled={savingPassword}
            />
          </div>
        </div>

        {passwordError && (
          <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{passwordError}</span>
          </div>
        )}

        {passwordSuccess && (
          <div className="flex items-start gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
            <span>Password changed. You remain signed in on this device.</span>
          </div>
        )}

        <div className="pt-2">
          <button
            type="submit"
            disabled={savingPassword}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-800 disabled:opacity-60"
          >
            {savingPassword ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <KeyRound className="h-4 w-4" />
            )}
            {savingPassword ? "Changing…" : "Change password"}
          </button>
        </div>
      </form>
    </div>
  );
}
