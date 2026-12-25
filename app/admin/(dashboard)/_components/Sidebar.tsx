"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ChevronDown, X, ShieldCheck } from "lucide-react";
import { navItems, type AdminPermission } from "./nav-config";

export type SidebarUser = {
  name: string;
  adminRole: "admin" | "super_admin";
  permissions: AdminPermission[];
};

type Props = {
  user: SidebarUser;
  mobileOpen?: boolean;
  onMobileClose?: () => void;
};

export default function Sidebar({
  user,
  mobileOpen = false,
  onMobileClose,
}: Props) {
  const pathname = usePathname();
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const next: Record<string, boolean> = {};
    navItems.forEach((item) => {
      if (
        item.children?.some(
          (c) => pathname === c.href || pathname.startsWith(c.href + "/"),
        )
      ) {
        next[item.href] = true;
      }
    });
    if (Object.keys(next).length) {
      setOpenGroups((prev) => ({ ...prev, ...next }));
    }
  }, [pathname]);

  useEffect(() => {
    onMobileClose?.();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  useEffect(() => {
    if (!mobileOpen) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onMobileClose?.();
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [mobileOpen, onMobileClose]);

  useEffect(() => {
    if (!mobileOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [mobileOpen]);

  const isSuperAdmin = user.adminRole === "super_admin";
  const hasPermission = (p?: AdminPermission) =>
    !p || isSuperAdmin || user.permissions.includes(p);

  const isActive = (href: string) =>
    href === "/admin"
      ? pathname === "/admin"
      : pathname === href || pathname.startsWith(href + "/");

  const visibleItems = navItems.filter((item) => {
    if (item.superAdminOnly && !isSuperAdmin) return false;
    return hasPermission(item.permission);
  });

  const navContent = (
    <>
      <div className="flex h-16 shrink-0 items-center gap-3 border-b border-slate-100 px-5">
        <Image
          src="/EPEE_LOGO.png"
          alt="APEE"
          width={100}
          height={28}
          priority
          className="h-7 w-auto"
        />
        <div className="flex flex-col leading-tight">
          <span className="text-[11px] font-medium text-slate-400">
            Admin Console
          </span>
        </div>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {visibleItems.map((item) => {
          const active = isActive(item.href);
          const Icon = item.icon;
          const children = (item.children ?? []).filter((c) =>
            hasPermission(c.permission),
          );
          const hasChildren = children.length > 0;
          const isOpen = openGroups[item.href] ?? false;

          return (
            <div key={item.href}>
              {hasChildren ? (
                <button
                  type="button"
                  onClick={() =>
                    setOpenGroups((prev) => ({
                      ...prev,
                      [item.href]: !prev[item.href],
                    }))
                  }
                  aria-expanded={isOpen}
                  className={`group flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                    active
                      ? "bg-blue-50 text-blue-800"
                      : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                  }`}
                >
                  <Icon
                    className={`h-4 w-4 shrink-0 ${
                      active
                        ? "text-blue-600"
                        : "text-slate-400 group-hover:text-slate-600"
                    }`}
                    strokeWidth={2}
                  />
                  <span className="flex-1 text-left">{item.label}</span>
                  <ChevronDown
                    className={`h-3.5 w-3.5 text-slate-400 transition-transform duration-200 ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>
              ) : (
                <Link
                  href={item.href}
                  className={`group flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                    active
                      ? "bg-blue-50 text-blue-800"
                      : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                  }`}
                >
                  <Icon
                    className={`h-4 w-4 shrink-0 ${
                      active
                        ? "text-blue-600"
                        : "text-slate-400 group-hover:text-slate-600"
                    }`}
                    strokeWidth={2}
                  />
                  <span className="flex-1">{item.label}</span>
                </Link>
              )}

              {hasChildren && (
                <div
                  className={`grid transition-all duration-200 ease-out ${
                    isOpen
                      ? "mt-0.5 grid-rows-[1fr] opacity-100"
                      : "grid-rows-[0fr] opacity-0"
                  }`}
                >
                  <div className="overflow-hidden">
                    <div className="ml-[22px] space-y-0.5 border-l border-slate-200 py-0.5 pl-3">
                      {children.map((child) => {
                        const childActive = isActive(child.href);
                        return (
                          <Link
                            key={child.href}
                            href={child.href}
                            className={`relative block rounded-md px-3 py-1.5 text-[13px] transition-colors ${
                              childActive
                                ? "bg-blue-50/50 font-semibold text-blue-700"
                                : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
                            }`}
                          >
                            {childActive && (
                              <span className="absolute -left-[13px] top-1/2 h-4 w-[2px] -translate-y-1/2 rounded-full bg-blue-500" />
                            )}
                            {child.label}
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </nav>

      <div className="shrink-0 border-t border-slate-100 p-3">
        <div className="flex items-start gap-2.5 rounded-xl bg-gradient-to-br from-blue-50 to-blue-100/40 p-3 ring-1 ring-blue-100">
          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-blue-600 text-white">
            <ShieldCheck className="h-3.5 w-3.5" />
          </div>
          <div className="min-w-0">
            <p className="text-[12px] font-semibold leading-tight text-blue-900">
              {isSuperAdmin ? "Super Admin" : "Admin"}
            </p>
            <p className="mt-0.5 text-[11px] leading-snug text-blue-700/80">
              {isSuperAdmin
                ? "Full access"
                : `${user.permissions.length} permission${
                    user.permissions.length === 1 ? "" : "s"
                  }`}
            </p>
          </div>
        </div>
      </div>
    </>
  );

  return (
    <>
      {/* Desktop — sticky, viewport height, internal scroll */}
      <aside className="sticky top-0 hidden h-screen w-72 shrink-0 flex-col border-r border-slate-200/80 bg-white md:flex">
        {navContent}
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div
            className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
            onClick={onMobileClose}
          />
          <div className="absolute left-0 top-0 flex h-full w-72 max-w-[85vw] flex-col bg-white shadow-2xl">
            <button
              type="button"
              onClick={onMobileClose}
              aria-label="Close menu"
              className="absolute right-3 top-3 z-10 rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
            >
              <X className="h-4 w-4" />
            </button>
            {navContent}
          </div>
        </div>
      )}
    </>
  );
}
