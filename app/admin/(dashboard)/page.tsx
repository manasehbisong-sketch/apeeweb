import Link from "next/link";
import {
  FolderKanban, BookOpen, FileText, Mail, Users, Image as ImageIcon,
  Building2, BarChart3, HelpCircle, ArrowRight, Inbox,
  ShieldAlert,
} from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { ALL_PERMISSIONS, canSee, type Permission } from "@/lib/permissions";

export const revalidate = 0;

/* ================= DATA ================= */

type Viewer = {
  id: string;
  isSuper: boolean;
  permissions: Permission[];
};

async function getViewer(): Promise<Viewer | null> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: profile } = await supabase
    .from("profiles")
    .select("admin_role")
    .eq("id", user.id)
    .maybeSingle();

  if (!profile?.admin_role) return null;

  if (profile.admin_role === "super_admin") {
    return { id: user.id, isSuper: true, permissions: [...ALL_PERMISSIONS] };
  }

  const { data: rows } = await supabase
    .from("admin_permissions")
    .select("permission")
    .eq("user_id", user.id);

  const perms = (rows ?? [])
    .map((r) => r.permission as Permission)
    .filter((p): p is Permission =>
      (ALL_PERMISSIONS as readonly string[]).includes(p),
    );

  return { id: user.id, isSuper: false, permissions: perms };
}

async function getDashboardData() {
  const supabase = await createClient();

  const [
    programsRes, resourcesRes, applicationsRes, contactRes,
    galleryRes, partnersRes, staffRes, faqsRes, statsRes,
    recentApplicationsRes, recentMessagesRes,
  ] = await Promise.all([
    supabase.from("programs").select("*", { count: "exact", head: true }).eq("published", true),
    supabase.from("resources").select("*", { count: "exact", head: true }),
    supabase.from("applications").select("*", { count: "exact", head: true }).eq("status", "pending"),
    supabase.from("contact_messages").select("*", { count: "exact", head: true }).eq("status", "new"),
    supabase.from("gallery").select("*", { count: "exact", head: true }).eq("published", true),
    supabase.from("partners").select("*", { count: "exact", head: true }).eq("published", true),
    supabase.from("staff").select("*", { count: "exact", head: true }).eq("published", true),
    supabase.from("faqs").select("*", { count: "exact", head: true }).eq("published", true),
    supabase.from("stats").select("*", { count: "exact", head: true }).eq("published", true),
    supabase.from("applications")
      .select("id, kind, full_name, email, status, created_at")
      .order("created_at", { ascending: false }).limit(5),
    supabase.from("contact_messages")
      .select("id, full_name, subject, status, created_at")
      .order("created_at", { ascending: false }).limit(5),
  ]);

  return {
    programs: programsRes.count ?? 0,
    resources: resourcesRes.count ?? 0,
    pendingApplications: applicationsRes.count ?? 0,
    unreadMessages: contactRes.count ?? 0,
    gallery: galleryRes.count ?? 0,
    partners: partnersRes.count ?? 0,
    staff: staffRes.count ?? 0,
    faqs: faqsRes.count ?? 0,
    stats: statsRes.count ?? 0,
    recentApplications: recentApplicationsRes.data ?? [],
    recentMessages: recentMessagesRes.data ?? [],
  };
}

/* ================= LABELS ================= */

const KIND_LABELS: Record<string, string> = {
  internship: "Internship",
  program: "Program",
  volunteer: "Volunteer",
};

const APPLICATION_STATUS_STYLES: Record<string, string> = {
  pending: "bg-amber-50 text-amber-700 ring-amber-200",
  reviewing: "bg-blue-50 text-blue-700 ring-blue-200",
  accepted: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  rejected: "bg-red-50 text-red-700 ring-red-200",
  archived: "bg-slate-100 text-slate-600 ring-slate-200",
};

function timeAgo(iso: string): string {
  const diff = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
  if (diff < 60) return "just now";
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  if (diff < 604800) return `${Math.floor(diff / 86400)}d ago`;
  return new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
}

/* ================= STYLES ================= */

const SURFACE = "rounded-xl border border-slate-200 bg-white";
const FOCUS =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2";
const FOCUS_INSET =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-600";

/* ================= PAGE ================= */

