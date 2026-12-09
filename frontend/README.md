# Frontend (Next.js 16, React 19, Tailwind 4)

The public website and the admin area. The look follows the FXVibe inspiration (forest green, emerald accent, sage panels).
Data comes from the FastAPI backend in `../backend` (brokers, bonuses, news, markets, accounts, leads); the academy text lives in
`src/content/academy`.

The full description of the project (what each file does, how to run it, what still needs your content) is in
`../WEBSITE_GUIDE.md`. For everyday use, double-click `start-site.bat` in the project folder: it starts the database,
the backend and this website together.

## Run only this part by hand

1. Install Node.js LTS from https://nodejs.org.
2. In this `frontend` folder run `npm install` (first time only), then `npm run dev`.
3. Open http://localhost:3000. Pages that need data show a friendly message until the backend is running on port 8000.

Before sharing the site, run `npm run typecheck`, `npm run lint` and `npm run build`; all three should finish without errors.
Live charts and price panels load from TradingView, so they need an internet connection.

## What still needs your real content

| What | Where |
|---|---|
| Site name and tagline (currently "YourBrand"), contact email | `src/lib/site-config.ts` |
| Logo mark | `src/components/logo.tsx` |
| Real brokers, referral links and bonuses (the database starts with three clearly labelled sample brokers and offers) | log in as an administrator and use `/admin` |
| Academy lessons and quizzes | `src/content/academy/*.ts` |
| "What can you trade?" cards | `src/data/learn.ts` |
| Telegram, WhatsApp, Instagram, TikTok, YouTube links (hidden while empty) | `src/config/channels.ts` |
| Real domain for the sitemap and share tags | set `NEXT_PUBLIC_SITE_URL` before `npm run build` (the build stops if it is missing or a test address; `npm run build:local` skips the rule for a test on your own computer) |
| Colours | the `@theme` block at the top of `src/app/globals.css` |
| Photos | `public/images/` |

Anything still using sample data shows a "Sample data" badge. Do not publish broker figures or bonus terms until they are
verified on the provider's own site and the sample flag is switched off.
