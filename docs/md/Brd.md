# Business Requirements Document (BRD) — Pratham Hub

## 1. Objective
Provide a unified, fast, dynamic landing hub and CMS for the **Pratham** ecosystem (`PrathamDocs` and future free privacy-first Indian utility tools).

## 2. Core Requirements
- **Matching Theme:** Saffron-Ivory-Emerald design system matching `PrathamDocs`.
- **Dynamic CMS (`D1 SQL`):** Edit Hero Title, Mission Badge, Contact info, and dynamically Add/Remove Products (`LIVE` / `COMING_SOON`) from `/admin`.
- **Open User Form:** Collect tool suggestions and enquiries in D1 `enquiries` table with status tracking (`new` / `contacted` / `resolved`).
- **Security:** PBKDF2-SHA256 salted password hashes, HMAC-SHA256 session tokens, 5-attempt lockout, and recovery-key reset.
