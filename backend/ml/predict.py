"""
Load the trained Lifecycle Classifier and predict a stage for a real series.
Returns None if no trained model is present (caller falls back to rules).
"""
from pathlib import Path

from ml.features import extract

_MODEL = None
_PATH = Path(__file__).parent / "lifecycle_model.joblib"


def _load():
    global _MODEL
    if _MODEL is None:
        try:
            import joblib
            _MODEL = joblib.load(_PATH) if _PATH.exists() else False
        except Exception:
            _MODEL = False
    return _MODEL


def predict_stage(series):
    """Return {'stage', 'confidence'} from the ML model, or None if unavailable."""
    m = _load()
    if not m:
        return None
    try:
        clf = m["model"]
        feat = extract(series).reshape(1, -1)
        stage = str(clf.predict(feat)[0])
        proba = float(max(clf.predict_proba(feat)[0]))
        return {"stage": stage, "confidence": round(proba, 3)}
    except Exception:
        return None
