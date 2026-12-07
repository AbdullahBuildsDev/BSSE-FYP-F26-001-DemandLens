import InfoPage from "@/components/InfoPage";
import { services } from "@/lib/content";

export const metadata = { title: "Everything a seller needs — DemandLens" };
export default function Page() {
  return <InfoPage badge="Services" title="Everything a seller needs" intro="Connect your store or enter a product. DemandLens answers every question in the seller's journey." cards={services} cta={{ label: "Start free", href: "https://demandlens.pages.dev/app" }} />;
}
