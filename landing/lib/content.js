const mk = (base, arr) => arr.map((x) => ({ ...x, href: x.href ?? `${base}/${x.slug}` }));

export const services = mk("/services", [
  { slug: "demand-research", icon: "📈", title: "Demand Research", status: "Live", desc: "Check any product's demand with a clear verdict.",
    intro: "Enter any product or niche and get a GO / WATCH / AVOID verdict with a demand score, a trend and the evidence behind it, before you spend a rupee.",
    points: ["A clear GO, WATCH or AVOID verdict", "A demand score out of 100", "A 12-month demand trend chart", "Evidence from search demand, trends, competitor ads and buyer conversations"] },
  { slug: "store-audit", icon: "🧾", title: "Store Audit", status: "Live", desc: "Find dead stock, pricing and SEO issues.",
    intro: "Connect your Shopify or eBay store and see your bestsellers, dead stock, pricing problems and SEO issues in one place.",
    points: ["Bestsellers and slow movers", "Dead stock detection", "Pricing checks against the market", "SEO issues on your product pages"] },
  { slug: "trending", icon: "🔥", title: "Trending", status: "Live", desc: "Rising niches ranked by real YoY interest growth.",
    intro: "See which niches are rising right now, ranked by their real year-over-year growth in public interest — so you can move before a niche gets crowded.",
    points: ["Rising niches ranked by year-over-year interest growth", "Built on real public-interest data, not guesses", "An early signal before a niche saturates", "One click to run full Demand Research on any niche"] },
  { slug: "sourcing", icon: "🚚", title: "Sourcing Intelligence", status: "Coming soon", desc: "Find the best products and margins.",
    intro: "Start with a niche, see the top products, compare prices across AliExpress, Walmart and more, and find the best margin.",
    points: ["Niche to top products", "Price comparison across suppliers and marketplaces", "Margin estimates", "Shortlist the best option"] },
  { slug: "product-improvement", icon: "🛠️", title: "Product Improvement", status: "Coming soon", desc: "Get clear recommendations to improve a product.",
    intro: "Compare your product against market standards and get clear recommendations on how to improve it.",
    points: ["Comparison with market standards", "Clear improvement recommendations", "Based on real buyer conversations", "Track changes over time"] },
  { slug: "ai-modules", icon: "🤖", title: "3 AI modules inside", status: "Built in", desc: "Demand Radar, Lifecycle Classifier, Niche Recommender.",
    intro: "Three AI modules power DemandLens behind the scenes, so every verdict is fast and backed by evidence.",
    points: ["Demand Radar (LLM) reads the signals", "Lifecycle Classifier (ML, 92% accuracy) tells you if you are too late", "Niche Recommender (embeddings) suggests what to explore next", "All three work together in one report"] },
]);

export const how = mk("/how-it-works", [
  { slug: "enter-or-connect", icon: "⌨️", title: "Enter or connect", desc: "Type a product or connect your store.",
    intro: "Type a product or niche, or connect your Shopify or eBay store in one click.",
    points: ["Type any product or niche", "Or connect Shopify / eBay", "No spreadsheets needed", "No credit card required"] },
  { slug: "read-signals", icon: "📡", title: "We read the signals", desc: "Demand, trends, ads and conversations.",
    intro: "DemandLens reads search demand, trends, competitor ads and buyer conversations, then aggregates and scores them.",
    points: ["Search demand", "Trends over time", "Competitor ads", "Buyer conversations"] },
  { slug: "get-verdict", icon: "✅", title: "Get a verdict + evidence", desc: "A clear GO / WATCH / AVOID with proof.",
    intro: "You get a clear GO, WATCH or AVOID verdict with the proof behind it, before you spend.",
    points: ["GO: strong, rising demand", "WATCH: mixed signals, monitor the trend", "AVOID: weak or saturated demand", "Every verdict links to its evidence"] },
  { icon: "▶️", title: "Watch the demo", desc: "See the whole flow in under a minute.", href: "/demo" },
]);

