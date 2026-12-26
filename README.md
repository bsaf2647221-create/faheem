# Creamy Studio — Netlify-Ready Ice Cream Management System

A full customer storefront and administrator management dashboard for **Creamy Studio**, built with React, Vite, Tailwind CSS, React Router, Lucide React, Recharts, Supabase PostgreSQL/Auth/RLS, and Netlify Functions.

## Quick Start (Local Development)

```bash
npm install
npm run dev
```

Without Supabase environment variables configured, the app runs smoothly in browser preview mode using `localStorage` and a first-run salted administrator setup form at `/admin/login`.

## 1. Supabase Setup

1. Create a new project in [Supabase](https://supabase.com/).
2. Open **SQL Editor** and execute the migrations in order:
   - `supabase/migrations/001_initial_schema.sql`
   - `supabase/migrations/002_seed_data.sql`
3. Copy your **Project URL** and **Publishable (anon) Key** from **Project Settings → API**.
4. Note: Category-specific prices are left empty by default. Configure them anytime from **Admin → Products** or **Admin → Settings**.

## 2. Administrator Account Setup (Supabase Mode)

1. Go to **Authentication → Users** in Supabase and create your admin user with email + password.
2. Copy that user's UUID and insert them into `public.admin_profiles` via SQL Editor:

```sql
insert into public.admin_profiles (user_id, full_name, email, role, is_active)
values ('<USER_UUID>', 'Creamy Studio Admin', 'admin@creamystudio.pk', 'super_admin', true);
```

3. Sign in at `/admin/login`. Row Level Security blocks non-admin accounts from accessing products management, settings, orders, and customer records.

## 3. Environment Variables

Copy `.env.example` to `.env` for local Supabase testing:

```env
# Public browser variables (Vite)
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=your-publishable-key
```

For **Netlify Functions** (`netlify/functions/`), set these server-only variables in **Netlify Site Settings → Environment Variables** (never prefix with `VITE_`):

- `SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY`
- `ALLOWED_ORIGIN` (your deployed Netlify domain, e.g., `https://creamystudio.netlify.app`)

## 4. Deploy to Netlify

1. Push this repository to GitHub (`.gitignore` prevents committing `.env` files).
2. In Netlify, choose **Add new site → Import an existing project** and select your repo.
3. Build settings are pre-configured in `netlify.toml`:
   - **Build command**: `npm run build`
   - **Publish directory**: `dist`
   - **Functions directory**: `netlify/functions`
   - **SPA Redirect**: `/* → /index.html (200)` so React Router routes work on browser refresh.
4. Add the environment variables listed above and trigger a deploy.

## 5. Business Rules Verification

Verified inside `src/services/pricing.ts`, `public.place_order` (PostgreSQL RPC), and **Admin → Settings → Rule Verification Table**:

| Subtotal | Delivery Eligible | Discount (10% strictly > Rs. 5,000) |
|---|---|---|
| Rs. 249 | Not eligible | No discount |
| Rs. 250 | Eligible | No discount |
| Rs. 5,000 | Eligible | No discount |
| Rs. 5,001 | Eligible | Rs. 500.10 |

Formula: `Final Amount = Subtotal − Discount + Delivery Charges`

## 6. Production Build Check

```bash
npm run build
```

Note: Live Supabase database connectivity and Netlify production deployment should be verified once you supply your own Supabase credentials and Netlify site environment variables.