export default async function AdminDashboardPage() {
  const [viewer, data] = await Promise.all([getViewer(), getDashboardData()]);

  if (!viewer) {
    return (
      <div className="mx-auto flex max-w-md items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
        <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
        You do not have access to the admin dashboard.
      </div>
    );
  }

  const perms = viewer.isSuper ? ("all" as const) : viewer.permissions;

  const show = {
    programs: canSee("programs", perms),
    resources: canSee("resources", perms),
    applications: canSee("applications", perms),
    messages: canSee("messages", perms),
    gallery: canSee("gallery", perms),
    partners: canSee("partners", perms),
    staff: canSee("staff", perms),
    faqs: canSee("faqs", perms),
    stats: canSee("stats", perms),
  };

  const anyVisible = Object.values(show).some(Boolean);

  if (!anyVisible) {
    return (
      <div className={`mx-auto mt-8 max-w-md p-8 text-center ${SURFACE}`}>
        <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-500">
          <ShieldAlert className="h-5 w-5" />
        </div>
        <h1 className="mt-4 text-lg font-semibold tracking-tight text-slate-900">
          No permissions assigned
        </h1>
        <p className="mt-1.5 text-sm leading-6 text-slate-500">
          Your account is active but has no dashboard access yet. Ask a super
          admin to grant you permissions.
        </p>
      </div>
    );
  }

  const contentCards = [
    show.programs && { key: "programs", label: "Programs", value: data.programs, icon: <FolderKanban className="h-4 w-4" />, href: "/admin/about/programs" },
    show.gallery && { key: "gallery", label: "Gallery", value: data.gallery, icon: <ImageIcon className="h-4 w-4" />, href: "/admin/about/gallery" },
    show.partners && { key: "partners", label: "Partners", value: data.partners, icon: <Building2 className="h-4 w-4" />, href: "/admin/about/partners" },
    show.staff && { key: "staff", label: "Staff", value: data.staff, icon: <Users className="h-4 w-4" />, href: "/admin/about/staff" },
    show.faqs && { key: "faqs", label: "FAQs", value: data.faqs, icon: <HelpCircle className="h-4 w-4" />, href: "/admin/about/faqs" },
    show.stats && { key: "stats", label: "Stats", value: data.stats, icon: <BarChart3 className="h-4 w-4" />, href: "/admin/about/stats" },
  ].filter(Boolean) as Array<{
    key: string; label: string; value: number;
    icon: React.ReactNode; href: string;
  }>;

  const totalContent = contentCards.reduce((sum, c) => sum + c.value, 0);

  const hasQueues = show.applications || show.messages;
  const hasContent = contentCards.length > 0 || show.resources;
  const hasQuickActions =
    show.programs || show.resources || show.gallery || show.faqs;

  // Rows flow into columns when the content panel has the full page width.
  const contentListClass = hasQueues
    ? "grid gap-x-4 p-2 sm:grid-cols-2 xl:grid-cols-1"
    : "grid gap-x-4 p-2 sm:grid-cols-2 lg:grid-cols-3";

  return (
    <div className="space-y-6">
      {/* Header + quick actions */}
      <header className="flex flex-col gap-5 border-b border-slate-200 pb-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="min-w-0">
          <p className="text-xs font-medium text-slate-500">
            {new Date().toLocaleDateString("en-GB", {
              weekday: "long", day: "numeric", month: "long", year: "numeric",
            })}
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-slate-950">
            Dashboard
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            {viewer.isSuper
              ? "Everything at a glance — content, applications, and messages."
              : "Your workspace — limited to what you manage."}
          </p>
        </div>

        {hasQuickActions && (
          <nav
            aria-label="Quick actions"
            className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap lg:justify-end [&>*:last-child:nth-child(odd)]:col-span-2"
          >
            {show.programs && (
              <QuickAction href="/admin/about/programs/new" label="New program"
                icon={<FolderKanban className="h-4 w-4" />} />
            )}
            {show.resources && (
              <QuickAction href="/admin/resources/new" label="New resource"
                icon={<BookOpen className="h-4 w-4" />} />
            )}
            {show.gallery && (
              <QuickAction href="/admin/about/gallery/new" label="Upload photo"
                icon={<ImageIcon className="h-4 w-4" />} />
            )}
            {show.faqs && (
              <QuickAction href="/admin/about/faqs/new" label="New FAQ"
                icon={<HelpCircle className="h-4 w-4" />} />
            )}
          </nav>
        )}
      </header>

      <div
        className={`grid items-start gap-6 ${
          hasQueues && hasContent ? "xl:grid-cols-[minmax(0,1fr)_18rem]" : ""
        }`}
      >
        {/* Work queues */}
        {hasQueues && (
          <div
            className={`grid min-w-0 items-start gap-6 ${
              show.applications && show.messages
                ? hasContent ? "min-[1440px]:grid-cols-2" : "xl:grid-cols-2"
                : ""
            }`}
          >
            {show.applications && (
              <RecentApplications
                items={data.recentApplications}
                pending={data.pendingApplications}
              />
            )}
            {show.messages && (
              <RecentMessages
                items={data.recentMessages}
                unread={data.unreadMessages}
              />
            )}
          </div>
        )}

        {/* Content */}
        {hasContent && (
          <aside aria-labelledby="content-heading" className={`min-w-0 overflow-hidden ${SURFACE}`}>
            <div className="border-b border-slate-100 px-5 py-4">
              <h2 id="content-heading" className="text-sm font-semibold text-slate-900">
                Content overview
              </h2>
              {contentCards.length > 0 && (
                <p className="mt-3 flex items-baseline gap-2">
                  <span className="text-3xl font-semibold tracking-tight text-slate-950 tabular-nums">
                    {totalContent.toLocaleString()}
                  </span>
                  <span className="text-sm text-slate-500">
                    published item{totalContent === 1 ? "" : "s"}
                  </span>
                </p>
              )}
            </div>

            {contentCards.length > 0 && (
              <ul className={contentListClass}>
                {contentCards.map(({ key, ...card }) => (
                  <li key={key}>
                    <ContentRow {...card} />
                  </li>
                ))}
              </ul>
            )}

            {/* Kept apart: resources are not part of the published total. */}
            {show.resources && (
              <div className={`bg-slate-50/70 p-2 ${contentCards.length > 0 ? "border-t border-slate-100" : ""}`}>
                <ContentRow
                  href="/admin/resources"
                  label="Resources"
                  value={data.resources}
                  icon={<BookOpen className="h-4 w-4" />}
                />
              </div>
            )}
          </aside>
        )}
      </div>
    </div>
  );
}

