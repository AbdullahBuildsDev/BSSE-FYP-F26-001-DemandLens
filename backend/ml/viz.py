"""
Generate the Module 2 visuals: confusion-matrix heatmap + example lifecycle curves.
Run (from backend/):  python -m ml.viz
"""
import json
from pathlib import Path

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np

from ml.dataset import STAGES, _GEN

HERE = Path(__file__).parent
TEAL = "#0D9488"

plt.rcParams.update({"font.family": "DejaVu Sans", "font.size": 11})


def confusion_plot():
    cm = np.array(json.loads((HERE / "metrics.json").read_text())["confusion_matrix"])
    acc = json.loads((HERE / "metrics.json").read_text())["holdout_accuracy"]
    cmn = cm / cm.sum(axis=1, keepdims=True)
    fig, ax = plt.subplots(figsize=(6.2, 5.4))
    im = ax.imshow(cmn, cmap="BuGn", vmin=0, vmax=1)
    ax.set_xticks(range(len(STAGES))); ax.set_yticks(range(len(STAGES)))
    ax.set_xticklabels(STAGES, rotation=35, ha="right"); ax.set_yticklabels(STAGES)
    ax.set_xlabel("Predicted"); ax.set_ylabel("Actual")
    ax.set_title(f"Lifecycle Classifier — Confusion Matrix\nHold-out accuracy: {acc:.1%}", pad=14)
    for i in range(len(STAGES)):
        for j in range(len(STAGES)):
            ax.text(j, i, f"{cm[i][j]}", ha="center", va="center",
                    color="white" if cmn[i][j] > 0.5 else "#17233A", fontweight="bold")
    fig.colorbar(im, fraction=0.046, pad=0.04, label="proportion")
    fig.tight_layout()
    fig.savefig(HERE / "confusion_matrix.png", dpi=130)
    plt.close(fig)


def examples_plot():
    rng = np.random.default_rng(7)
    fig, axes = plt.subplots(1, 5, figsize=(15, 3), sharey=True)
    for ax, stage in zip(axes, STAGES):
        for _ in range(4):
            ax.plot(_GEN[stage](rng), color=TEAL, alpha=0.5, lw=1.6)
        ax.set_title(stage, fontweight="bold", color="#17233A")
        ax.set_ylim(0, 100); ax.set_xticks([]); ax.grid(alpha=0.15)
    axes[0].set_ylabel("interest (0-100)")
    fig.suptitle("Lifecycle stages — labelled training curves", fontweight="bold")
    fig.tight_layout()
    fig.savefig(HERE / "lifecycle_examples.png", dpi=130)
    plt.close(fig)


if __name__ == "__main__":
    confusion_plot()
    examples_plot()
    print("saved: confusion_matrix.png + lifecycle_examples.png")
