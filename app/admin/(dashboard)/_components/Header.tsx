"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import {
  Menu,
  ChevronDown,
  User as UserIcon,
  Settings,
  LogOut,
  LifeBuoy,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export type HeaderUser = {
  name: string;
  email: string;
  role: string;
  initials: string;
  avatarUrl?: string;
};

type Props = {
  user: HeaderUser;
  onMenuClick?: () => void;
};

function useBreadcrumbs() {
  const pathname = usePathname();
  const segments = (pathname ?? "").split("/").filter(Boolean);
  return segments.map((seg, i) => {
    const href = "/" + segments.slice(0, i + 1).join("/");
    const label = seg.charAt(0).toUpperCase() + seg.slice(1).replace(/-/g, " ");
    return { href, label };
  });
}

export default function Header({ user, onMenuClick }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const breadcrumbs = useBreadcrumbs();

  useEffect(() => {
    function handle(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    }
    if (menuOpen) document.addEventListener("mousedown", handle);
    return () => document.removeEventListener("mousedown", handle);
  }, [menuOpen]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setMenuOpen(false);
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  async function handleLogout() {
    setMenuOpen(false);
    setSigningOut(true);
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/admin/login");
    router.refresh();
  }

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-slate-200/80 bg-white/80 px-4 backdrop-blur-md lg:px-8">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onMenuClick}
          className="rounded-lg p-2 text-slate-600 transition hover:bg-slate-100 md:hidden"
          aria-label="Open menu"
        >
          <Menu className="h-5 w-5" />
        </button>

        <nav aria-label="Breadcrumb" className="hidden min-w-0 sm:block">
          <ol className="flex items-center gap-1.5 text-sm">
            {breadcrumbs.map((crumb, i) => {
              const isLast = i === breadcrumbs.length - 1;
              return (
                <li
                  key={crumb.href}
                  className="flex min-w-0 items-center gap-1.5"
                >
                  {i > 0 && (
                    <span className="select-none text-slate-300">/</span>
                  )}
                  {isLast ? (
                    <span className="truncate font-semibold text-slate-900">
                      {crumb.label}
                    </span>
                  ) : (
                    <Link
                      href={crumb.href}
                      className="truncate text-slate-500 transition hover:text-slate-800"
                    >
                      {crumb.label}
                    </Link>
                  )}
                </li>
              );
            })}
          </ol>
        </nav>

        <h2 className="truncate text-sm font-semibold text-slate-700 sm:hidden">
          {breadcrumbs.at(-1)?.label ?? "Admin"}
        </h2>
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
        <Link href="/" className="hidden sm:block">
          <Image
            src="/EPEE_LOGO.png"
            alt="APEE"
            width={100}
            height={28}
            priority
            className="h-6 w-auto opacity-90 transition-opacity hover:opacity-100"
          />
        </Link>

        <div className="relative" ref={menuRef}>
          <button
            onClick={() => setMenuOpen((v) => !v)}
            aria-haspopup="menu"
            aria-expanded={menuOpen}
            className={`flex items-center gap-2.5 rounded-full py-1 pl-1 pr-2 transition ${
              menuOpen ? "bg-slate-100" : "hover:bg-slate-100"
            }`}
          >
            <Avatar user={user} size="sm" />
            <div className="hidden flex-col items-start pr-1 leading-tight sm:flex">
              <span className="max-w-[140px] truncate text-[13px] font-semibold text-slate-900">
                {user.name}
              </span>
              <span className="text-[11px] text-slate-500">{user.role}</span>
            </div>
            <ChevronDown
              className={`hidden h-3.5 w-3.5 text-slate-400 transition-transform duration-200 sm:block ${
                menuOpen ? "rotate-180" : ""
              }`}
            />
          </button>

          {menuOpen && (
            <div
              role="menu"
              className="absolute right-0 mt-2 w-64 origin-top-right overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl shadow-slate-900/5"
            >
              <div className="flex items-center gap-3 border-b border-slate-100 px-4 py-3.5">
                <Avatar user={user} size="md" />
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-slate-900">
                    {user.name}
                  </p>
                  <p className="truncate text-xs text-slate-500">
                    {user.email}
                  </p>
                </div>
              </div>

              <div className="p-1.5">
                <MenuItem
                  icon={UserIcon}
                  label="Profile"
                  href="/admin/profile"
                />
              </div>

              <div className="border-t border-slate-100 p-1.5">
                <button
                  type="button"
                  role="menuitem"
                  onClick={handleLogout}
                  disabled={signingOut}
                  className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                >
                  <LogOut className="h-4 w-4" />
                  {signingOut ? "Signing out…" : "Logout"}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

function Avatar({ user, size }: { user: HeaderUser; size: "sm" | "md" }) {
  const dims = size === "sm" ? "h-9 w-9 text-[13px]" : "h-10 w-10 text-sm";
  const ring =
    size === "sm" ? "ring-2 ring-white shadow-sm shadow-blue-600/20" : "";

  if (user.avatarUrl) {
    return (
      <img
        src={user.avatarUrl}
        alt={user.name}
        className={`${dims} ${ring} rounded-full object-cover`}
      />
    );
  }

  return (
    <div
      className={`flex ${dims} ${ring} items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-blue-700 font-semibold text-white`}
    >
      {user.initials}
    </div>
  );
}

function MenuItem({
  icon: Icon,
  label,
  href,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  href: string;
}) {
  return (
    <Link
      href={href}
      role="menuitem"
      className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-slate-700 transition hover:bg-slate-50 hover:text-slate-900"
    >
      <Icon className="h-4 w-4 text-slate-400" />
      {label}
    </Link>
  );
}
