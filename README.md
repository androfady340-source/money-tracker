# MoneyFlow — Personal Finance

A responsive personal finance workspace for tracking income, expenses, available balance, spending patterns, and savings goals.

## Product

MoneyFlow follows a simple ledger model:

- Every income entry increases the available balance.
- Every expense entry decreases the available balance.
- Current balance is calculated from all recorded income minus all recorded expenses.
- Transactions remain editable, filterable, and grouped by date.
- Analytics summarize monthly activity and spending categories.
- Savings goals track progress toward user-defined targets.

## Experience

- Premium dark fintech interface with emerald and warm metallic accents.
- Animated 3D coin artwork and lightweight transaction feedback effects.
- Responsive desktop and mobile layouts.
- Installable Progressive Web App with an offline application shell.
- Arabic-first, right-to-left interface.

## Stack

- React 19, TypeScript, Vite
- Tailwind CSS 4
- Supabase Auth and Postgres with Row Level Security
- Zustand
- Recharts
- Lucide icons

## Local setup

1. Install Node.js 22 or newer.
2. Install dependencies with `npm ci`.
3. Copy `.env.example` to `.env`.
4. Add your Supabase project URL and anon key.
5. In Supabase, enable **Authentication → Sign In / Providers → Anonymous Sign-Ins**.
6. Run `npm run dev`.

## Environment variables

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`

## Supabase

Run `supabase/schema.sql` in the Supabase SQL Editor. Keep Row Level Security enabled. Anonymous sessions are isolated by Supabase user ID; clearing browser storage can make an anonymous workspace inaccessible, so export backups regularly.

## Production

The repository is configured for Vercel:

- Build command: `npm run build`
- Output directory: `dist`
- SPA route rewrites are configured in `vercel.json`.
- The PWA service worker is served from `/sw.js`.

Add the two Supabase environment variables in the Vercel project settings before deploying.
