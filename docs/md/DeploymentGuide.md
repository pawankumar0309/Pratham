# Pratham Hub — Cloudflare Pages & D1 Deployment Guide

## 1. Create D1 Database
1. Cloudflare Dashboard → **Build → Storage & databases → D1 SQLite Database → Create database** (`pratham-cms-db`, Region: `Asia Pacific`).
2. In **Console**, run `pratham-hub-backend/migrations/0001_cms_schema.sql`.
3. Run the `INSERT INTO admin_users ...` SQL from your local `docs/private/Private_SuperAdmin_Vault.md`.

## 2. Deploy Pages Project
1. **Build → Compute → Workers & Pages → Create → Continue to Pages → Import Git repo** → `pawankumar0309/Pratham`.
2. Build Settings:
   - **Production branch:** `main`
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`
   - **Root directory (`Path`):** `pratham-hub-react`
3. **Settings → Bindings:** Add D1 database binding `DB` → `pratham-cms-db`.
4. **Settings → Variables and Secrets:** Add `ADMIN_TOKEN_SECRET` and `SUPER_ADMIN_RECOVERY_KEY` from `docs/private/Private_SuperAdmin_Vault.md`.
5. **Custom domains:** Add your root domain (e.g. `srdigitalsolution.in`) and update DNS as shown by Cloudflare.
