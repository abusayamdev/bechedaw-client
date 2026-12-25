# Bechedaw.com — Client (Frontend Foundation)

Community Buy & Sell Marketplace for pre-owned goods. This folder contains
the Next.js frontend only; the Express backend lives in `../server` and the
assignment-wide planning docs in `../project-planning`.

## Current state: design foundation

Reusable UI only — no backend is connected yet and no application pages are
built beyond the root route. The root route (`/`) is a **showcase page**
rendering every shared component with labelled fixture data, plus
`/preview/dashboard` demonstrating the dashboard shell. Real pages replace
the showcase incrementally.

- Design system: `../project-planning/UI_GUIDELINES.md`
- Components: `src/components/ui` (primitives), `src/components/cards`,
  `src/components/layout`, `src/components/feedback`
- Brand tokens: `src/app/globals.css` (**provisional** — no Stitch/brand
  asset exists in the repo yet; restyle by changing tokens only)

## Tech stack

Next.js (App Router) 16 + React 19 + TypeScript + Tailwind CSS v4 +
Radix UI primitives (dialog/dropdown/toast/slot) + lucide-react icons.
Versions are pinned in `package.json` / `package-lock.json`.

## Scripts

```bash
npm install
npm run dev        # development server
npm run lint       # ESLint (eslint-config-next)
npm run typecheck  # tsc --noEmit
npm run build      # production build
npm run start      # run the production build
```

## Environment

Frontend configuration uses `NEXT_PUBLIC_*` variables only (see
`../project-planning/SYSTEM_ARCHITECTURE.md` §12). No secrets belong in this
folder. Copy the names from `.env.example` when it is added with the auth
integration; the foundation phase needs no environment variables.

## Demo login accounts

Seeded demo users for local/preview testing (see Prompt 08 verification):

| Role | Email | Password |
|---|---|---|
| Admin | admin@bechedaw.com | Admin123 |
| Seller (approved) | seller@bechedaw.com | Seller123 |
| Buyer | buyer@bechedaw.com | Buyer123 |

These are demo credentials for review only — do not reuse them anywhere else.
