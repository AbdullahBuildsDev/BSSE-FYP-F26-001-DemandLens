# Deploying DemandLens to Cloudflare Pages

The whole live demo (dashboard **+** the demand API) runs on **Cloudflare Pages**:
the static dashboard is served from `frontend/`, and the API runs as a Pages
Function at `frontend/functions/` (`/api/demand`, `/health`). No separate backend
host is needed for the demo. (The full Python engine in `backend/` is for local
development and the FYP.)

## One-time setup (Cloudflare dashboard → auto-deploys on every push)

1. Go to **dash.cloudflare.com** → **Workers & Pages** → **Create** → **Pages** →
   **Connect to Git**.
2. Sign in / authorize **GitHub**, and grant Cloudflare access to the repo
   **AbdullahBuildsDev/BSSE-FYP-F26-001-DemandLens** (it is private — allow it).
3. Pick the repo, then set:
   - **Project name:** `demandlens` (→ URL `https://demandlens.pages.dev`)
   - **Production branch:** `main`
   - **Framework preset:** None
   - **Build command:** *(leave empty)*
   - **Root directory:** `frontend`
   - **Build output directory:** `/`  *(leave default)*
4. **Save and Deploy.** After ~1 minute the site is live at
   `https://demandlens.pages.dev` and the API answers at
   `https://demandlens.pages.dev/api/demand?q=...`.

Every `git push` to `main` now redeploys automatically.

## Local development

```bash
# backend
cd backend && python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt && uvicorn app.main:app --reload   # :8000
# frontend
cd frontend && python3 -m http.server 8099                          # :8099
```

Locally the dashboard calls the Python backend on `:8000`; when deployed it calls
the same-origin Cloudflare Function automatically (no config change needed).
