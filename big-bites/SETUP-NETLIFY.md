# Put the Big Bites website online (Netlify)

Netlify takes the code from GitHub, builds the website and puts it online. Every time a change is saved to GitHub, the website updates by itself after about 1 minute.

The Big Bites site is a **separate project** in Netlify. The MNH XMotion site is not affected.

---

## Part A: Open the website and test it (about 10 minutes, free)

1. Go to **netlify.com** and log in **with GitHub** (the `nabilhassa` account).
2. Click **Add new project** (in older screens: *Add new site*) → **Import an existing project** → **GitHub**.
3. Choose the repository **nabilhassa/test**.
4. Fill in the settings:
   | Setting | Value |
   |---|---|
   | Branch to deploy | `ccr-5e2437a5-xecjow` |
   | **Base directory** | `big-bites` |
   | Build command | leave as it is (comes from `big-bites/netlify.toml`) |
   | Publish directory | leave as it is (`big-bites/dist`) |

   If you do not see *Base directory*, click **Show advanced** or **Configure build settings**.
5. Project name: for example `bigbites-lauenburg`. The address becomes `https://bigbites-lauenburg.netlify.app`.
6. Click **Deploy**. After 1–2 minutes the status turns green (**Published**). Open the link, also on your phone.

What you can test: the start page, the menu, customising every dish, the cart, the 10 % pickup discount, and the checkout up to the confirmation.

While the site is a preview:
- a small bar at the top says that online orders are not active yet (with the phone number)
- Google is told not to list the site
- orders are **not** sent anywhere and nothing is charged

---

## Part B: Make it professional for the owner

### 1. Who owns the account
| Option | Plan | Price |
|---|---|---|
| **Recommended:** a Netlify team in the **owner's name** (his e-mail, his payment card); you are invited as a member | **Pro** (several people can log in) | 20 $ / month |
| You host it in **your** account and include it in your monthly fee to the owner | **Personal** (one person) | 9 $ / month |
| Only for testing | Free | 0 $ – the site **pauses** when the monthly credits are used up, so not for a live restaurant |

The plan is chosen under **Billing** in the team settings. A project can be moved to another team later (option *Transfer* in the project settings), so you can start in your account and hand it over.

### 2. Own internet address (domain)
1. Buy a domain, e.g. `bigbites-lauenburg.de`, at Netlify (*Domains → Register a domain*) or at a German provider (IONOS, INWX, Strato). Usually a few euros per year.
2. In Netlify: **Domain management → Add a domain** and follow the steps.
3. HTTPS (the lock in the browser) is set up automatically and free.

E-mail addresses like `info@bigbites-lauenburg.de` are **not** part of Netlify. They come from the domain provider or from Google Workspace / Microsoft 365.

### 3. Before real customers order (Claude does this when the information is there)
- Fill in Impressum, privacy policy and terms (AGB)
- Connect online payment (the owner opens the account, e.g. PayPal Business / Stripe)
- Connect the Kasse in the restaurant
- Switch off preview mode (`demoMode` in `src/data/site.ts`) → the preview bar disappears and Google may list the site

### 4. Later: own repository (optional, cleaner)
Right now the site comes from a branch with a technical name in the `test` repository. For the long run, create a new repository on GitHub (e.g. `big-bites-website`, private), add it to the Claude session, and Claude moves the site there. In Netlify you then link the project to the new repository in its build settings (about 2 minutes).

---

## Running costs at a glance
| What | Cost |
|---|---|
| Hosting (Netlify) | 9 $ or 20 $ per month (see above) |
| Domain | a few euros per year |
| E-mail (optional) | depends on provider |
| Online payment | small fee per payment, charged by the payment provider (no fixed monthly fee for PayPal/Stripe) |
| Kasse connection | depends on the Kasse provider – see part 4 of the questionnaire |
