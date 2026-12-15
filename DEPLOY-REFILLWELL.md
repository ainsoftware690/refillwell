# Refillwell • Windows and Vercel handoff

The production storefront needs the Next.js server build. It includes the API and storefront in one deployment. The static export is for the existing local preview and separate Worker deployment only.

## 1. Open the updated folder in VS Code

Use Node 22.23 or newer. In the folder with package.json run these in PowerShell one at a time.

    npm.cmd ci
    node --test scripts/order-desk.test.mjs scripts/notifications.test.mjs
    npm.cmd run build
    npm.cmd run dev -- --local-reviewer --port 4181

Open http://127.0.0.1:4181/admin/ and http://127.0.0.1:4181/ in the same browser. Local data stays in .sites-runtime/preview.sqlite. The local reviewer option only works on that loopback address. The automated tests use an isolated database and intercept email. Never enter production secrets or real customer details in local testing.

## 2. Set up a persistent database

Create a dedicated Turso database in the approved region. Generate a read/write database token. Use separate preview and production databases. If you have historical records in D1, plan a verified import before switching. This code creates the tables and preserves existing compatible rows. It does not transfer records between databases.

In the project root create .env.local with these two variables using values from Turso. Keep this file private.

    TURSO_DATABASE_URL=libsql://YOUR-DATABASE.turso.io
    TURSO_AUTH_TOKEN=YOUR_DATABASE_TOKEN

Run the migration from the same folder for each target database before using it.

    node --env-file=.env.local scripts/migrate.mjs

The script records each SQL migration once. Check that all four migrations have applied on a new database.

## 3. Set up Google Workspace and Resend

Confirm contact@refillswell.com can receive and reply to a message. In Resend, add notify.refillswell.com as a sending domain. In GoDaddy add the exact verification records shown by Resend for the subdomain, verify them and create a sending-only key. Keep Google Workspace MX records for the root domain in place.

## 4. Set server variables in Vercel

In the linked project open Settings → Environment Variables. Add the two database variables above and the values below. Use a password manager to generate a unique random staff key of at least 32 characters. Set secrets directly in Vercel. Keep all credentials out of Git and chat.

    RW_STAFF_SECRET=<random private staff key>
    CHAT_CONTACT_EMAIL=contact@refillswell.com
    CHAT_FROM_EMAIL=Refillwell <updates@notify.refillswell.com>
    RESEND_API_KEY=<sending-only key>
    RW_SITE_URL=https://www.refillswell.com
    RW_DETAILED_EMAIL=false

Use the exact preview origin without a trailing slash for preview deployments. Keep preview notifications pointed at a controlled test inbox. The staff key gives one operator access to all queues for one hour. Rotate the key to invalidate sessions. Individual staff accounts and separate permissions are future work.

By default, both sides receive references and instructions. Staff can see submitted details in the CRM. A chat link requires the original customer browser session. The team notification uses the customer's reply address. RW_DETAILED_EMAIL=true includes message contents, order items and closed transcripts in email. Enable only after confirming the destination addresses, permitted information and provider agreements. The form email address is self-reported. Keep sensitive medical information out of submissions until the data flow has been approved.

## 5. Deploy and verify

Use Vercel's Next.js framework preset, project root containing package.json and automatic output directory. Remove a previous out or dist/client output override. The included vercel.json calls npm run build:server. Deploy to Preview first. Check /api/requests/ in a fresh browser session for JSON with empty lists. A 404 means the server route is missing. A 503 indicates a storage/configuration problem.

Open /admin/ and enter the staff key. Use /admin/orders/ for orders, /orders/review/ for contact and bulk submissions, and /support-desk/ for chat. The support queue prioritizes agent requests and shows up to 100 recent tickets.

Use an authorized inbox to submit a contact request, bulk enquiry, two-item checkout and chat. Check both inboxes and verify the references against the CRM. Request an agent, reply and close the ticket. Check the final notification and transcript access. Verify another browser cannot read those records. Empty the pending queue with Retry after correcting any email configuration errors. Resend acceptance is separate from actual delivery. Confirm delivery in the provider logs and both inboxes. Check provider logs before retrying ambiguous sends older than 24 hours.

Promote the verified deployment to production and repeat the read-only API and sign-in checks. Roll back the deployment if verification fails. Keep database records for investigation.