export const why = mk("/why", [
  { slug: "validation-first", icon: "🎯", title: "Validation-first", desc: "Check your own product, not endless lists.",
    intro: "Other tools show you endless lists of winners. DemandLens checks the product you actually want to sell.",
    points: ["Start from your own idea", "Get a verdict, not a list", "Save money on the wrong stock", "Decide in seconds"] },
  { slug: "evidence-backed", icon: "🔗", title: "Evidence-backed", desc: "Every verdict links to a real source.",
    intro: "Every verdict links to the real source, so you can verify it yourself.",
    points: ["Sources shown for every score", "Four evidence types", "No black-box answers", "Easy to double-check"] },
  { slug: "ml-lifecycle", icon: "📉", title: "ML lifecycle", desc: "Know if you are too late.",
    intro: "A machine learning classifier (92% accuracy) tells you where a product is in its life, from emerging to saturated.",
    points: ["Emerging, growth, maturity, saturated", "Avoid products that are already crowded", "Spot early opportunities", "Backed by trend data"] },
  { slug: "full-journey", icon: "🧭", title: "Full journey", desc: "Sell it? Too late? What next?",
    intro: "DemandLens answers every question in the seller's journey in one platform: what to sell, if you are too late, and what to do next.",
    points: ["Research demand", "Audit your store", "Find trends and suppliers", "Improve your products"] },
]);

/* Everything now lives on one page — menu items scroll to homepage sections. */
const anchor = { services: "/#services", how: "/#how", why: "/#why" };
const toAnchor = (items, a) => items.map((it) => ({ ...it, href: it.slug ? a : it.href }));

export const menus = {
  services: { label: "Services", items: services,
    intro: { title: "One platform, 5 services", text: "Everything a US ecommerce seller needs before they spend — no jumping between tools.", cta: { label: "Explore all services", href: anchor.services } } },
  how: { label: "How it works", items: toAnchor(how, anchor.how),
    intro: { title: "From guess to decision", text: "Real signals in, a clear verdict out.", cta: { label: "See how it works", href: anchor.how } } },
  why: { label: "Why DemandLens", items: toAnchor(why, anchor.why),
    intro: { title: "Not another product-list tool", text: "DemandLens validates your choice, with proof.", cta: { label: "Why DemandLens", href: anchor.why } } },
};

export const footerCols = [
  ["Product", [["Demand Research", "/services/demand-research"], ["Store Audit", "/services/store-audit"], ["Trending", "/services/trending"], ["Sourcing", "/services/sourcing"]]],
  ["Company", [["About", "/about"], ["How it works", "/#how"], ["Pricing", "/pricing"], ["Contact", "/contact"]]],
  ["Resources", [["Blog", "/blog"], ["Docs", "/docs"], ["Case studies", "/demo"], ["Support", "/support"]]],
];

const start = { label: "Start free", href: "/app" };

