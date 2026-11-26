# DemandLens — Connect Sources Setup

Store Audit ab 5 data sources support karta hai:
**Shopify (live) · Google Sheets (live) · Upload file · Amazon (soon) · Walmart (soon)**

Shopify + Upload bina kisi setup ke chalte hain. Google Sheets ko ek baar
ki (free) setup chahiye. Ye guide dono ke steps deta hai.

---

## 1) Google Sheets connect — one-time setup (free, ~15 min)

Ye keys **public** hain (frontend me ship hoti hain) — koi secret nahi.

### A. Google Cloud project + APIs
1. https://console.cloud.google.com → **Create Project** → naam: `DemandLens`.
2. **APIs & Services → Library** → enable karo:
   - **Google Picker API**
   - **Google Drive API**

### B. OAuth consent screen
3. **APIs & Services → OAuth consent screen** → **External** → Create.
4. App name: `DemandLens`, support email + developer email daalo → Save.
5. **Scopes** step: add karo `.../auth/drive.file` (non-sensitive — verification nahi chahiye).
6. **Test users**: apna Gmail + client (Ali) ka Gmail add karo. (Testing mode me bas yahi log in kar sakte hain — FYP demo ke liye kaafi.)

### C. Credentials (Client ID + API key)
7. **Credentials → Create Credentials → OAuth client ID → Web application**.
   - **Authorized JavaScript origins** me add karo:
     - `https://demandlens.pages.dev`
     - `http://localhost:3137`
   - **Create** → **Client ID** copy karo.
8. **Credentials → Create Credentials → API key** → key copy karo.
   (Optional: key ko HTTP referrer `demandlens.pages.dev/*` tak restrict kar do.)

### D. Keys app me daalo
9. **Local** — `web/.env.local` me add karo:
   ```
   NEXT_PUBLIC_GOOGLE_CLIENT_ID=<client id>
   NEXT_PUBLIC_GOOGLE_API_KEY=<api key>
   ```
10. **Live (Cloudflare Pages)** — Pages project → **Settings → Environment variables**
    → Production + Preview dono me wahi do variables add karo → **Redeploy**.

Redeploy ke baad Google Sheets card par **"Connect Google Sheets"** button aa jayega.
(Keys na hon to card gracefully "add API keys to enable" dikhata hai — kuch toota nahi.)

---

## 2) Shopify live connect — koi app approval nahi chahiye

Client (Ali) apne Shopify admin me ye karega (ya tum uske admin me):

1. **Settings → Apps and sales channels → Develop apps** → *Allow custom app development*.
2. **Create an app** → naam `DemandLens Audit`.
3. **Configuration → Admin API integration** → scope add karo: **`read_products`** → Save.
4. **Install app** → **Reveal token once** → **Admin API access token** (shpat_… se shuru) copy karo.
5. DemandLens → **Store Audit → Shopify** → store domain (`store.myshopify.com`) + token
   paste karo → **Connect store**. Products live aa jayenge.

**Security:** token sirf us ek request me products parhne ke liye use hota hai —
kabhi store ya log nahi hota (backend `/api/connect/shopify`).

---

## 3) Amazon / Walmart
Inki live API seller-account approval maangti hai (instant/free nahi). Abhi ye cards
"soon" dikhate hain aur user ko **Upload file** pe bhej dete hain — audit bilkul same chalta hai.
Approval milne par inhe bhi isi tarah wire kiya ja sakta hai.