/* ================= COMPONENTS ================= */

function ContentRow({
  label, value, icon, href,
}: {
  label: string; value: number; icon: React.ReactNode; href: string;
}) {
  return (
    <Link
      href={href}
      className={`group flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm transition-colors hover:bg-slate-100 ${FOCUS_INSET}`}
    >
      <span className="shrink-0 text-slate-400 transition-colors group-hover:text-blue-700">
        {icon}
      </span>
      <span className="min-w-0 flex-1 truncate text-slate-700 group-hover:text-slate-950">
        {label}
      </span>
      <span className="font-semibold text-slate-900 tabular-nums">
        {value.toLocaleString()}
      </span>
      <ArrowRight className="h-3.5 w-3.5 shrink-0 text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-slate-600" />
    </Link>
  );
}

function QuickAction({
  href, label, icon,
}: { href: string; label: string; icon: React.ReactNode }) {
  return (
    <Link
      href={href}
      className={`group inline-flex h-10 items-center justify-center gap-2 whitespace-nowrap rounded-lg border border-slate-200 bg-white px-3.5 text-sm font-medium text-slate-700 shadow-sm transition-colors hover:border-slate-300 hover:bg-slate-50 hover:text-slate-950 ${FOCUS}`}
    >
      <span className="text-slate-400 transition-colors group-hover:text-blue-700">
        {icon}
      </span>
      {label}
    </Link>
  );
}

const TONE_STYLES = {
  amber: {
    wrap: "bg-amber-50/70 hover:bg-amber-50",
    bar: "bg-amber-500",
    value: "text-amber-900",
  },
  rose: {
    wrap: "bg-rose-50/70 hover:bg-rose-50",
    bar: "bg-rose-500",
    value: "text-rose-900",
  },
} as const;

/** Shared frame for an inbox-style list: heading, outstanding count, rows. */
function QueuePanel({
  id, title, caption, href, count, countLabel, detail, tone, children,
}: {
  id: string;
  title: string;
  caption: string;
  href: string;
  count: number;
  countLabel: string;
  detail: string;
  tone: keyof typeof TONE_STYLES;
  children: React.ReactNode;
}) {
  const t = TONE_STYLES[tone];
  const active = count > 0;

  return (
    <section aria-labelledby={id} className={`min-w-0 overflow-hidden ${SURFACE}`}>
      <div className="flex items-center justify-between gap-3 px-5 py-4">
        <div className="min-w-0">
          <h2 id={id} className="text-sm font-semibold text-slate-900">{title}</h2>
          <p className="mt-0.5 text-xs text-slate-500">{caption}</p>
        </div>
        <Link
          href={href}
          className={`group inline-flex shrink-0 items-center gap-1 rounded-md px-2 py-1.5 text-xs font-medium text-blue-700 transition-colors hover:bg-blue-50 ${FOCUS}`}
        >
          View all
          <ArrowRight className="h-3 w-3 transition group-hover:translate-x-0.5" />
        </Link>
      </div>

      <Link
        href={href}
        className={`group relative flex items-center gap-4 border-y border-slate-100 px-5 py-3.5 transition-colors ${
          active ? t.wrap : "hover:bg-slate-50"
        } ${FOCUS_INSET}`}
      >
        {active && <span aria-hidden className={`absolute inset-y-0 left-0 w-0.5 ${t.bar}`} />}
        <span
          className={`min-w-9 text-3xl font-semibold tracking-tight tabular-nums ${
            active ? t.value : "text-slate-400"
          }`}
        >
          {count.toLocaleString()}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-medium text-slate-900">{countLabel}</span>
          <span className="block text-xs leading-5 text-slate-600">{detail}</span>
        </span>
        <ArrowRight className="h-4 w-4 shrink-0 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-slate-700" />
      </Link>

      {children}
    </section>
  );
}

