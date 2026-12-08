import InfoPage from "@/components/InfoPage";
import HeroDashboard from "@/components/HeroDashboard";
import { why } from "@/lib/content";

export const metadata = { title: "Not another product-list tool — DemandLens" };
export default function Page() {
  return (
    <InfoPage
      badge="Why DemandLens"
      title="Not another product-list tool"
      intro="Others help you browse endless lists of winners. DemandLens validates the product you actually want to sell — with a clear verdict and real, linked evidence."
      preview={<HeroDashboard />}
      previewLabel="app.demandlens.com/overview"
      previewCaption="Your demand dashboard — index trend, verdict mix, rising niches and the evidence behind every number."
      cards={why}
      cardsTitle="What makes DemandLens different"
      cta={{ label: "Start free", href: "/app" }}
    />
  );
}
