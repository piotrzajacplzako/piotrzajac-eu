# piotrzajac.eu

Personal site of Piotr Zając: a single static page built with Next.js
(App Router), React, Tailwind CSS 4 and framer-motion.

Live at https://www.piotrzajac.eu

## Development

```bash
npm install
npm run dev     # http://localhost:3000
npm run lint
npm run build
```

Next.js in this repo is newer than most training data. Check the bundled docs in
`node_modules/next/dist/docs/` before changing framework code (see `AGENTS.md`).

## Content

Nearly all copy lives in `src/lib/constants.ts`: bio, roles, journey, stats,
links and the site URL, title and description. Sections in
`src/components/sections/` render it, and `/llms.txt` is generated from the same
data, so edit the constants rather than the components.

## Hosting and deployment

- **Vercel** project `piotrzajac-eu`. Pushing to `main` deploys to production;
  pull requests get preview deployments.
- **Domains:** `www.piotrzajac.eu` is the primary host. `piotrzajac.eu` redirects
  to it with a permanent 308, set in the Vercel domain settings.
- **Cloudflare** hosts DNS and proxies the site (orange cloud). Cloudflare
  settings that affect the site:
  - **Analytics:** visitor stats come from Cloudflare (Analytics & Logs). There
    is no analytics script in the code.
  - **AI Crawl Control:** AI crawlers are allowed and Cloudflare's managed
    `robots.txt` is off, so the app's own `robots.txt` applies. Turning either
    back on blocks AI search and assistant bots.
  - **Email Address Obfuscation** (Scrape Shield) rewrites the email in the
    page HTML.

## SEO and AI discoverability

| File | Purpose |
|---|---|
| `src/app/layout.tsx` | Metadata (canonical, Open Graph, Twitter card) and JSON-LD graph: WebSite, ProfilePage, Person, Untitled Kingdom |
| `src/app/opengraph-image.tsx` | Generated social share image |
| `src/app/sitemap.ts` | `/sitemap.xml` |
| `src/app/robots.ts` | `/robots.txt`; explicitly allows AI crawlers |
| `src/app/llms.txt/route.ts` | `/llms.txt`: Markdown summary for AI tools, built at deploy time |

Google Search Console and Bing Webmaster Tools are set up for the
`piotrzajac.eu` domain with the sitemap submitted.

## Decisions

- **No embedded X timeline.** X's profile timeline widget is rate-limited for
  logged-out visitors and relies on third-party cookies, so it mostly rendered
  empty. The site links to the X profile instead.
- **No Vercel Web Analytics.** It is usage-billed on the Pro team; Cloudflare
  analytics is free and already available through the proxy.
