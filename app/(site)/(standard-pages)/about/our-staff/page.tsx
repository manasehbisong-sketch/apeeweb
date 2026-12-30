// app/(standard-pages)/about/staff/page.tsx

import Staff from "@/components/standard-pages/Staff";
import type { StaffMember } from "@/components/standard-pages/Staff";
import { createClient } from "@/lib/supabase/server";
import { isDisplayableCopy } from "@/lib/public-copy";

export const revalidate = 60;

type StaffRow = {
  name: string;
  role: string;
  credentials: string | null;
  image: string | null;
  tags: string[]; // text[] NOT NULL default '{}'
  is_founder: boolean;
  display_order: number;
};

async function getStaff(): Promise<{
  founder: StaffMember | null;
  members: StaffMember[];
}> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("staff")
    .select("name, role, credentials, image, tags, is_founder, display_order")
    .eq("published", true)
    .order("display_order", { ascending: true })
    .order("name", { ascending: true });

  if (error) {
    console.error("[staff] fetch error:", error);
    return { founder: null, members: [] };
  }

  const rows = ((data ?? []) as StaffRow[]).filter(
    (r) => isDisplayableCopy(r.name) && isDisplayableCopy(r.role),
  );

  const map = (row: StaffRow): StaffMember => ({
    name: row.name,
    role: row.role,
    credentials: row.credentials ?? "",
    image: row.image ?? "",
    tags: row.tags.length ? row.tags : undefined,
  });

  const founderRow = rows.find((r) => r.is_founder);

  return {
    founder: founderRow ? map(founderRow) : null,
    members: rows.filter((r) => !r.is_founder).map(map),
  };
}

export default async function OurStaffPage() {
  const { founder, members } = await getStaff();

  return <Staff founder={founder} members={members} />;
}
