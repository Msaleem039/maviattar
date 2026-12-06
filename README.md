# Maviattar — unified storefront

One Next.js app for the Lahore Masala / Masala Hub restaurant site. The pages come from `lahoremasala`. The API, MongoDB models, and order rules come from `dairydelight`. Both original folders are left in place.

The browser calls `/api/...` on this same deployment. There is no separate Node server to host.

## Local development

1. Copy `.env.example` to `.env.local`.
2. Set `MONGODB_URI` to a MongoDB Atlas database (or another hosted MongoDB). Use a separate database from production while you try the app.
3. Set `JWT_SECRET` and `ADMIN_PASSWORD`.
4. Install and run:

```bash
npm install
npm run dev
```

Open http://localhost:3000. The first API request creates the menu, restaurant hours, and the admin user when those records are missing. It does not wipe an existing database.

## Scripts

- `npm run dev` — local Next.js server
- `npm run build` — production build
- `npm test` — pricing rules, the original store tests, and API tests for login, products, and orders

## Deploy on Vercel Hobby

1. Push this folder to Git (not the old frontend or backend folders).
2. In Vercel, create one project and set the root directory to this folder.
3. Framework preset: Next.js. Install command: `npm ci`. Build command: `npm run build`.
4. Add the variables from `.env.example` in Project Settings → Environment Variables. Do not commit `.env.local`.
5. Deploy. Vercel builds the site and the `/api` route handlers together.

After deploy, sign in at `/login` with `ADMIN_EMAIL` and `ADMIN_PASSWORD`, then open `/admin`.

Stripe webhooks, if you enable them later, should point at `https://<your-domain>/api/order/webhook`.

## What stays outside Vercel

- **MongoDB Atlas.** The database is not stored on Vercel. The existing MongoDB data is reused as-is. Atlas has a free shared tier; larger traffic needs a paid tier.
- **Cloudinary.** New admin photos are uploaded there. Existing `https://` image URLs are kept. Cloudinary’s free tier has storage and bandwidth limits.
- **SMTP.** Order notification email is sent only when `ORDER_NOTIFY_EMAIL`, `SMTP_USER`, and `SMTP_PASS` are set. Hostinger (or any SMTP host) is a paid mailbox.
- **Stripe.** Card confirmation is optional. Cash orders do not need Stripe. Stripe charges payment fees.

## Hobby plan limits that matter

- Request bodies, including a product photo sent as JSON, must stay under Vercel’s **4.5 MB** limit. The admin screen already shrinks photos before upload.
- Route handlers are capped at **10 seconds**. This app has no worker queue, so that is enough for a menu request or an order.
- Uploaded files are not written to disk. Vercel’s filesystem is temporary.
- The public menu response is cached at the edge for 30 seconds so every page view does not call a function.

## Background work

The Express app did not run Redis, BullMQ, cron, WebSockets, or Socket.IO. Nothing of that kind was dropped. Email is a single SMTP send during checkout, and it is skipped when mail is not configured.
