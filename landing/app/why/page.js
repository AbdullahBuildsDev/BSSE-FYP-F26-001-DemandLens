import InfoPage from "@/components/InfoPage";
import { why } from "@/lib/content";

export const metadata = { title: "Not another product-list tool — DemandLens" };
export default function Page() {
  return <InfoPage badge="Why DemandLens" title="Not another product-list tool" intro="Others help you browse winners. DemandLens validates your choice, with proof." cards={why} cta={{ label: "Start free", href: "https://demandlens.pages.dev/app" }} />;
}