export const pages = {
  about: { badge: "About", title: "We help sellers decide with evidence",
    intro: "DemandLens is an AI-powered store and demand intelligence platform. We help online sellers check demand before they spend money on the wrong product.",
    sections: [
      { heading: "Our mission", text: "Too many sellers buy stock first and learn about demand later. We want to reverse that order: look first, then spend." },
      { heading: "What we do", text: "You enter a product or connect your store. DemandLens reads search demand, trends, competitor ads and buyer conversations, then gives you a clear GO, WATCH or AVOID verdict with evidence." }],
    cards: [{ icon: "🎯", title: "Validation-first", text: "We check your product, not endless lists." }, { icon: "🔗", title: "Evidence-backed", text: "Every verdict links to a real source." }, { icon: "🧭", title: "Built for sellers", text: "From research to sourcing, in one platform." }], cta: start },
  pricing: { badge: "Pricing", title: "Start free. Upgrade when you are ready.", intro: "No credit card is required to get started.",
    cards: [{ icon: "🆓", title: "Free", text: "Demand Research with GO / WATCH / AVOID verdicts, scores and trends.", badge: "Available now", href: "/app" },
      { icon: "🚀", title: "Pro", text: "More analyses, store connections and saved reports.", badge: "Coming soon" },
      { icon: "👥", title: "Team", text: "Shared workspaces and priority support.", badge: "Coming soon" }], cta: start },
  contact: { badge: "Contact", title: "Talk to the DemandLens team", intro: "Have a question or some feedback? Send us a message and we will get back to you.", form: "contact" },
  blog: { badge: "Blog", title: "Learn how to check demand", intro: "Guides for sellers who want to decide with evidence. New posts are coming soon.",
    cards: [{ icon: "📝", title: "How to check a product's demand before you buy stock", text: "A simple step-by-step guide.", badge: "Coming soon" },
      { icon: "📝", title: "GO, WATCH or AVOID: how to read a verdict", text: "What each result means for your store.", badge: "Coming soon" },
      { icon: "📝", title: "Why product lifecycle matters", text: "How to avoid products that are already saturated.", badge: "Coming soon" }] },
  docs: { badge: "Docs", title: "Get started with DemandLens", intro: "Everything you need to run your first demand check.",
    cards: [{ icon: "1️⃣", title: "Open the app", text: "Click Start free to open the Demand Research page.", href: "/app" },
      { icon: "2️⃣", title: "Enter a product", text: "Type a product or niche, or pick one of the examples." },
      { icon: "3️⃣", title: "Read the verdict", text: "GO means strong demand, WATCH means mixed signals, AVOID means weak or saturated demand." }],
    sections: [{ heading: "Need to see it first?", text: "Watch the demo page for a short walkthrough of the whole flow." }], cta: { label: "Watch demo", href: "/demo" } },
  "case-studies": { badge: "Case studies", title: "Seller stories", intro: "Real seller stories are coming soon. Here is a sample store used in our demo.",
    cards: [{ icon: "❄️", title: "The AC Outlet", text: "Sample store selling on Shopify, eBay and Walmart, used to show how a demand check works.", badge: "Sample", href: "/demo" }], cta: { label: "Request a demo", href: "/demo" } },
  support: { badge: "Support", title: "How can we help?", intro: "Find quick answers below or contact our team.",
    cards: [{ icon: "💬", title: "Contact us", text: "Send a message to our team.", href: "/contact" }, { icon: "📚", title: "Read the docs", text: "Learn how to run your first check.", href: "/docs" }, { icon: "▶️", title: "Watch the demo", text: "See the product in action.", href: "/demo" }],
    sections: [
      { heading: "Do I need a credit card?", text: "No. You can start free without a credit card." },
      { heading: "Which services are live?", text: "Demand Research, Store Audit and Trending are live. Sourcing and Product Improvement are coming soon." },
      { heading: "Where does the evidence come from?", text: "From search demand, trends, competitor ads and buyer conversations. Every verdict links to its source." }] },
  privacy: { badge: "Legal", title: "Privacy Policy", intro: "This is a sample privacy policy for the DemandLens project.",
    sections: [{ heading: "What we collect", text: "We only collect the information you enter, such as the products you analyze and the details you send through our forms." },
      { heading: "How we use it", text: "We use it to run your analysis and to reply to your messages. We do not sell your data." }] },
  terms: { badge: "Legal", title: "Terms of Service", intro: "These are sample terms for the DemandLens project.",
    sections: [{ heading: "Using DemandLens", text: "DemandLens gives demand estimates to help you decide. They are not a guarantee of sales or profit." },
      { heading: "Your responsibility", text: "You are responsible for your own business decisions and for how you use the results." }] },
};

