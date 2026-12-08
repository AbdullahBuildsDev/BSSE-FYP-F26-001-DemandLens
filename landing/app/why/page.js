import InfoPage from "@/components/InfoPage";
import HeroDashboard from "@/components/HeroDashboard";
import DashboardShowcase from "@/components/DashboardShowcase";
import DemandScience from "@/components/DemandScience";
import { why } from "@/lib/content";

export const metadata = {
  title: "Why DemandLens — Product Demand Validation for US Ecommerce Sellers",
  description:
    "Why US ecommerce sellers choose DemandLens over product-list tools: validate your own product, get evidence-backed GO / WATCH / AVOID verdicts, know the ML lifecycle stage, and run the full seller journey in one platform.",
  alternates: { canonical: "/why" },
};

export default function Page() {
  return (
    <InfoPage
      badge="Why DemandLens"
      title="Not another product-list tool"
      intro="Other product research tools hand US sellers endless lists of “winning products.” DemandLens validates the product you actually want to sell — with a clear verdict, an ML lifecycle stage and real, linked evidence you can check yourself."
      preview={<HeroDashboard />}
      previewLabel="app.demandlens.com/overview"
      previewCaption="Your demand dashboard — index trend, GO / WATCH / AVOID mix, top rising niches and the live public-interest sources behind every score."
      sections={[
        {
          heading: "Built for US ecommerce sellers",
          text: "DemandLens is tuned for sellers in the United States running on Shopify, Amazon, Walmart and eBay. You get product demand research, winning-product validation, store audits and trending niche discovery in one place — so you look first and spend second.",
        },
        {
          heading: "Evidence over guesses",
          text: "Every demand score links to its real source — live public-interest data, year-over-year trends, marketplace listings and seasonal history. No black-box answers: you can verify each number yourself before you buy inventory or run ads.",
        },
      ]}
      cards={why}
      cardsTitle="What makes DemandLens different"
      extra={<><DemandScience /><DashboardShowcase /></>}
      cta={{ label: "Start free", href: "/app" }}
    />
  );
}
