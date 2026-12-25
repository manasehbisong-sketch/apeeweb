// app/(standard-pages)/internship/apply/volunteer/page.tsx

import { Suspense } from "react";
import FellowshipApplicationPage from "@/components/standard-pages/FellowshipApplicationPage";
import { createClient } from "@/lib/supabase/server";

async function getRecruitingPrograms() {
  const supabase = await createClient();
  const { data } = await supabase
    .from("programs")
    .select("slug, title, summary, category, image")
    .eq("published", true)
    .eq("recruiting", true)
    .order("display_order", { ascending: true })
    .order("title", { ascending: true });
  return data ?? [];
}

export default async function VolunteerApplyPage() {
  const programs = await getRecruitingPrograms();
  return (
    <Suspense
      fallback={
        <div className="flex h-[60vh] items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-slate-200 border-t-blue-600" />
        </div>
      }
    >
      <FellowshipApplicationPage programs={programs} />
    </Suspense>
  );
}