// One page per service. DemandLens's whole point: one place for the research a
// seller used to chase across Google Trends, keyword tools and five marketplaces.
// (Real SEO copy to be dropped in later — these are solid, on-brand defaults.)
export const servicePages = {
  "demand-research": {
    badge: "Service · Live",
    title: "Demand Research",
    intro: "Validate any product before you spend a dollar — without hopping between Google Trends, keyword tools and marketplace tabs. Enter a product or niche and get a GO / WATCH / AVOID verdict, a 0–100 demand score, a 12-month trend and linked evidence, all in one place.",
    bullets: ["GO / WATCH / AVOID verdict in seconds", "0–100 demand score + 12-month trend", "Evidence from US search demand & marketplaces", "Validate before buying inventory"],
    sections: [
      { heading: "Everything in one place", text: "DemandLens was built so sellers never have to stitch five tools together. Search demand, year-over-year trend, seasonality and buyer signals are pulled into a single read — no tab-switching, no spreadsheets." },
      { heading: "Real data, verifiable", text: "Every score links back to its public source, so you can check the evidence yourself before you commit inventory or ad budget." }],
    cta: start },
  "store-audit": {
    badge: "Service · Live",
    title: "Store Audit",
    intro: "Connect Shopify, eBay or Walmart — or drop an export — for a full store health check in seconds. Bestsellers, dead stock, pricing gaps and on-page SEO issues, all surfaced in one place instead of across separate dashboards.",
    bullets: ["Shopify, eBay & Walmart health check", "Dead-stock & slow-mover detection", "Pricing gaps vs the US market", "On-page product SEO issues flagged"],
    sections: [
      { heading: "One audit, every platform", text: "Upload a CSV, Excel or .zip export, or connect a live store. DemandLens reads the catalog the same way whether it came from Shopify, eBay or Walmart — one report, Keep / Fix / Drop for every product." },
      { heading: "Find the money leaks", text: "Unpublished items, thin listings, missing images, overpricing against the market and weak SEO are flagged and ranked, so you fix the highest-impact problems first." }],
    cta: start },
  "trending": {
    badge: "Service · Live",
    title: "Trending",
    intro: "Spot rising niches and winning products early, ranked by real year-over-year interest growth — so you enter a trend before it saturates. No trawling TikTok, Reddit and trend blogs; the signal is gathered for you in one feed.",
    bullets: ["Rising US niches by YoY interest growth", "Catch winning products before saturation", "Built on real public-interest data", "One-click full demand check"],
    sections: [
      { heading: "Catch it before it peaks", text: "Every niche is scored on its lifecycle stage and growth, so you can tell a product that is still climbing from one that already peaked — the difference between a win and dead stock." },
      { heading: "From trend to verdict", text: "See something interesting? One click runs it through full Demand Research, so you go from spotting a trend to a GO / WATCH / AVOID decision without leaving DemandLens." }],
    cta: start },
  "sourcing": {
    badge: "Service · Coming soon",
    title: "Sourcing Intelligence",
    intro: "Go from a validated niche to the best margin — without price-checking across AliExpress, Walmart and a dozen supplier sites by hand. Sourcing Intelligence will find the top products and compare prices so you can lock in profit, all in one place.",
    bullets: ["Top products for any niche", "Price-compare AliExpress, Walmart & more", "Margin estimates per product", "Best-supplier shortlist"],
    sections: [
      { heading: "Why it matters", text: "Validation tells you what to sell; sourcing tells you whether it is worth it. We bring the margin math into the same platform so the decision stays in one flow." },
      { heading: "Coming soon", text: "Sourcing Intelligence is in the works. Start free with Demand Research and Store Audit today — your account will have sourcing the moment it ships." }],
    cta: start },
  "product-improvement": {
    badge: "Service · Coming soon",
    title: "Product Improvement",
    intro: "Benchmark your product against market standards and real buyer feedback, then get clear, prioritized recommendations to improve it — instead of reading hundreds of reviews across marketplaces yourself.",
    bullets: ["Benchmark vs market standards", "Insights from real US buyer feedback", "Prioritized improvement recommendations", "Track changes over time"],
    sections: [
      { heading: "Why it matters", text: "Most products don't fail because demand is missing — they fail on execution. Product Improvement turns scattered buyer feedback into a short, ranked to-do list." },
      { heading: "Coming soon", text: "This service is on the roadmap. Use Demand Research and Store Audit now; Product Improvement will appear in your account when it launches." }],
    cta: start },
  "ai-modules": {
    badge: "Built in",
    title: "3 AI modules inside",
    intro: "Every DemandLens verdict is powered by three AI modules working together — so you get one evidence-backed answer instead of raw data to interpret across tools yourself.",
    cards: [
      { icon: "📡", title: "Demand Radar", text: "An LLM reads the public-interest signals and scores real demand." },
      { icon: "📉", title: "Lifecycle Classifier", text: "An ML model flags where a product sits on its curve — emerging to saturated." },
      { icon: "🧭", title: "Niche Recommender", text: "Embeddings surface related niches worth selling next." }],
    sections: [
      { heading: "One report, not three dashboards", text: "The three modules run behind a single screen. You never touch the models — you get a clear GO / WATCH / AVOID with the evidence attached." }],
    cta: start },
};
