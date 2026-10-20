# Module 2 — Lifecycle Classifier (Supervised ML)

Classifies a product/niche's demand curve into one of five lifecycle stages so a
seller knows **"am I too late?"**:

**Emerging → Growing → Peaking → Declining → Saturated**

This replaces the earlier rule-based stage with a **trained supervised-ML model**,
evaluated by **backtesting** (hold-out + cross-validation), as required for the FYP.

## Approach

```
labelled lifecycle curves  →  feature extraction  →  RandomForest  →  backtest
   (backend/ml/dataset.py)     (backend/ml/features.py)   (train.py)   (metrics)
```

1. **Data** — realistic, labelled 12-point interest curves are generated for each
   stage, with noise and deliberate overlap at the boundaries so the model learns a
   real (not perfect) decision boundary. *(Real longitudinal demand data is scarce;
   the same feature pipeline runs on real Wikipedia/Trends series in the product.)*
2. **Features** — each curve → 11 features describing its shape: recent level, early
   level, slope, recent slope, growth rate, volatility, range, peak position,
   curvature, level ratio.
3. **Model** — `RandomForestClassifier` (200 trees).
4. **Backtesting** — 70/30 stratified hold-out **and** 5-fold cross-validation.

## Results

| Metric | Score |
|--------|-------|
| **Hold-out accuracy** | **92.2%** |
| **5-fold CV accuracy** | **93.0%** (±0.5%) |
| Samples / features / classes | 2000 / 11 / 5 |

Most errors are between **adjacent** stages (Emerging↔Growing, Declining↔Saturated) —
exactly where the real-world boundary is genuinely fuzzy.

### Confusion matrix
![Confusion matrix](../../backend/ml/confusion_matrix.png)

### Labelled training curves
![Lifecycle stages](../../backend/ml/lifecycle_examples.png)

### Top features (importance)
`slope` (0.20) · `level_ratio` (0.18) · `growth_rate` (0.17) · `volatility` (0.12) · `early_level` (0.11)

## Files & how to run

```
backend/ml/
├── dataset.py              labelled lifecycle-curve generator
├── features.py             curve → feature vector
├── train.py                train + backtest → saves model & metrics
├── viz.py                  confusion matrix + example-curve images
├── predict.py              load model → predict stage for a real series
├── lifecycle_model.joblib  trained RandomForest
├── metrics.json            accuracy, confusion matrix, feature importances
├── confusion_matrix.png
└── lifecycle_examples.png
```

```bash
cd backend && source .venv/bin/activate
pip install -r requirements.txt            # scikit-learn, numpy, joblib
python -m ml.train                         # retrain + backtest
python -m ml.viz                           # regenerate the visuals
```

The backend (`app/demand.py`) uses this model for the lifecycle stage when present,
falling back to the rule-based stage otherwise.

**Live on the web too:** a compact **DecisionTree** (92.5% hold-out / 91.7% CV) is
trained and **exported to JavaScript** (`backend/ml/export_js.py` → `frontend/functions/api/_lifecycle_tree.js`),
so the always-on **Cloudflare demo also classifies the lifecycle with ML** (the JS port
is verified to match the Python predictions exactly). The Python engine keeps the full
RandomForest as the primary model.

## Next
- **Module 3 — Niche Recommender** (embeddings / similarity).
