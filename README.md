# MNH XMotion: Landing Page

Cinematic landing page for MNH XMotion, built with [Astro](https://astro.build). See `PLAN.md` for the full plan.

## Run locally
```bash
npm install
npm run dev      # http://localhost:4321
npm run build    # static site in dist/
```

## Where to change things
- Texts, contact details, portfolio videos: `src/data/site.ts`
- Sections: `src/components/`
- Colors & fonts: `src/styles/global.css`
- Project brief questions & Cal.com link: `src/data/brief.ts`
- Email sending + Notion (Netlify Function): `netlify/functions/brief.mts`
- Cal.com bookings → Notion (Netlify Function): `netlify/functions/cal-webhook.mts`, helpers in `netlify/lib/`
- Account setup (Netlify, Resend, Cal.com): `SETUP.md`
