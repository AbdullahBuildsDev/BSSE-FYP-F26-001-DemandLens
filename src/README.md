# src/ — Source Code

> This folder will hold the DemandLens application code. It is scaffolded to mirror the locked architecture: **one engine + 5 services + 3 AI modules**.

## Planned layout

```
src/
├── engine/            # store connectors (Shopify OAuth · eBay · CSV/XLSX/Matrixify · URL scan) + data pipeline
├── services/
│   ├── store_audit/           # Service A
│   ├── demand_research/       # Service B → the 3 modules
│   ├── product_improvement/   # Service C
│   ├── trending/              # Service D
│   └── sourcing_intelligence/ # Service E (AliExpress + Walmart core)
├── modules/
│   ├── m1_demand_radar/       # Generative LLM verdict + signal aggregation + demand score
│   ├── m2_lifecycle_classifier/  # Supervised ML + backtesting
│   └── m3_niche_recommender/  # Embeddings / similarity
├── common/            # evidence layer, confidence scoring, regulated-category guardrail
└── web/               # dashboards & charts (radar, lifecycle curve, similarity map)
```

## Build order
See **Build Order** in the root [`README.md`](../README.md). Start the **data pipeline on Day 1** — M2 (Lifecycle Classifier) needs longitudinal data, so collection is time-sensitive.
