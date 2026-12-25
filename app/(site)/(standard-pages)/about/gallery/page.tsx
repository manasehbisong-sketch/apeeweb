// app/(standard-pages)/about/gallery/page.tsx

import Gallery from "@/components/standard-pages/Gallery";
import { FIELD_PHOTOS } from "@/lib/field-photos";

export default function GalleryPage() {
  return <Gallery images={FIELD_PHOTOS} />;
}
