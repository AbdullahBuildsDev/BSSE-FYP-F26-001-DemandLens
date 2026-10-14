# DemandLens — Frontend (Dashboard)

The user-facing demand-intelligence dashboard: sidebar navigation, a search panel,
and a result view with a verdict banner, KPI cards, a live trend chart, a lifecycle
stage track, and clickable evidence. Built with HTML/CSS/JS + Chart.js (no build step).

## Run

The backend must be running first (see `../backend`). Then serve this folder:

```bash
cd frontend
python3 -m http.server 8099
```

Open http://localhost:8099 .

> If the backend runs somewhere other than `http://localhost:8000`, set it before loading:
> add `<script>window.DEMANDLENS_API = "https://your-api-url";</script>` in `index.html`,
> or edit `API_BASE` at the top of `assets/js/app.js`.

## Structure
```
frontend/
├── index.html            app shell (sidebar, topbar, search, result)
└── assets/
    ├── css/styles.css     DemandLens design system (teal + slate)
    └── js/app.js          API calls, rendering, Chart.js trend graph
```

## Tech
- Chart.js (via CDN) for the search-interest trend chart
- Google Fonts: Inter + Sora
- Fully responsive (sidebar collapses on mobile)
