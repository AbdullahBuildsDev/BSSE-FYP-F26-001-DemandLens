# DemandLens — Live Demo & Proof of Working

> **🔴 Live product:** **https://demandlens.pages.dev**
> Deployed on Cloudflare Pages · open it on any device, no setup needed.

This page documents **Module 1 — Demand Radar (MVP)** actually working end-to-end:
a seller enters a product, DemandLens returns a **demand verdict with a score**, and
**every verdict is backed by clickable evidence** that opens the real market sources.

---

## 1. The product working — a real demand verdict

We analyzed **"Pixi Blush"** (a real product from the team's own e-commerce experience).
DemandLens returned a full report in seconds:

- **Verdict:** GO · **Demand score:** 68 / 100
- **Lifecycle:** Growing · **Trend:** Rising · **Growth:** +37%
- Signal breakdown (Search demand / Momentum / Stability) + a 12-week interest chart

![DemandLens — Pixi Blush report](01-demandlens-pixi-blush.jpg)

---

## 2. The evidence layer — the verdict is backed by real data

DemandLens never asks the user to "trust us." Every verdict links to the **actual
sources**, so the seller can verify it. Clicking the evidence cards for *Pixi Blush*
opens real, live market data:

### a) Meta Ad Library — who is advertising it
Multiple **active** Pixi Blush ads are running in the market right now — real demand
and competition.

![Evidence — Meta Ad Library](02-evidence-meta-ad-library.jpg)

### b) Google Trends — search demand & direction
Strong, sustained search interest — with **Pakistan ranked #2** by region.

![Evidence — Google Trends](03-evidence-google-trends.jpg)

### c) Reddit — what buyers are actually saying
Active, recent discussions and reviews from real buyers.

![Evidence — Reddit](04-evidence-reddit.jpg)

### d) Amazon — products selling & price points
The product is live and selling across sellers, with real prices and ratings.

![Evidence — Amazon](05-evidence-amazon.jpg)

---

## 3. How it is built

| Layer | Technology |
|-------|-----------|
| Engine / scoring | **Python (FastAPI)** — `/backend` — normalization, weighted scoring, trend slope (linear regression), growth rate, lifecycle classification |
| Live deployment | **Cloudflare Pages** — static dashboard + a Pages Function serving the demand API |
| Dashboard | HTML/CSS/JS + Chart.js — `/frontend` |

Every push to `main` auto-redeploys the live site.

---

## 4. What this proves for the FYP

- The **core idea works**: "see demand before you spend" — a real GO / WATCH / AVOID verdict.
- The **evidence layer is real**, not decorative — it opens genuine market sources.
- The product is **deployed and shareable** (not just a local demo).
- This is **Module 1 of 3**; Module 2 (Lifecycle Classifier, supervised ML) and
  Module 3 (Niche Recommender) are next on the plan.

*Note: the public demo currently runs on **sample data** (shown as "low confidence") so
it works offline for anyone; the Python engine supports **live Google Trends** via
`pytrends`.*
