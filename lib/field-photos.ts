const PHOTO_DIMENSIONS = [
  [1080, 470],
  [1080, 602],
  [1080, 594],
  [1080, 596],
  [1080, 594],
  [800, 1600],
  [1080, 580],
  [1080, 760],
  [1080, 506],
  [1080, 606],
  [1080, 582],
  [1080, 594],
  [1080, 584],
  [1080, 578],
  [1015, 1600],
  [1080, 524],
  [1080, 804],
  [1080, 584],
  [1080, 566],
  [1080, 668],
  [1080, 604],
  [1080, 1598],
  [1080, 788],
  [1080, 592],
  [1080, 760],
  [1080, 750],
  [1080, 804],
  [1600, 773],
  [1080, 590],
  [720, 1280],
  [1600, 1341],
  [1280, 720],
  [1600, 1118],
  [1080, 810],
  [1080, 665],
  [1080, 714],
  [1600, 1340],
  [1080, 593],
  [1080, 608],
  [1080, 754],
  [1600, 823],
  [1600, 1340],
  [1280, 1072],
  [1280, 1072],
  [1280, 1072],
  [1280, 1072],
  [1080, 1586],
  [1600, 1340],
  [1600, 1340],
  [1280, 1072],
  [1600, 1340],
] as const;

export type FieldPhoto = {
  id: string;
  src: string;
  alt: string;
  caption: string;
  category: string;
  aspect: number;
};

export const FIELD_PHOTOS: FieldPhoto[] = PHOTO_DIMENSIONS.map(
  ([width, height], index) => {
    const number = String(index + 1).padStart(2, "0");

    return {
      id: `field-photo-${number}`,
      src: `/fieldwork/${number}.jpeg`,
      alt: "Young people and community members taking part in APEE activities in Cameroon",
      caption: "A moment from APEE-Cameroon's youth and community work.",
      category: "Community work",
      aspect: width / height,
    };
  },
);

export function fieldPhoto(index: number): FieldPhoto {
  return FIELD_PHOTOS[index % FIELD_PHOTOS.length];
}
