# Bechedaw.com — Client

Frontend for **Bechedaw.com**, a community buy & sell marketplace for pre-owned
goods in Bangladesh. Built with Next.js (App Router) and connected to the
Express/MongoDB API in [`../server`](https://github.com/abusayamdev/bechedaw-server).

- **Live URL:** _pending deployment — add the Vercel URL here after deploying_
  (`https://<your-client>.vercel.app`)
- **API URL (production):** _pending deployment — add the Render/Railway URL here_
  (`https://<your-server>.onrender.com`)
- **API docs / health:** `GET /api/v1/health`, `GET /api/v1/ready`

## Features

**Public**
- Landing page with hero, popular categories, featured listings, how it works, testimonials and sell CTA
- Advanced browse & search: keyword, category, condition, price range, location, sort, pagination
- Listing detail with image gallery, seller info, wishlist save and live reviews
- Category pages, About, Contact, Terms, custom 404 and `/unauthorized` pages
- **Bechedaw Assistant** (`/assistant`): AI shopping chat that only recommends real listings retrieved from the database

**Buyer**
- Email/password auth, buyer dashboard overview with real aggregated spending stats
- Checkout from any listing: shipping address → order created → Stripe Checkout hosted payment page
- Payment return handling (success / fail / cancel) with retry ("Pay now") from the order page
- Orders list & detail, cancel, confirm delivery, review delivered orders, wishlist page
- Become a seller (application form, status tracking) and profile editing

**Seller**
- Seller dashboard with aggregated analytics: monthly sales, top listings, listing/order status counts
- Listing management: create (image upload via ImgBB), edit, delete pending listings
- Sales list with "Mark as shipped"; purchases (as a buyer) with delivery confirmation

**Admin**
- Admin dashboard with MongoDB-aggregated analytics: users, sellers, listings, orders, revenue, monthly orders/revenue/users, popular categories, balances and pending applications
- User management (ban/unban, promote to seller), seller application approval/rejection
- Listing moderation (approve/reject/remove/feature/unfeature), categories CRUD
- Orders table with search, status/payment/date filters and refund action
- Reviews moderation, Transactions page (payments with status filter and paid total)

**UX**: responsive layouts, skeleton loading states, toasts, accessible forms, dark-ready tokenized theme.

## Demo credentials

Seeded accounts for local/preview review only — do not reuse these passwords anywhere else.

| Role | Email | Password | Dashboard |
|---|---|---|---|
| Admin | `admin@bechedaw.com` | `Admin123` | `/dashboard/admin` |
| Seller (approved) | `seller@bechedaw.com` | `Seller123` | `/dashboard/seller` |
| Buyer | `buyer@bechedaw.com` | `Buyer123` | `/dashboard/user` |

## Tech stack

Next.js 16 (App Router, Turbopack) · React 19 · TypeScript · Tailwind CSS v4 ·
Radix UI primitives · lucide-react · Better Auth client.

### npm packages

Dependencies (`package.json`):

| Package | Version |
|---|---|
| `next` | 16.5.3 |
| `react` / `react-dom` | 19.3.1 |
| `better-auth` | ^1.7.32 |
| `@radix-ui/react-checkbox` | ^1.4.6 |
| `@radix-ui/react-dialog` | ^1.3.6 |
| `@radix-ui/react-dropdown-menu` | ^2.3.1 |
| `@radix-ui/react-radio-group` | ^1.5.6 |
| `@radix-ui/react-separator` | ^1.2.4 |
| `@radix-ui/react-slot` | ^1.5.4 |
| `@radix-ui/react-toast` | ^1.3.6 |
| `class-variance-authority` | ^0.7.1 |
| `clsx` | ^2.1.1 |
| `lucide-react` | ^1.96.0 |
| `tailwind-merge` | ^3.7.3 |
| `tw-animate-css` | ^1.5.0 |

Dev dependencies: `tailwindcss` 4.3.3, `@tailwindcss/turbopack` 4.3.3, `typescript` ^5,
`eslint` ^10, `eslint-config-next` 16.5.3, `@types/node`, `@types/react`,
`@types/react-dom`, `babel-plugin-react-compiler`.

## Getting started

```bash
npm install
cp .env.example .env.local   # set NEXT_PUBLIC_API_URL
npm run dev                  # http://localhost:3000
```

Start the API first (`../server`, default `http://localhost:4000`).

### Environment variables (`.env.local`)

| Variable | Example | Notes |
|---|---|---|
| `NEXT_PUBLIC_API_URL` | `http://localhost:4000` | Base URL of the Bechedaw server. No secrets in this folder. |

### Scripts

```bash
npm run dev        # development server
npm run lint       # ESLint
npm run typecheck  # tsc --noEmit
npm run build      # production build
npm run start      # serve the production build
```

## Project structure

```
src/
├── app/
│   ├── (site)/              public pages + dashboards
│   │   ├── page.tsx         home
│   │   ├── browse/, listings/[id], categories/, search
│   │   ├── checkout/[id]    order + payment initiation
│   │   ├── assistant/       AI shopping assistant
│   │   ├── dashboard/       admin, seller and buyer areas
│   │   ├── about/, contact/, terms/
│   ├── login/, register/, unauthorized, not-found
├── components/  ui primitives, cards, layout, orders helpers
└── lib/         api-client, auth-client, format, utils
```

## Deployment

1. Import this repository into Vercel (framework preset: Next.js).
2. Set `NEXT_PUBLIC_API_URL` to the deployed server URL.
3. On the server set `CLIENT_ORIGIN` to the Vercel domain so CORS and Better Auth accept it.
4. Allow `i.ibb.co` / `images.unsplash.com` in `next.config.ts` image config (already configured).
