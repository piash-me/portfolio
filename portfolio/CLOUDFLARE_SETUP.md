# Moving thepiash.com from Vercel to Cloudflare

The site now runs on **Cloudflare Workers** through the OpenNext adapter (Next.js 15).
Shared delivery reports are stored in **Cloudflare R2**, encrypted in the browser before upload.

## Fast path (automatic deploy from GitHub — works from a phone)
The workflow `.github/workflows/cloudflare-deploy.yml` builds and deploys the site, creates the R2 bucket and sets the
Worker secrets. You only add three GitHub secrets:
1. Cloudflare → **My Profile → API Tokens → Create Token** → template **Edit Cloudflare Workers** → add permission
   **Account · Workers R2 Storage · Edit** → Continue → Create → copy the token.
2. Cloudflare → **Workers & Pages** → copy your **Account ID** (right side of the page).
3. GitHub → `piash-me/portfolio` → **Settings → Secrets and variables → Actions → New repository secret**:
   `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`, `REPORT_PUBLISH_KEY` (plus any geofence keys you used on Vercel).
4. GitHub → **Actions → Deploy to Cloudflare → Run workflow** (branch `cloudflare-migration`). When it is green,
   the site is live on `thepiash.<your-subdomain>.workers.dev`. Then do step 6 (domain) below.

## Manual path

## 1. Create the report storage (once)
Cloudflare dashboard → **R2 Object Storage** → enable R2 → **Create bucket** → name it `thepiash-reports`.
(The name must match `wrangler.jsonc`.)

## 2. Connect the GitHub repo
Workers & Pages → **Create** → **Import a repository** → pick `piash-me/portfolio`.
(First time: deploy the `cloudflare-migration` branch and test it; merge into `main` once it works.)
- Project name: `thepiash` (must match `name` in `wrangler.jsonc`)
- Root directory: `portfolio`
- Build command: `npm run prebuild && npx opennextjs-cloudflare build`
- Deploy command: `npx opennextjs-cloudflare deploy`

Every push to `main` then builds and deploys automatically.

## 3. Add secrets
Worker → **Settings → Variables and Secrets** → add as *Secret*:
- `REPORT_PUBLISH_KEY` — your private publish key (long random text, 12+ characters). Only this key can publish, extend or delete shared reports.
- Any geofence provider keys you had on Vercel (`ORS_API_KEY`, `HERE_API_KEY`, `TOMTOM_API_KEY`, `MAPBOX_API_KEY`, `GOOGLE_MAPS_API_KEY`).

Optional: `REPORT_STORAGE_CAP_MB` (plain variable, default 2048 in `wrangler.jsonc`) — hard storage cap.

## 4. Protection against charges
- Stay on the **Workers Free** plan (do not upgrade). Over the daily request limit, visitors see an error page — no bill.
- R2 is the only service that can bill (only above 10 GB storage / 1M writes / 10M reads per month).
  The site refuses to publish once stored reports reach the cap (2 GB by default) and deletes expired reports.
- **Notifications**: add a usage-based billing alert so Cloudflare emails you if any paid usage starts.
- **Billing → Spend Management** (if available on your account): set a spending limit.

## 5. Test on the workers.dev address
Open the `*.workers.dev` URL Cloudflare shows. Check the home page, projects, the geofence tool,
and the Delivery Analysis tool (run → share → open the link → enter password).

## 6. Move the domain
1. Cloudflare → **Add a domain** → `thepiash.com`. Check that the imported DNS records include everything
   you use (especially **MX / email** records), then change the nameservers at your domain registrar to the two
   Cloudflare gives you.
2. Worker → **Settings → Domains & Routes → Add → Custom domain** → `thepiash.com`, then `www.thepiash.com`.
3. When the site loads from Cloudflare, remove the domain from the Vercel project and pause or delete it.

## Local development
- `npm run dev` — normal Next.js dev server (reports are stored in `./.report-store`).
- `npm run preview` — runs the site in the Workers runtime locally.
- Put `REPORT_PUBLISH_KEY=...` in `.dev.vars` (never committed).

## Shared reports — how it works
- The tool encrypts every file in the browser (AES-256-GCM, key from the report password, PBKDF2 310k).
- `/r/<id>` asks for the password and decrypts in the reviewer's browser. The server never sees the password.
- Each report has an auto-delete date (chosen when publishing, extendable from the tool's "My shared reports").
  Expired reports stop opening immediately and are deleted the next time you publish or open the list.
