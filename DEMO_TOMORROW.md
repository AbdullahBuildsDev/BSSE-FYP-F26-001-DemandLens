# DemandLens — Kal ke Demo ka Guide

**Demo URL (app):** https://demandlens.pages.dev/app
Sab live aur working hai: Demand Research + Store Audit.

---

## ⚠️ SABSE ZAROORI — demo se 2 min pehle backend "jagao"
Backend Render ke free tier par hai — 15 min use na ho to **so jaata hai**, aur
phir pehli request ~50 second leti hai (demo me bura lagega).

**Demo shuru karne se 2-3 minute pehle:**
1. `https://demandlens.pages.dev/app` kholo
2. Top-right **"API"** badge **green ("API online")** hone ka wait karo
3. Ek product search karlo (jaise `yoga mat`) — result aate hi backend warm hai, ab 15 min tak fast rahega

> Durable fix (optional, free): uptimerobot.com par account bana ke
> `https://demandlens-api-ol52.onrender.com/health` ko har 5 min ping set kardo —
> phir backend kabhi nahi soyega. (GitHub ka keep-warm reliable nahi, ~1/din chalta hai.)

---

## 🎬 Demo Script (3-4 min, sab 100% working)

### 1. Demand Research (flagship)
- Sidebar → **Demand Research**
- Search: `yoga mat` ya `ergonomic office chair` → **Analyze demand**
- Dikhane ko: **GO/WATCH/AVOID verdict**, demand score /100, lifecycle stage,
  12-month trend, **evidence** (real Wikipedia signal), aur **AI Analyst** card
  (recommendation, best angle, best time)
- **Talking point:** "Ye fake data nahi — real public-interest signal + ML lifecycle
  classifier. Paisa kharch karne se pehle verdict."

### 2. Store Audit (service 2)
- Sidebar → **Store Audit**
- **Upload file** card → **Try a sample store** (instant, koi setup nahi)
- Dikhane ko: **Store health /100**, **Keep/Fix/Drop** donut, top issues, aur
  **product-by-product table** — har product par **"Why"** click karke reasons dikhao
- **Talking point:** "Har product ka Keep/Fix/Drop with real reasons — dead stock,
  pricing, SEO, inventory. Data store nahi hota."

### 3. (Optional) Connect sources
- Store Audit ke **Connect your data** me 5 options dikhao: Shopify (live), Google
  Sheets, Upload, Amazon/Walmart (soon)
- Agar Ali/client ka Shopify **Admin API token** hai → Shopify card me daal ke
  **live products** dikha sakte ho (warna sample hi kaafi hai)

### 4. (Agar landing deploy ho gaya) Landing site
- Landing URL kholo → scroll (services, how-it-works, pricing...) → **Start free** →
  seedha app par aa jata hai

---

## Landing site deploy (agar kal se pehle karna ho — ~5 min)
Cloudflare → Workers & Pages → Create → Pages → Connect to Git → repo chuno →
Branch `ali/landing` · Root dir `landing` · Build `npm run build` · Output `out`
→ Save and Deploy. (Details: `LANDING_DEPLOY.md`)

> Landing demo ke liye **zaroori nahi** — app khud ek complete working demo hai.
> Landing bonus polish hai.

---

## Agar koi cheez atke (backup)
- App na khule / purana dikhe → **Cmd+Shift+R** (hard refresh)
- Search slow (~50s) → backend soya tha, bas ek baar chal jaye phir fast
- Sidebar ek pal ko khaali → load animation hai, 1 sec me aa jata hai (normal)
