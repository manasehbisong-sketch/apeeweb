import {
  LayoutDashboard,
  Info,
  FolderKanban,
  BookOpen,
  FileText,
  Mail,
  Shield,
  ShieldCheck,
  ImageIcon,
  type LucideIcon,
} from "lucide-react";

export type AdminPermission =
  | "publication"
  | "blog"
  | "policy_brief"
  | "newsletter"
  | "strategic_plan"
  | "annual_report"
  | "constitution"
  | "programs"
  | "gallery"
  | "partners"
  | "faqs"
  | "volunteering"
  | "contact"
  | "stats"
  | "staff";

export type NavChild = {
  label: string;
  href: string;
  permission?: AdminPermission;
};

export type NavItem = {
  label: string;
  href: string;
  icon: LucideIcon;
  children?: NavChild[];
  permission?: AdminPermission;
  superAdminOnly?: boolean;
};

export const navItems: NavItem[] = [
  {
    label: "Dashboard",
    href: "/admin",
    icon: LayoutDashboard,
  },

  {
    label: "About",
    href: "/admin/about",
    icon: Info,
    children: [
      { label: "Staff", href: "/admin/about/staff", permission: "staff" },
      { label: "Gallery", href: "/admin/about/gallery", permission: "gallery" },
      {
        label: "Partners",
        href: "/admin/about/partners",
        permission: "partners",
      },
      { label: "FAQ", href: "/admin/about/faqs", permission: "faqs" },
      { label: "Stats", href: "/admin/about/stats", permission: "stats" },
    ],
  },
  {
    label: "Projects",
    href: "/admin/programs",
    icon: FolderKanban,
    permission: "programs",
  },
  {
    label: "Resources",
    href: "/admin/resources",
    icon: BookOpen,
    permission: "publication",
  },
  {
    label: "Applications",
    href: "/admin/applications",
    icon: FileText,
    permission: "volunteering",
  },
  {
    label: "Messages",
    href: "/admin/contact",
    icon: Mail,
    permission: "contact",
  },
  {
    label: "Admins",
    href: "/admin/admins",
    icon: ShieldCheck,
    superAdminOnly: true,
  },
  {
    label: "Hero",
    href: "/admin/hero",
    icon: ImageIcon,
    permission: "publication",
  },
];
