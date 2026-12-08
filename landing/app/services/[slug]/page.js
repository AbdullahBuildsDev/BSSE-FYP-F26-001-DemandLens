import { notFound } from "next/navigation";
import InfoPage from "@/components/InfoPage";
import { servicePages } from "@/lib/content";

export const dynamicParams = false;
export function generateStaticParams() {
  return Object.keys(servicePages).map((slug) => ({ slug }));
}
export function generateMetadata({ params }) {
  const p = servicePages[params.slug];
  if (!p) return { title: "DemandLens" };
  return {
    title: `${p.title} — DemandLens`,
    description: p.intro?.slice(0, 160),
    alternates: { canonical: `/services/${params.slug}` },
  };
}
export default function Page({ params }) {
  const p = servicePages[params.slug];
  if (!p) notFound();
  return <InfoPage {...p} />;
}
