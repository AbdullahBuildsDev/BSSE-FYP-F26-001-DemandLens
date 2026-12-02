import { notFound } from "next/navigation";
import InfoPage from "@/components/InfoPage";
import { pages } from "@/lib/content";

export const dynamicParams = false;
export function generateStaticParams() { return Object.keys(pages).map((page) => ({ page })); }
export function generateMetadata({ params }) {
  const p = pages[params.page];
  return { title: p ? `${p.title} — DemandLens` : "DemandLens" };
}
export default function Page({ params }) {
  const p = pages[params.page];
  if (!p) notFound();
  return <InfoPage {...p} />;
}
