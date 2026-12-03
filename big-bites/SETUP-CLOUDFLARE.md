# Put the Big Bites website online (Cloudflare)

Cloudflare takes the code from GitHub, builds the website and serves it worldwide. Every change saved to GitHub goes live by itself after about 1–2 minutes.

**Why Cloudflare:** the website itself costs nothing to serve (pages, images and visitors are free and unlimited). The paid plan (**5 $ per month**) is only needed later, when online payment and the Kasse connection run on the site.

---

## Who owns what

| Account | In whose name | Why |
|---|---|---|
| **Cloudflare** (hosting) | the **restaurant** (owner's e-mail) – you are invited as a member | If you ever stop working together, the restaurant keeps its website |
| **Domain** (bigbites-lauenburg.de) | the **restaurant** | Same reason |
| **Payment** (PayPal / Stripe) | the **restaurant** | The money goes to the restaurant's bank account |
| **GitHub** (the code) | **your** account is fine | The owner never needs GitHub. Put it in its own private repository (step 0) |

---

## Step 0: Own repository for the website (recommended, 2 minutes)

1. On github.com click **New repository**.
2. Name: `big-bites-website` · **Private** · do **not** add a README or anything else.
3. Tell Claude: "Repository is ready". Claude moves the website there (as the main branch).

*Want to try it today before that? Use the repository `nabilhassa/test` instead – see the notes marked "test repository" below.*

## Step 1: Cloudflare account

1. Go to **dash.cloudflare.com** → **Sign up**.
2. Use the restaurant's e-mail address if you have the owner's OK (otherwise your own – the project can be connected to the owner's account later in 5 minutes).
3. Confirm the e-mail.

## Step 2: Connect the website

1. In the Cloudflare dashboard open **Workers & Pages** → **Create** → **Import a repository** (Git).
2. **Connect GitHub**, log in, and allow access **only to the repository** `big-bites-website`.
3. Choose the repository and fill in:

| Setting | Value |
|---|---|
| Project name | `big-bites` (exactly like this) |
| Build command | `npm run build` |
| Deploy command | `npx wrangler deploy` (usually already filled in) |
| Root directory (under *Advanced*) | leave empty / `/` – **test repository:** `big-bites` |

4. Click **Create and deploy** (or **Deploy**). After 1–2 minutes you get the address, for example `https://big-bites.<your-name>.workers.dev`. Open it on your computer and phone.

**Test repository only:** after creating the project, open its **Settings → Build** and set the production branch to `ccr-5e2437a5-xecjow`, then deploy again.

## Step 3: Invite people

**Manage account → Members → Invite**: add yourself (if the account is the restaurant's) or the owner. This is free.

## Step 4: Own domain (when going live)

1. Buy the domain at a German provider, e.g. INWX or IONOS (a few euros per year).
2. In Cloudflare: **Add a domain** → choose the **Free** plan → Cloudflare shows two name servers.
3. At the domain provider, replace the name servers with the two from Cloudflare (takes up to a few hours).
4. In the project: **Settings → Domains & Routes → Add → Custom domain** → `bigbites-lauenburg.de` (and `www.bigbites-lauenburg.de`).
5. HTTPS (the lock in the browser) is automatic and free.

E-mail addresses (info@…) are not part of Cloudflare hosting; they come from the domain provider or Google Workspace / Microsoft 365.

## Step 5: Plan

- **Now:** Free plan – enough for the website.
- **When online payment and the Kasse go live:** Workers **Paid plan, 5 $ per month** (Account → Billing / Workers plans). It removes the daily limit for the server part.

## Privacy (DSGVO)

Cloudflare is a US company. Its data processing agreement (DPA) is part of its terms. The privacy policy (Datenschutzerklärung) must name Cloudflare as host – tell the lawyer or eRecht24.

---

## While the site is a preview

- A small bar at the top says online orders are not active yet (with the phone number).
- Search engines are told not to list the site.
- Orders are **not** sent anywhere and nothing is charged.

Claude switches this off (`demoMode` in `src/data/site.ts`) when payment, Kasse and legal texts are ready.
