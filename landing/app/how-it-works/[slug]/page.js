import { notFound } from "next/navigation";
import InfoPage from "@/components/InfoPage";
import { how } from "@/lib/content";

const list = how.filter((x) => x.slug);
export const dynamicParams = false;
export function generateStaticParams() { return list.map((x) => ({ slug: x.slug })); }
export function generateMetadata({ params }) {
  const it = list.find((x) => x.slug === params.slug);
  return { title: it ? `${it.title} — DemandLens` : "DemandLens" };
}
export default function Page({ params }) {
  const it = list.find((x) => x.slug === params.slug);
  if (!it) notFound();
  return (
    <InfoPage badge="How it works" title={it.title} intro={it.intro} bullets={it.points} cta={{ label: "Start free", href: "https://demandlens.pages.dev/app" }}
      cardsTitle="More steps" cards={how.filter((x) => x.title !== it.title)} />
  );
}
