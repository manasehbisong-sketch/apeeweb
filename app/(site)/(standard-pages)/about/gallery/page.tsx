// app/(standard-pages)/about/gallery/page.tsx
import Gallery, {
  type GalleryImage,
} from "@/components/standard-pages/Gallery";
import { createClient } from "@/lib/supabase/server";

export const revalidate = 60;

type GalleryRow = {
  id: string;
  src: string;
  alt: string;
  caption: string | null;
  category: string;
  aspect: number | string;
};

export default async function GalleryPage() {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("gallery")
    .select("id, src, alt, caption, category, aspect")
    .eq("published", true)
    .order("display_order", { ascending: true });

  if (error) {
    console.error("[gallery] fetch error:", error);
  }

  const images: GalleryImage[] = ((data ?? []) as GalleryRow[])
    .filter((row) => !!row.src)
    .map((row) => ({
      id: row.id,
      src: row.src,
      alt: row.alt ?? "",
      caption: row.caption ?? "",
      category: row.category ?? "General",
      aspect: Number(row.aspect) || 1,
    }));

  return <Gallery images={images} />;
}
