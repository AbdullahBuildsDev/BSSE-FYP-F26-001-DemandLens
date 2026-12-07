import InfoPage from "@/components/InfoPage";
import { how } from "@/lib/content";

export const metadata = { title: "From guess to decision in seconds — DemandLens" };
export default function Page() {
  return <InfoPage badge="How it works" title="From guess to decision in seconds" intro="No spreadsheets, no guesswork. Real signals lead to a clear verdict." cards={how} cta={{ label: "Start free", href: "https://demandlens.pages.dev/app" }} />;
}
