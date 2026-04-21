# City Classic Designs

Production-ready men classic clothing ecommerce storefront built with Next.js App Router and TypeScript.

## Features

- Brand-forward storefront for menswear
- Product catalog with category filtering
- Product details with size selection
- Persistent cart (localStorage)
- Checkout flow with server-side payload validation
- Order persistence via Prisma + Postgres
- Optional Stripe hosted checkout for card payments
- Stripe webhook confirmation endpoint for payment status updates
- Protected admin dashboard for order status management
- Full admin product CRUD for catalog management
- Inventory stock tracking with low-stock alerts in admin
- Inventory movement history with stock change audit trail
- SEO endpoints: sitemap and robots
- Mobile responsive layouts and polished animation

## Tech Stack

- Next.js 15 (App Router)
- React 19
- TypeScript
- Tailwind CSS v4

## Project Structure

- `src/app` application routes
- `src/components` reusable UI and client state
- `src/lib` typed catalog data and utilities
- `public/products` product artwork assets

## Local Setup

1. Install dependencies:

```bash
npm install
```

2. Configure environment:

```bash
cp .env.example .env.local
```

3. Run Prisma generate and migrations:

```bash
npm run prisma:generate
npm run prisma:dev
npm run db:seed
```

4. Start development server:

```bash
npm run dev
```

## Build and Run

```bash
npm run build
npm run start
```

## Deployment (Vercel)

1. Push repository to GitHub.
2. Import project in Vercel.
3. Provision a Postgres database (Neon, Supabase, RDS, etc).
4. Set environment variables:
	 - `NEXT_PUBLIC_SITE_URL`
	 - `DATABASE_URL`
	 - `ADMIN_DASHBOARD_USERNAME`
	 - `ADMIN_DASHBOARD_PASSWORD`
	 - `ADMIN_SESSION_SECRET`
	 - `STRIPE_SECRET_KEY` (optional, enables card payments)
	 - `STRIPE_WEBHOOK_SECRET` (required for webhook verification)
5. Deploy.
6. Run migrations in production:

```bash
npm run prisma:migrate
```

## Production Notes

- Admin dashboard routes:
	- `/admin/login`
	- `/admin`
	- `/admin/products`
- Stripe webhook route:
	- `/api/webhooks/stripe`
- Card payments require Stripe secret key configuration.
- If Stripe is not configured, customers can still checkout with cash-on-delivery.
