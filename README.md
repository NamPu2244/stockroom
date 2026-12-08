# Stockroom

Stockroom uses React, Vite, a Vercel Function at `/api/stockroom`, and one PostgreSQL database for products, the purchase list, the banner, and images.

## Vercel

1. Connect a PostgreSQL database to the existing Vercel project. Set the server-only Production variable `DATABASE_URL` (or `POSTGRES_URL`) to its pooled connection URL. The database role needs permission to create the two `stockroom_*` tables on first use.
2. Set `STOCKROOM_ADMIN_PASSWORD` in Production to a random password of at least 24 characters. For example, generate one with `openssl rand -hex 24`. Keep it in the Vercel secret and share it only with staff who should edit stock.
3. Deploy the project after configuring both values. Vercel detects Vite through `vercel.json`. Opening the project URL shows the shared inventory. Select **จัดการสต็อก** to sign in as an editor.
4. If importing stock from the old site, first open the **same Vercel URL** in the browser profile that contains the intended records. After signing in as an editor, select **นำข้อมูลเดิมขึ้นระบบกลาง** before making the first edit. Confirm the displayed count. The old browser copy is kept.

The import selects real products and the saved banner from that browser. Visitors read the shared data on page load, on return to the tab, and every 15 seconds while it is visible. A stale edit must be reopened before saving.

Use a separate database for Preview environments if you enable their API.

## Local development

Run `npm ci` and `npm run build` to compile the frontend. To run the frontend with its Vercel Function, link the project with the Vercel CLI and use `vercel dev` with a development database and editor password.
