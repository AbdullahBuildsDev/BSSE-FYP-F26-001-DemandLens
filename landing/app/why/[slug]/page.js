import { notFound } from "next/navigation";
import InfoPage from "@/components/InfoPage";
import { why } from "@/lib/content";

const list = why.filter((x) => x.slug);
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
    <InfoPage badge="Why DemandLens" title={it.title} intro={it.intro} bullets={it.points} cta={{ label: "Start free", href: "https://demandlens.pages.dev/app" }}
      cardsTitle="More reasons" cards={why.filter((x) => x.title !== it.title)} />
  );
}
