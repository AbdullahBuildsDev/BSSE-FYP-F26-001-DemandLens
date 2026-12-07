# DemandLens Landing — Deploy (Cloudflare Pages)

Ali ka marketing landing site ab repo me hai (`landing/` folder, branch `ali/landing`),
real app se linked (Start free / Log in → `demandlens.pages.dev/app`), static-export ready.

## Naya Cloudflare Pages project banao (landing ke liye)
Tumhara **existing app project** (`demandlens.pages.dev`) jaisa hai waisa rahega. Landing ke
liye ek **alag project**:

1. Cloudflare dashboard → **Workers & Pages → Create → Pages → Connect to Git**
2. Repo chuno: **BSSE-FYP-F26-001-DemandLens**
3. **Production branch:** `ali/landing`
4. **Build settings:**
   - Framework preset: **Next.js (Static HTML Export)** (ya None)
   - **Root directory:** `landing`
   - **Build command:** `npm run build`
   - **Build output directory:** `out`
5. **Save and Deploy**

Deploy hone par ek naya URL milega (jaise `demandlens-site.pages.dev`). Uske
Start free / Log in buttons tumhare asli app pe le jayenge.

## Baad me (optional) — ek domain pe sab
- `ali/landing` → `main` me merge karo (PR se — teamwork record), taake `landing/` bhi main pe aa jaye.
- Phir custom domain: landing → `demandlens.com`, app → `app.demandlens.com`.
- Tab landing ke links `app.demandlens.com` kar denge (abhi `demandlens.pages.dev/app`).

## Note
- Landing **dark** theme hai, app **white** — marketing dark → product light, normal pattern.
- Login/signup abhi real app seedha khol deta hai (koi auth nahi). Auth baad me add kar sakte hain.
