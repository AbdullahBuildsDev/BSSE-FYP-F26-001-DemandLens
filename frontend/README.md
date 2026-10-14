# DemandLens — Frontend

The user-facing dashboard. Enter a product/niche → see the demand score, verdict,
trend, and clickable evidence. Plain **HTML/CSS/JS** for now (no build step) — easy to
extend into React later.

## Run

The backend must be running first (see `../backend`). Then serve this folder:

```bash
cd frontend
python3 -m http.server 8099
```

Open http://localhost:8099 .

> If the backend runs somewhere other than `http://localhost:8000`, change `API_BASE`
> at the top of `app.js`.

## Files
```
frontend/
├── index.html   markup
├── styles.css   DemandLens theme (teal + slate)
└── app.js       calls the API + renders the result card
```
