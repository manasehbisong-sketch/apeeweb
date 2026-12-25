import {
  HeroProvider,
  PageHeroRenderer,
} from "@/components/standard-pages/PageHero";

export default function OtherPagesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <HeroProvider>
      <PageHeroRenderer />
      {children}
    </HeroProvider>
  );
}
