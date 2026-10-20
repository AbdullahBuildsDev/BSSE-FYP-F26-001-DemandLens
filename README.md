<div align="center">
  <img src="brand/demandlens-logo.svg" alt="DemandLens" width="320" />

  # DemandLens
  ### An AI-Powered Store & Demand Intelligence Platform for E-Commerce Sellers

  **_See demand before you spend._** · _Dekho, phir kharcho._

  ![FYP ID](https://img.shields.io/badge/FYP%20ID-BSSE--FYP--F26--001-0D9488)
  ![Status](https://img.shields.io/badge/status-in%20development-0D9488)
  ![Type](https://img.shields.io/badge/project-Final%20Year%20Project-1E293B)
  ![Stream](https://img.shields.io/badge/stream-Design%20Challenge-0D9488)
  ![University](https://img.shields.io/badge/Superior%20University-Lahore-1E293B)

  ### 🔴 Live demo → **[demandlens.pages.dev](https://demandlens.pages.dev)**
  Working proof: **[docs/showcase »](docs/showcase/)** · ML module (92% acc): **[docs/ml »](docs/ml/)**
</div>

---

## 📌 Overview

**DemandLens** helps e-commerce sellers, retailers and distributors know **what to sell and advertise _before_ they spend** — by reading real market-demand and trend signals, auditing their store, and sourcing products with price comparison. Decisions are made on **data + evidence**, not guesswork.

> **The core insight (lived, not theoretical):** Loss starts at the root. If the product is wrong — not what the market actually wants — no amount of ad spend fixes it. Sellers usually know their *niche* but not *which product* inside it has demand, so they burn inventory and ad budget on the wrong thing.

---

## ❗ The Problem

E-commerce sellers, retailers and wholesale distributors:
- Know their niche, but **not which product within it is actually in demand**.
- Spend on inventory and ads based on **guesswork**, and often lose money on the wrong product.
- Have **no easy way to source** the right product at the best price.

---

## ✅ The Solution — One Engine, 5 Services

Connect **any store** (Shopify OAuth · eBay · CSV/XLSX/Matrixify upload · or a public store URL scan) → one engine reads real data + market signals → AI returns clear, evidence-backed verdicts.

| # | Service | What it does |
|---|---------|--------------|
| **A** | **Store Audit** | Reads the store's current state — bestsellers, dead stock, ad-budget waste, pricing/listing/SEO issues. Exportable (PDF / Word / Excel / Markdown). |
| **B** | **Demand Research** | The 3 AI modules (below) — the heart of the platform. |
| **C** | **Product Improvement** | Compares an existing product against universal quality/market standards and suggests fixes. |
| **D** | **Trending** | Browse what's rising right now across marketplaces and social. |
| **E** | **Sourcing Intelligence** | Niche → top-demand products → price-compare across **AliExpress / Walmart** (core) + Alibaba / Amazon / Target → best source + margin → exportable product list. *(Validated by real sellers.)* |

**Cross-cutting layers:** clickable **evidence** on every verdict · a **confidence indicator** when data is thin · a **regulated-category guardrail** (e.g. medicine flagged out of scope).

---

## 🧠 The 3 AI Modules (Demand Research)

Each module uses a **different AI technique** — a varied, defensible portfolio aligned with the data-science path.

| Module | Seller's question | AI type | Signature visual |
|--------|-------------------|---------|------------------|
| **M1 · Demand Radar** | "Should I sell it or not?" | **Generative LLM** verdict + reasoning over aggregated signals (Meta Ad Library · Google Trends · TikTok · Amazon/TrendsMCP) + demand score | Radar chart + gauges |
| **M2 · Lifecycle Classifier** ⭐ | "Am I too late?" | **Supervised ML** — classifies a niche `emerging → growing → peaking → declining → saturated`, proven via **backtesting** | Lifecycle bell-curve |
| **M3 · Niche Recommender** | "What should I sell next?" | **Embeddings / similarity** + LLM rationale — personalized adjacent-niche recommendations | Similarity map (t-SNE / PCA) |

**Data-science techniques used:** normalization (min-max / z-score) → weighted scoring → trend slope (linear regression) + growth rate → moving average → correlation → percentile ranking → z-score anomaly detection → forecasting + ML classification.

---

## 🗂️ Repository Structure

```
DemandLens-FYP/
├── README.md                 ← you are here
├── docs/
│   ├── proposal/             ← supervisor proposal (15 sections)
│   ├── pitch/                ← approved pitch deck / slides
│   └── templates/            ← FYP dept templates + documentation sample
├── backend/                  ← FastAPI data/ML engine (Module 1 — Demand Radar MVP)
├── frontend/                 ← dashboard (HTML/CSS/JS)
├── brand/                    ← logo & app icon
├── pilots/                   ← signed 2-month free pilot agreements
│   ├── WeeOutSource-TheACOutlet/
│   └── MomilFoods/
└── meetings/                 ← weekly Minutes of Meeting (MoM)
```

## ▶️ Run locally

```bash
# 1) Backend (API)
cd backend
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload          # → http://localhost:8000  (docs: /docs)

# 2) Frontend (second terminal)
cd frontend
python3 -m http.server 8099            # → http://localhost:8099
```

Search a product (e.g. *ergonomic office chair*) to get a demand verdict.
See [`backend/README.md`](backend/README.md) and [`frontend/README.md`](frontend/README.md).

- **Proposal:** [`docs/proposal/DemandLens-Proposal.pdf`](docs/proposal/DemandLens-Proposal.pdf)
- **Pitch deck (approved):** [`docs/pitch/DemandLens-Pitch-Deck.pdf`](docs/pitch/DemandLens-Pitch-Deck.pdf)

---

## 🤝 Pilot Partners (real-world deployment)

Supervisor requirement: real users must use the product **free for ≥ 2 months** before the FYP ends. Two signed pilot partners:

| Company | Domain | Market | Agreement |
|---------|--------|--------|-----------|
| **WeeOutSource** (manages _TheACOutlet.com_) | US HVAC — Shopify · eBay · Walmart | USA | [`pilots/WeeOutSource-TheACOutlet/`](pilots/WeeOutSource-TheACOutlet/) |
| **Momil Foods Pvt. Ltd** | Food & FMCG export, private-label | USA · UK · Vietnam · Oman · Pakistan | [`pilots/MomilFoods/`](pilots/MomilFoods/) |

---

## 👥 Team & Supervision

**FYP ID:** `BSSE-FYP-F26-001` · **Supervisor:** Mr. Hafiz Ali Ahmed

| Role | Name | Reg. No |
|------|------|---------|
| **Group Leader** | Malik Abdullah Awan | SU92-BSSEM-F23-010 |
| Member | Muhammad Noman | SU92-BSSEM-F23-016 |
| Member | Muhammad Hussnain | SU92-BSSEM-F23-067 |

**Program:** BS Software Engineering (7th Semester, Fall 2026) · **Stream:** Design Challenge
**Department of Software Engineering, The Superior University, Lahore**

---

## 🗺️ Build Order (planned)

> Locked scope — depth over feature-count. The plan is phased so it stays **solid _and_ finishable**.

1. **Data pipeline (Day 1)** — start collecting longitudinal data early (M2 needs it).
2. **Engine + Store Audit** — connect modes + audit output.
3. **M1 · Demand Radar** — usable MVP early (doubles as the pilot users' first value).
4. **M2 · Lifecycle Classifier** — with backtesting proof.
5. **M3 · Niche Recommender**.
6. **Sourcing Intelligence** — 2 sources first (AliExpress + Walmart), expand later.

---

<div align="center">
  <sub>DemandLens · Final Year Project · The Superior University, Lahore · 2026–2027</sub>
</div>
