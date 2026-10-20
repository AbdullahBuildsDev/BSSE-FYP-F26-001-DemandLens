"""
Train & backtest the Lifecycle Classifier (Module 2).

Pipeline: synthetic labelled curves -> feature extraction -> RandomForest ->
hold-out evaluation (accuracy, confusion matrix, per-class report). Saves the
trained model + metrics for use by the backend.

Run (from backend/):  python -m ml.train
"""
import json
from pathlib import Path

import joblib
import numpy as np
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import accuracy_score, classification_report, confusion_matrix
from sklearn.model_selection import cross_val_score, train_test_split

from ml.dataset import STAGES, make_dataset
from ml.features import FEATURE_NAMES, extract_many

HERE = Path(__file__).parent


def main():
    # 1) data
    X_raw, y = make_dataset(n_per_class=400, seed=42)
    X = extract_many(X_raw)
    print(f"dataset: {X.shape[0]} samples, {X.shape[1]} features, {len(set(y))} classes")

    # 2) split (stratified hold-out = backtest set)
    X_tr, X_te, y_tr, y_te = train_test_split(
        X, y, test_size=0.3, random_state=42, stratify=y
    )

    # 3) model
    clf = RandomForestClassifier(n_estimators=200, max_depth=12, random_state=42, n_jobs=-1)
    clf.fit(X_tr, y_tr)

    # 4) backtest
    y_pred = clf.predict(X_te)
    acc = accuracy_score(y_te, y_pred)
    cv = cross_val_score(clf, X, y, cv=5)
    cm = confusion_matrix(y_te, y_pred, labels=STAGES)
    report = classification_report(y_te, y_pred, labels=STAGES, output_dict=True, zero_division=0)

    print(f"\nHold-out accuracy : {acc:.3f}")
    print(f"5-fold CV accuracy: {cv.mean():.3f} (+/- {cv.std():.3f})")
    print("\nConfusion matrix (rows = actual, cols = predicted):")
    print("            " + "".join(f"{s[:5]:>8}" for s in STAGES))
    for i, s in enumerate(STAGES):
        print(f"{s:>11} " + "".join(f"{cm[i][j]:>8}" for j in range(len(STAGES))))

    # feature importances
    imp = sorted(zip(FEATURE_NAMES, clf.feature_importances_), key=lambda t: -t[1])
    print("\nTop features:")
    for name, val in imp[:6]:
        print(f"  {name:14s} {val:.3f}")

    # 5) save model + metrics
    joblib.dump({"model": clf, "stages": STAGES, "features": FEATURE_NAMES},
                HERE / "lifecycle_model.joblib")
    metrics = {
        "holdout_accuracy": round(float(acc), 4),
        "cv_accuracy_mean": round(float(cv.mean()), 4),
        "cv_accuracy_std": round(float(cv.std()), 4),
        "n_samples": int(X.shape[0]),
        "n_features": int(X.shape[1]),
        "classes": STAGES,
        "confusion_matrix": cm.tolist(),
        "per_class_f1": {s: round(report[s]["f1-score"], 3) for s in STAGES},
        "feature_importances": {n: round(float(v), 4) for n, v in imp},
    }
    (HERE / "metrics.json").write_text(json.dumps(metrics, indent=2))
    print(f"\nsaved: lifecycle_model.joblib + metrics.json  ->  {HERE}")


if __name__ == "__main__":
    main()