function initials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => Array.from(part)[0] ?? "")
    .join("")
    .toUpperCase();
}

function Avatar({ name }: { name: string }) {
  return (
    <span
      aria-hidden
      className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-slate-100 text-xs font-semibold text-slate-600 ring-1 ring-inset ring-slate-200"
    >
      {initials(name)}
    </span>
  );
}

function RecentApplications({
  items, pending,
}: {
  items: Array<{
    id: string; kind: string; full_name: string;
    email: string; status: string; created_at: string;
  }>;
  pending: number;
}) {
  return (
    <QueuePanel
      id="applications-heading"
      title="Recent applications"
      caption="Latest requests to join"
      href="/admin/applications"
      count={pending}
      countLabel={`Pending application${pending === 1 ? "" : "s"}`}
      detail="Review internship, program, and volunteer requests."
      tone="amber"
    >
      {items.length === 0 ? (
        <EmptyState icon={<Inbox className="h-4 w-4" />} text="No applications yet." />
      ) : (
        <ul className="divide-y divide-slate-100">
          {items.map((app) => (
            <li key={app.id}>
              <Link href={`/admin/applications/${app.id}`}
                className={`group flex items-center gap-3 px-5 py-3 transition-colors hover:bg-slate-50 ${FOCUS_INSET}`}>
                <Avatar name={app.full_name} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-slate-900 group-hover:text-blue-700">
                    {app.full_name}
                  </p>
                  <p className="mt-0.5 truncate text-xs text-slate-500">
                    {KIND_LABELS[app.kind] ?? app.kind} ·{" "}
                    <time dateTime={app.created_at}>{timeAgo(app.created_at)}</time>
                  </p>
                </div>
                <span className={`inline-flex shrink-0 items-center rounded-md px-2 py-0.5 text-[11px] font-medium ring-1 ring-inset ${
                  APPLICATION_STATUS_STYLES[app.status] ?? "bg-slate-100 text-slate-600 ring-slate-200"
                }`}>
                  {app.status.charAt(0).toUpperCase() + app.status.slice(1)}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </QueuePanel>
  );
}

function RecentMessages({
  items, unread,
}: {
  items: Array<{
    id: string; full_name: string; subject: string;
    status: string; created_at: string;
  }>;
  unread: number;
}) {
  return (
    <QueuePanel
      id="messages-heading"
      title="Recent messages"
      caption="Latest from the contact form"
      href="/admin/contact"
      count={unread}
      countLabel={`Unread message${unread === 1 ? "" : "s"}`}
      detail="Messages from the public contact form."
      tone="rose"
    >
      {items.length === 0 ? (
        <EmptyState icon={<Mail className="h-4 w-4" />} text="No messages yet." />
      ) : (
        <ul className="divide-y divide-slate-100">
          {items.map((msg) => {
            const isNew = msg.status === "new";
            return (
              <li key={msg.id}>
                <Link href={`/admin/contact/${msg.id}`}
                  className={`group flex items-center gap-3 px-5 py-3 transition-colors hover:bg-slate-50 ${FOCUS_INSET}`}>
                  <Avatar name={msg.full_name} />
                  <div className="min-w-0 flex-1">
                    <p className={`truncate text-sm group-hover:text-blue-700 ${
                      isNew ? "font-semibold text-slate-950" : "font-medium text-slate-700"
                    }`}>
                      {msg.subject}
                    </p>
                    <p className="mt-0.5 truncate text-xs text-slate-500">
                      {msg.full_name} ·{" "}
                      <time dateTime={msg.created_at}>{timeAgo(msg.created_at)}</time>
                    </p>
                  </div>
                  {isNew && (
                    <span className="h-2 w-2 shrink-0 rounded-full bg-rose-500">
                      <span className="sr-only">Unread</span>
                    </span>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </QueuePanel>
  );
}

function EmptyState({ icon, text }: { icon: React.ReactNode; text: string }) {
  return (
    <div className="flex flex-col items-center justify-center px-5 py-10 text-center">
      <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-dashed border-slate-300 text-slate-400">
        {icon}
      </div>
      <p className="mt-3 text-sm text-slate-500">{text}</p>
    </div>
  );
}
