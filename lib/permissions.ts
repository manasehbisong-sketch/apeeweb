export const ALL_PERMISSIONS = [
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

export type Permission = (typeof ALL_PERMISSIONS)[number];

/**
 * Maps each dashboard section to the permission(s) that unlock it.
 * Super admins bypass this entirely.
 */
export const PERMISSION_GROUPS = {
  programs: ["programs"],
  resources: ["publication", "blog", "policy_brief", "newsletter",
              "strategic_plan", "annual_report", "constitution"],
  applications: ["volunteering", "programs"],
  messages: ["contact"],
  gallery: ["gallery"],
  partners: ["partners"],
  staff: ["staff"],
  faqs: ["faqs"],
  stats: ["stats"],
} as const satisfies Record<string, readonly Permission[]>;

export type Section = keyof typeof PERMISSION_GROUPS;

export function canSee(
  section: Section,
  permissions: Permission[] | "all" | null,
): boolean {
  if (permissions === "all") return true;
  if (!permissions) return false;
  const required = PERMISSION_GROUPS[section];
  return required.some((p) => permissions.includes(p));
}
