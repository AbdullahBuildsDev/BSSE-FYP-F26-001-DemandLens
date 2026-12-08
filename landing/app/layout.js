import "./globals.css";

export const metadata = {
  metadataBase: new URL("https://demandlens.pages.dev"),
  title: {
    default: "DemandLens — AI Product Demand Research for US Ecommerce Sellers",
    template: "%s — DemandLens",
  },
  description:
    "AI product demand research & validation for US ecommerce sellers on Shopify, Amazon, Walmart and eBay. Get GO / WATCH / AVOID verdicts, demand scores and real evidence before you spend.",
  applicationName: "DemandLens",
  alternates: { canonical: "/" },
  openGraph: { siteName: "DemandLens", type: "website", locale: "en_US", url: "/" },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="font-sans">{children}</body>
    </html>
  );
}
