# Phase 5: Vercel Deployment & Environment Separation

## 1. Environment Separation Rules
* **Never** commit `.env` or `.env.local` to GitHub.
* **Never** put Supabase `service_role` keys or Groq secret keys in `VITE_*` frontend variables.
* Use **two separate Supabase projects** (provided by Member 2):
  1. **Test / Preview Supabase Project** → used for Vercel **Preview** deployments (Pull Requests).
  2. **Production Supabase Project** → used only for Vercel **Production** (`main` branch).

## 2. Connecting the Shared Repository to Vercel
1. Go to [https://vercel.com](https://vercel.com) and sign in with GitHub.
2. Click **Add New → Project** and select `shrudaysimha/ArjunSetu`.
3. Framework Preset: **Vite** (Build Command: `npm run build`, Output Directory: `dist`).
4. Under **Environment Variables**, add `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_SENTRY_DSN`, and `VITE_APP_ENV` separately for **Preview** and **Production**.
5. Click **Deploy** only after Member 1, 2, and 3's code is merged and all tests pass.

## 3. Verification Checklist
* [ ] Preview URL loads without console errors.
* [ ] Production URL connects only to Production Supabase.
* [ ] No secret keys appear in browser Network/Sources tabs or GitHub logs.
