import "./globals.css";

export const metadata = {
  title: "DemandLens — Demand Intelligence",
  description: "See demand before you spend. An AI-powered store & demand intelligence platform.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="font-sans">{children}</body>
    </html>
  );
}
