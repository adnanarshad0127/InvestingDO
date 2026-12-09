# Investing Do - Project Guide

> **The one document about this project.** Give it to a person or an AI agent and they can understand what the website is, how it is built, which file does what, where its data comes from and what still needs the owner.
> **Last checked against the code: 2026-10-21.** File paths, routes, endpoints and settings below were checked against the project folder on that date. Everything was built, type-checked, linted and click-tested in a Linux test environment with the outside internet switched off. The Windows `.bat` scripts, the live data providers and the TradingView widgets could **not** be run there, so check those first on your own computer (section 14). If you change the site, update this file.

**Contents:** 0 Rules for agents · 1 What this website is · 2 State today · 3 Architecture · 4 Run it · 5 Folder map · 6 "Which file do I edit to...?" · 7 Pages · 8 Data sources and APIs · 9 Accounts and access · 10 Brokers, referral links, leads · 11 SEO · 12 Design and branding · 13 Banners · 14 Testing · 15 Open items and roadmap · 16 Not built, on purpose · 17 Names that still need updating · 18 Your partner brokers and referral links

---

## 0. Rules for an agent working on this project

1. **Secrets.** Never open, print, copy, commit or edit `backend/.env` or `backend/.auth_secret`. They hold API keys and the login-signing secret, and the owner manages them. Variable *names* are in `backend/.env.example`; never put a key into code, docs or chat.
2. **Never run `docker compose down -v`** (or delete the Docker volume `site_pgdata`). It erases the database: members, leads, click history and every referral link. `stop-site.bat` is safe; it never deletes data.
3. **This is not the Next.js you remember.** The site uses Next.js 16 and React 19. `frontend/AGENTS.md` says to read the matching guide in `frontend/node_modules/next/dist/docs/` before writing framework code (for example `proxy.ts` replaces `middleware.ts`; `params` and `searchParams` are Promises; `revalidateTag` takes a second argument).
4. **Do not call market or news providers from page code.** Pages read stored snapshots through the backend. Only the background jobs talk to providers (keeps free plans alive; see section 8).
5. **Do not rename the login cookie (`site_session`) or the JWT issuer (`broker-site`)** without changing both sides (section 17). Renaming them signs every member out.
6. **Referral links belong in the database, not in code.** They are set at `/admin/brokers`. Every "Apply" button goes through `/go/<slug>` so clicks are counted (section 10).
7. **Never invent facts** about a real broker: regulators, spreads, deposits, bonus terms, ratings, dates, reviewer names. Real, sourced content only. Anything unverified must carry the "Sample data" flag (section 10) and be replaced before launch.
8. **Check your work:** `cd frontend && npx tsc --noEmit && npx eslint src && npm run build`, and `run-tests.bat` (backend tests, type check, lint and the colour-contrast check). All are clean on the date above.
9. **Keep this file true.** If a change makes a section wrong, fix the section. Code comments point to sections 13, 14, 17 and 18 of this file, so keep those numbers.
10. **Nothing from `_laptop-only/` goes to GitHub or the host** (section 5). Do not move the `.bat` files or `referral-links.csv` out of the project folder: the scripts find each other and the CSV there.

---

## 1. What this website is

**Investing Do** (name set 9 Dec 2026, section 17) is a dark-green, premium, data-focused website with three jobs. The look follows the FXVibe forex template (forest-green hero panels, emerald accent, pale sage cards, rounded corners, big friendly headings).

| Job | What the visitor gets | Pages |
|---|---|---|
| **Education** | A free 5-chapter trading course with quizzes, calculators and progress saved in the browser, plus a "What can you trade?" guide; **and the 12-module Trading Academy**: short slide decks with diagrams, live tools and a 3-question checkpoint per module (modules 1-3 written, 4-12 planned) | `/learn`, `/learn/<chapter>`, `/academy`, `/academy/<module>` |
| **Broker comparison (the business)** | A directory of brokers with fees, spreads, regulation, deposits and platforms; full reviews; side-by-side comparison of any two; "Apply" buttons that go through the owner's referral links | `/brokers`, `/brokers/<broker>`, `/brokers/compare`, `/brokers/compare/<a>-vs-<b>` |
| **Bonuses** | A board of sign-up bonuses and promotions with the terms shown up front, expiry and "last verified" dates | `/bonuses` |
| *Support jobs* | Market boards and news (traffic and trust), an agent lead form (human follow-up), member accounts, an admin area | `/stocks`, `/etfs`, `/futures`, `/currencies`, `/crypto`, `/news`, `/analysis`, `/agent`, `/login`, `/signup`, `/admin/*` |

**Audience:** retail traders choosing a broker. **Tone:** plain, factual, risk-aware. The affiliate disclosure and CFD risk warning appear in the footer and on `/disclosure`, `/about`, `/terms` and `/privacy`.

**Phases**

1. *Finish the website* - done (section 2).
2. *Make it yours* - site name, logo, real brokers, referral links and bonuses via `/admin`, contact details, legal review (sections 15, 17, 18).
3. *Grow* - leads from `/agent`, `?ref=` / `?utm_source=` tracking on sign-ups and leads, social channels, optional ad banners.

---

## 2. State today (2026-10-21)

**Working**
- All pages in section 7: home, broker directory, reviews, comparison (any two brokers), bonus board, 5-chapter course, the 12-module academy path, market boards, news, members-only analysis, About, Contact, Terms, Privacy, Disclosure, sign-up/log-in, admin area, friendly error and not-found pages.
- Member accounts (sign up, log in, log out), a members-only page (`/analysis`), an admin area: brokers (with referral links and click counts), bonuses, agent requests (leads) and members, each with CSV export where personal data is involved.
- Click-counting redirect `/go/<broker>` (bots ignored, no personal data stored).
- Agent lead form `/agent` saved to the database, with optional hand-off to a Google Sheet.
- SEO layer: titles, descriptions, canonicals, Open Graph, sitemap, robots, structured data (section 11).
- 107 backend tests, clean type-check, clean lint, clean colour-contrast check (`npm run check:contrast`, 57 pairs), clean production build (the academy adds `/academy` and `/academy/m1` to `m3`).
- **Market pages rebuilt chart-first (21 Oct 2026):** dark market pages (`/stocks`, `/etfs`, `/futures`, `/currencies`, and the new `/crypto`), one-month trend lines, coloured move bars, volume bars and 52-week gauges instead of plain number tables (sections 7 and 12).
- **Page-specific tickers and one-month heat maps (21 Oct 2026):** the one price strip that used to sit under the header on every page is gone. Now `/currencies` has a strip of fiat pairs only, `/stocks` one of the big US indices and heavily traded shares, and `/crypto` one of the top coins. The S&P 500 heat map (`/stocks`), the new ETF heat map (`/etfs`) and the new crypto heat map (`/crypto`) all colour tiles by the **last month's** % change and sit in full-width boxes at least 500px tall. `/crypto` also has TradingView's Cryptocurrency Market table (ranked by market cap). The heat maps now show even when the site's own price data is unavailable.
- **Homepage: new market sections added to the original page (21 Oct 2026):** `/` keeps every original section (slider, services, stats, about, 3-step process, broker comparison panel, live markets, asset classes, reasons, articles, latest news) and adds two things: a **broker logo strip** (it first sat right under the header; since 22 Oct it sits directly under the hero slider), and three **market sections** placed between the broker comparison panel and the "Live markets" section: **A. Currencies** (text, a tall picture, then a strip of the seven major pairs directly under the picture), **B. Stocks and sectors** (text, a picture, the one-month S&P 500 sector heat map, then a strip of the S&P 500, Nasdaq 100 and blue chips under it) and **C. Crypto** (text, a picture, then a strip of the six biggest coins). The three pictures come from your `Pictures` folder (section 12). An earlier version of this change wrongly removed the old sections; they were put back the same afternoon. The **hero slider now has five slides** (learn, compare brokers, bonuses, live markets, crypto), each with one of your five pictures, and **moves on by itself every 2.5 seconds** (3.5 until 22 Oct).
- **Trading Academy added (21 Oct 2026):** `/academy` is a 12-module roadmap in three phases (Foundations, Analytical Frameworks, Execution and Risk) with a progress bar, a "resume where you left off" button and soft-locked phases (the reader can open a locked phase with "I already know this"). Modules 1-3 are written as 6-slide decks (one idea per slide, a diagram, a live tool or chart, a short "Try this" nudge) plus a 3-question checkpoint (2 of 3 passes). Progress is saved in the browser only (section 7). Modules 4-12 show as "Coming soon".
- **Real broker logos (22 Oct 2026):** all 16 brokers now show their own logo (the files from your `Logos` folder, copied to `frontend/public/images/brokers/`, one per broker) on the broker cards, review pages, comparison tables and the homepage ribbon. Wide logos stay wide and square icons stay square; nothing is stretched or recoloured. The last five (PrimeXBT, Vida Markets, BisMarkets, Xellion, GTC FX) were added on 2 Nov 2026 from files gathered by another agent (see section 10). Vida's and Xellion's own wordmarks are white, so each sits on its own dark badge (like FXTM); GTC's file was WebP inside a `.png` name and was saved as a real PNG; PrimeXBT's wordmark was pinned to black. The two-letter badge is now only a stand-in for brokers you add later (section 12).
- **Brand logo and heading effects (22 Oct 2026):** the header and footer now show the Investing Do logo (the candle-and-D artwork supplied by your designer in the `investing-do-candle-d` folder, copied to `frontend/public/images/logo/`). The header uses the dark-green file, the footer the white file, drawn `h-8` on phones and `h-10` from the md breakpoint with `alt="Investing Do Candle Logo"`. If the file cannot load, the name appears as live text of the same height. A soft light sweep crosses the logo's lettering every few seconds. Key words in the main headings (home page, Currencies, Stocks, Crypto hero) have a slow green gradient sweep. Both effects are plain CSS (section 12), turn off for visitors who ask for reduced motion, and cause no layout shift. **The effect style is a default chosen by Claude: no reference image or description was supplied.**
- Mobile layout checked at phone width on every public page (no sideways scrolling).

**Placeholders and things only the owner can supply**
- **Site name and tagline:** the name is now "Investing Do" in `lib/site-config.ts` (set 9 Dec 2026 from the logo and your handles; change `SITE_NAME_PARTS` there if the public spelling differs, section 17). The tagline "Learn to trade. Compare brokers. Claim better deals." is still a placeholder.
- **Real domain:** set `NEXT_PUBLIC_SITE_URL` before the production build.
- **Brokers, referral links, bonuses:** the database starts with **three fictional brokers** (Sample Broker A, B, C) and three fictional offers, flagged as sample data. `import-brokers.bat` then loads **16 real brokers and 31 offers** (section 10; 12 brokers and 24 offers from 20-23 Oct 2026, plus 4 brokers and 7 offers added on 2 Nov 2026) and hides the samples. The broker figures came from two public review sites and are **not yet verified**; the offers were read from each broker's own website on 23 Oct 2026 (`import-bonuses.bat` refreshes them). Brokers carry **no ratings and no referral links**, and nobody is marked as a partner. Add your own links and check the facts at `/admin` before you promote them.
- **Four brokers and seven offers added (2 Nov 2026):** Vida Markets, BisMarkets, Xellion and GTC FX are now in `real_brokers.py` (16 brokers in all), with seven new offers in `real_bonuses.py` (31 in all, 30 showing today because MH Markets' Grand Prix competition ended on 30 Oct and hides itself). Run `import-brokers.bat` once to load them (it now also refreshes MH Markets' and ACY's welcome lines), then `set-referral-links.bat` once to save your seven links (`referral-links.csv`, next to the .bat files, is already filled in; it is git-ignored so the links never reach the code). Details and the things to confirm are in the "Added on 2 Nov 2026" block in section 10.
- **Contact email:** `CONTACT_EMAIL` in `lib/site-config.ts` is empty (hidden while empty).
- **Social and chat links:** every entry of `CHANNEL_URLS` in `config/channels.ts` is empty (hidden while empty). Set WhatsApp to show the floating "Chat with an agent" button.
- **Leads Google Sheet:** built and tested, off until `LEADS_SHEET_WEBHOOK_URL` and `LEADS_SHEET_SECRET` are set (section 10).
- **API keys:** news and prices need real keys in `backend/.env` (Finnhub, NewsData.io, Twelve Data). Without them the site still runs: news shows an empty state, stock quotes fall back to Yahoo, the forex strip stays still.
- **Legal text:** Terms, Privacy, About and Disclosure are sensible starter text, **not legal advice**. Have a qualified person review them for your country before launch.
- **Agent page wording:** the "what happens next" steps and "no cost to talk" statement on `/agent` describe a typical process. Confirm they match how your agent really works.
- **Advertising (3 Nov 2026):** ad strips on the home, brokers, bonuses, news, academy, compare and market pages; a 300x250 slider on each partner broker's review page; tall side ads in the margins beside the light parts of the home, broker, bonus and news pages on wide screens; and pop-up ads (slide-in card, phone bottom bar, exit window). All for Vida Markets, PrimeXBT and Xellion (section 13).
- **News replaced with the FX Advisor Pro version (9 Dec 2026):** the news feature was ported from the FX Advisor Pro site (the version that stores stories in `cached_data`). Backend: `news_service.py`, `routes/news.py` and `market/mentions.py` are copies (only import paths changed); `market/news_clients.py` holds the Finnhub/NewsData news clients beside the existing `clients.py`, which the market boards still use; `cache_service.py` gained key-only helpers (`read_snapshot`, `set_cached`, `get_cached`); one `refresh_news` job replaces the two old news jobs and a start-up warm-up fills an empty store. No new migration was needed (`cached_data` already existed). Frontend: `/news` is Top Stories, Markets tabs and Corporate Activity (your banner strip and side ads are kept); the home page's latest-headlines block is the new `HomeNewsFeed` (5 Forex stories with pictures); the old `news-list.tsx` is gone. `/news` is `noindex` and out of the sitemap (before, it was indexed). Without keys the pages show an empty-state message and the API answers 503. 63 news tests were copied from the other site; the backend suite is now 163 tests, run on SQLite and on Postgres. Backup of the files before this change: `_out/backup-2026-12-09-news-port` on your PC.
- **Chapter dates and named author / reviewer:** not set. Add them when real (the broker `reviewer_name` and `reviewed_on` fields exist in the admin form).

---

## 3. Architecture

```
 Browser
   |   pages (HTML)                         /api-proxy/*   and   /go/<slug>
   v                                              |
 Next.js 16 (frontend, port 3000) ----------------+--(rewrites in next.config.ts)--+
   |  server components fetch                                                      |
   |  http://127.0.0.1:8000/api/...                                                v
   +--------------------------------------------------------> FastAPI backend (port 8000)
                                                                  |         |        |
       TradingView free embed widgets                             |         |        +--> background jobs (APScheduler)
       (run in the visitor's browser,                             |         |              fetch providers, store snapshots
        not through our servers)                                  |         v
                                                                  |   PostgreSQL 16 (Docker, port 5432)
                                                                  |   or a single SQLite file when Docker is missing
                                                                  v
                                       Finnhub - NewsData.io - Yahoo Finance - Twelve Data - Frankfurter
```

- **Pages read, jobs write.** A page request never waits for a data provider. Background jobs store snapshots in the `cached_data` table and pages read the latest copy.
- **Accounts go through the website.** Browser calls to the API use `/api-proxy/...`, which Next.js forwards to `http://127.0.0.1:8000/api/...`. The login cookie therefore belongs to the website's own address and works the same on localhost and the live domain with no extra CORS or cookie-domain settings. (`localhost` is mapped to `127.0.0.1` because Windows can resolve `localhost` to IPv6 and fail.)
- **Cached broker and bonus data.** Server-side fetches are cached (brokers 1 hour, bonuses 5 minutes, news 5 minutes, market boards 30 seconds). Saving in `/admin` calls `POST /admin/revalidate` (a Next.js route, admins only) which clears the `brokers` and `bonuses` tags, so public pages update at once.
- **If the API is down,** list pages show a friendly "data unavailable" message and other pages show `app/error.tsx` with a "Try again" button.

**Stack**

| Layer | Technology |
|---|---|
| Frontend | Next.js 16.4 (App Router, Turbopack), React 19.3, TypeScript, Tailwind CSS 4.3 (no `tailwind.config`; tokens live in `globals.css`), framer-motion 14, lucide-react, embla-carousel. Fonts: Manrope (headings) and Inter (body) via `@fontsource-variable`, so no Google request. |
| Backend | Python, FastAPI 0.115, SQLModel 0.0.22, SQLAlchemy 2 (async), asyncpg / aiosqlite, Alembic 1.14, APScheduler 3, httpx, numpy, argon2-cffi (passwords), PyJWT (login tokens) |
| Database | PostgreSQL 16 (the `pgvector/pgvector:pg16` image in `docker-compose.yml`; development credentials only). Without Docker the launcher falls back to SQLite in `backend\site.db`. The pgvector extension is **not** used by any table. |
| Charts and widgets | TradingView free embed widgets through one wrapper, `components/tradingview-widget.tsx` |
| Package managers | npm (frontend), pip with `backend/requirements.txt` (backend, Python 3.10+; the launcher asks for 3.12+; the Docker image uses 3.12) |

---

## 4. Run it

### On Windows: double-click the `.bat` files in the project folder

Needs **Python 3.12+** (tick "Add python.exe to PATH") and **Node.js LTS**. Docker Desktop is optional (recommended).

| File | Use |
|---|---|
| `start-site.bat` | First run: creates the Python environment, installs packages, creates `backend\.env` from the example, starts the database (Docker, or SQLite when Docker is missing), creates the tables, adds the sample content if the site is empty, runs `npm install`, then opens two windows ("Site backend" on port 8000 and "Site website" on port 3000) and your browser. |
| `stop-site.bat` | Stops the site's own Python and Node programs (found by project folder, because Windows 11 hides the black windows' titles), clears the website's saved copy of the broker list and of resized pictures (otherwise a replaced image can keep showing the old one for about 4 hours) so the next start shows current data, and leaves the database and your data untouched. An empty black window may stay open: just close it. |
| `restart-site.bat` | Stop, then start. Use after changing backend code or `.env`. |
| `import-bonuses.bat` | Stops the site (which also clears the website's saved copy of the offers), adds or refreshes the 31 broker offers read from the brokers' own sites (section 10) and starts the site again. Safe to run again: it never changes the order you set, anything you hid in `/admin/bonuses`, your referral links or your own text, and deletes nothing. Run `import-brokers.bat` first on a new site. |
| `import-brokers.bat` | Stops the site (which also clears the website's saved copy of the broker list), adds the 16 real brokers and their offers (section 10), then also refreshes the offers and the welcome lines you have not edited yourself (since 2 Nov 2026 it runs the offer refresh as a second step, so one double-click is enough), hides the 3 samples and starts the site again. Safe to run again: it never changes your referral links, partner flags, order or logos, and deletes nothing. Add `--update` to refresh the facts of brokers it added earlier (run it from a terminal), or `--keep-samples` to leave the samples visible. |
| `make-admin.bat` | Asks for an email and makes that existing member an administrator (they must have signed up first). |
| `export-leads.bat` | Writes `exports\leads-export.csv` (agent-form leads; opens correctly in Excel). Personal data: git-ignored, do not share. |
| `sync-leads-sheet.bat` | Sends every lead in the database to the agent's Google Sheet. Safe to run again: leads already in the Sheet are skipped. |
| `check-market-data.bat` | One small call to each data provider to confirm the keys in `.env` work (prints OK / FAIL / SKIP, never the keys). |
| `check-news.bat` | Diagnoses the news pipeline: which keys are set (never shows them), which provider feeds each news category, one live refresh, and how many stories (and pictures) are stored per category. |
| `run-tests.bat` | Backend tests (throw-away database; real data is never touched), then the website type-check, lint and the colour-contrast check (`npm run check:contrast`, every text and background pair must reach 4.5:1). Passes only if all four are clean. |
| `set-referral-links.bat` | Loads all your referral links in one go. First double-click creates `referral-links.csv` (one row per real broker: `slug`, `name`, `affiliate_ib_link`) and stops. Fill in the link column, save as CSV, double-click again. It stops the site, upgrades the database, saves the links and starts the site. Never replaces a saved link unless you run it as `set-referral-links.bat replace`. Only `https://` links are accepted. The file is git-ignored. |
| `_env.bat` | Shared settings used by the others (not for double-clicking). Chooses Docker or SQLite. |

Open **http://localhost:3000** for the site, **http://localhost:3000/admin** for the admin area (after `make-admin.bat`) and **http://127.0.0.1:8000/docs** for the interactive API docs.

### By hand (any OS)

```bash
# 1. Database (Docker). Skip to use SQLite: set DATABASE_URL=sqlite+aiosqlite:///./site.db
docker compose up -d db

# 2. Backend
cd backend
python -m venv .venv
.venv/Scripts/python -m pip install -r requirements.txt     # macOS/Linux: .venv/bin/python
cp .env.example .env                                         # Windows: copy .env.example .env
.venv/Scripts/python -m alembic upgrade head
.venv/Scripts/python -m app.db.seed
.venv/Scripts/python -m uvicorn app.main:app --host 127.0.0.1 --port 8000

# 3. Frontend (new terminal)
cd frontend
npm install
npm run dev
```

### Backend settings (`backend/.env`; names only)

| Variable | Purpose | Default |
|---|---|---|
| `DATABASE_URL` | Database connection (`postgres://` and `postgresql://` are converted automatically) | the Docker dev database |
| `ENVIRONMENT`, `AUTH_SECRET`, `SESSION_DAYS`, `COOKIE_SECURE` | Login system. `ENVIRONMENT=production` makes `AUTH_SECRET` mandatory and turns on Secure cookies. In development the secret is generated into `backend/.auth_secret`. | `development`, auto, 7, auto |
| `CORS_ORIGINS`, `BACKEND_PORT` | Allowed browser origins; port | `http://localhost:3000,http://127.0.0.1:3000`, 8000 |
| `MARKET_DATA_ENABLED` | Master switch for every quote/news background job (`false` = no outside calls) | `true` |
| `FINNHUB_API_KEY` | Stock/ETF quotes, earnings, and the General, Forex, Crypto and Mergers news | empty (Yahoo fallback; news empty unless `NEWSDATA_API_KEY` is set) |
| `NEWSDATA_API_KEY` | Gold and Stocks news; also stands in for General and Forex news while there is no Finnhub key | empty |
| `MARKET_DATA_PROVIDER`, `MARKET_DATA_API_KEY` | Twelve Data forex prices for the live ticker | `twelvedata`, empty |
| `STOCK_QUOTE_PROVIDER` | `auto` / `finnhub` / `yahoo` | `auto` |
| `MARKET_REFRESH_MINUTES`, `NEWS_REFRESH_MINUTES`, `NEWSDATA_REFRESH_MINUTES`, `FOREX_POLL_MINUTES`, `FINNHUB_CALLS_PER_MINUTE` | Refresh cadence and rate-limit budget | 5, 30, 60, 15, 50 |
| `NEWS_ENRICH_IMAGES`, `NEWS_MIN_WITH_IMAGES` | Look up article pictures; minimum articles with a picture | `true`, 6 |
| `ANTHROPIC_API_KEY`, `ANTHROPIC_MODEL`, `SENTIMENT_ENABLED` | Optional news-sentiment scoring. **Off by default; costs real credits once on.** | off |
| `VOYAGE_API_KEY` | Reserved; unused | empty |
| `SCRAPER_API_KEY` | Shared secret for an external bonus/Trustpilot scraper (empty = the two `/sync` endpoints are off) | empty |
| `LEADS_SHEET_WEBHOOK_URL`, `LEADS_SHEET_SECRET` | The agent's Google Sheet webhook and shared secret. Both empty = off. | empty |

**Frontend variables** (baked in at build time): `NEXT_PUBLIC_SITE_URL` - the site's real https address, used for canonical links, the sitemap, social cards and structured data (default `http://localhost:3000`); `NEXT_PUBLIC_API_BASE_URL` - where the backend lives (default `http://127.0.0.1:8000`). Changing either needs a rebuild.

### Deploying (checklist)

| Piece | What to do |
|---|---|
| Database | A managed Postgres (any 14+; pgvector is not needed). Its URL goes into `DATABASE_URL`. |
| Backend | Build context is `backend/` (`backend/Dockerfile`, Python 3.12). `entrypoint.sh` runs `alembic upgrade head`, then `python -m app.db.seed`, then Uvicorn on `$PORT`. Set variables in the host's dashboard, never in files. |
| Backend variables | `ENVIRONMENT=production`, a long random `AUTH_SECRET`, `CORS_ORIGINS` = the website's real address, `DATABASE_URL`, the data keys. |
| Frontend | `npm run build`, then `npm start`. Set `NEXT_PUBLIC_API_BASE_URL` and `NEXT_PUBLIC_SITE_URL` **before the build**. |
| Before going live | Replace the sample brokers and bonuses (they come back only if the tables are empty, never over real data), review the legal pages, set the contact email, check each data provider's terms (section 8), and submit `/sitemap.xml` to Google Search Console. |

---

## 5. Folder map

```
Abdullah Bhai/
|- WEBSITE_GUIDE.md          THIS FILE
|- SEO_AUDIT.md              the SEO report (what changed, checks, decisions for the owner)
|- banner-placement-guide.md where and how to place ads (section 13)
|- README.md  .gitignore     quick start; what git must never upload
|- docker-compose.yml        Postgres only (named volume site_pgdata; never "down -v")
|- *.bat                     Windows helper scripts (section 4); they stay in this folder on purpose
|- referral-links.csv        your referral links (git-ignored; read by set-referral-links.bat)
|- exports/                  CSV exports (created on demand, git-ignored)
|- backend/                  FastAPI app (below)
|- frontend/                 Next.js app (below)
|- _laptop-only/             rough working files for your laptop only; never uploaded (below)
```

**`_laptop-only/` (since 9 Dec 2026).** Everything that is source material or history, not part of the running site, lives here: `Banners/` (banner drawings and their `build.py` scripts), `Logos/` (broker logo source files), `Pictures/` (source photos), `investing-do-candle-d/` (the designer's logo files), `website theme/` (template screenshots), `new-issues-ss/` (issue screenshots), `_out/` (a backup folder for every change, plus staging copies) and `research/` (`broker-info.md`, `old-guide-template.md`). It is in `.gitignore`, so it never reaches GitHub or the host. Older mentions of these names elsewhere in this guide (for example `_out/backup-...`) mean the copies inside it. Keep `Banners/` and `Logos/` side by side: each `Banners/*/build.py` looks for `Logos` next to `Banners`. The pictures and logos the site actually shows were already copied into `frontend/public/images/`.

### Backend (`backend/`)

```
backend/
|- app/main.py               FastAPI app: CORS, startup/shutdown, mounts all routers under /api, plus /ws
|- app/api/deps.py           who is calling? get_current_user_optional / require_user / require_admin
|- app/api/schemas.py        request/response shapes     serializers.py   database row -> public shape
|- app/api/routes/           one file per endpoint group
|    auth.py - brokers.py - go.py - leads.py - bonuses.py - trustpilot.py - news.py - market.py
|    correlation.py - sentiment.py - health.py
|    admin.py (members, leads) - admin_brokers.py - admin_bonuses.py
|- app/api/ws/ticker.py      WebSocket /ws/ticker: live forex prices
|- app/core/config.py        all settings (reads .env)    security.py (cookie, JWT, passwords)    rate_limit.py
|- app/db/session.py         engine/session    seed.py + seed_data.py   the three sample brokers and offers
|                            real_brokers.py   the 16 real brokers (original wording, facts only)
|                            real_bonuses.py   the 31 offers (public ones read from the brokers' own sites, with source link and checked date; partner offers labelled as such)
|- app/models/               SQLModel tables (section 8.4)
|- app/services/
|    broker_links.py         link validation, where a click goes, bot detection
|    lead_sheet.py           copies each new lead to the agent's Google Sheet
|    lead_export.py          builds the leads CSV (guards against spreadsheet formula injection)
|    user_export.py          CSV export of members
|    cache_service.py        get/set snapshots in the cached_data table (by session, or by key only for the news)
|    news_service.py         news: fetch per category, clean text, add pictures, keep a week of stories in cached_data (key news:<category>), serve them; ported from FX Advisor Pro
|    scheduler.py            APScheduler jobs
|    sentiment_service.py    optional Anthropic news-sentiment pipeline (off)
|    correlation.py          currency-pair correlation from Frankfurter rates
|    market/                 clients.py, refresh.py, views.py, universe.py, hours.py, limiter.py, ticker.py
|- app/scripts/              import_brokers, make_admin, export_leads, sync_leads_sheet, check_market_data, check_news (run by the .bat files)
|- alembic/versions/         database migrations (0001_initial_tables.py; never edit applied ones, add new ones)
|- tests/                    100 pytest tests + fake_providers.py (no real network calls)
|- integrations/google-sheet/leads-sheet.gs   the script to paste into the agent's Google Sheet
|- Dockerfile, entrypoint.sh, requirements.txt, pytest.ini, .env.example
```

### Frontend (`frontend/`)

```
frontend/
|- package.json  next.config.ts  eslint.config.mjs  tsconfig.json  AGENTS.md  README.md
|- public/images/            photos used by the pages (served as /images/...)
+- src/
    |- proxy.ts              members-only redirect: no login cookie -> /login?next=...
    |- app/                  pages + layout.tsx, globals.css, error.tsx, not-found.tsx, robots.ts, sitemap.ts, icon/apple-icon/opengraph-image
    |- components/           shared UI (below)
    |- config/               access.ts   banners.ts   channels.ts   surface.ts (the off-white hex for TradingView widgets)
    |- content/academy/      the 5 chapters as typed data: basics, markets, charts, risk, brokers (+ types, index)
    |- content/academy/modules/   the 12-module Trading Academy: index.ts (roadmap, phases, pass mark, which modules are written), types.ts (the slide shape), m1.ts m2.ts m3.ts (written modules)
    |- data/learn.ts         "What can you trade?" asset-class text
    +- lib/                  data access, helpers and SEO (below)
```

**`src/components/` by use**

| Area | Files |
|---|---|
| Page shell | `site-header.tsx`, `user-menu.tsx`, `site-footer.tsx`, `logo.tsx` (logo with fallback and light sweep), `fx-text.tsx` (`<Accent>` the highlighted words in headings, `<Kinetic>` the weight-shifting labels), `flash-value.tsx` (price flash), `auto-refresh.tsx` (re-reads a page's data every minute), `page-hero.tsx`, `section-heading.tsx`, `reveal.tsx`, `button-link.tsx`, `market/market-ticker.tsx` (the scrolling price strip each market page draws for itself; `TickerKind` = `currencies`, `stocks` or `crypto`), `forex-ticker.tsx` (the old live pair strip from the backend WebSocket; no page uses it any more), `agent-chat-button.tsx`, `social-channels.tsx`, `channel-icons.tsx` |
| Home page (original sections plus new market sections, 21 Oct 2026) | `app/page.tsx` plus `broker-ribbon.tsx` (the moving broker strip), `hub-image.tsx` (a picture that falls back to a placeholder), `market/market-ticker.tsx` (`MarketTickerBar`, the strip under each picture) and `config/home-images.ts` (which picture goes where) |
| Original home sections (all still on the page) | `hero-slider.tsx`, `about-split.tsx`, `service-cards.tsx`, `stats-bento.tsx`, `reasons-carousel.tsx`, `process-flow.tsx`, `asset-accordion.tsx`, `article-cards.tsx`, `market-section.tsx`, `candle-backdrop.tsx`, `growth-illustration.tsx` |
| Brokers and bonuses | `broker-card.tsx`, `broker-directory.tsx` (filters), `broker-picker.tsx`, `compare-panel.tsx`, `broker-logo.tsx`, `apply-button.tsx`, `how-we-rank-brokers.tsx`, `scam-warning-signs.tsx`, `bonus-board.tsx` (filters and the list), `bonus-row.tsx` (one offer as a slim row that opens to show every condition; also used on the review pages), `sample-badge.tsx`, `faq-list.tsx` |
| Academy (5-chapter course) | `academy/{lesson-blocks,quiz,calculators,progress}.tsx` |
| Academy path (12 modules) | `academy/path/`: `module-viewer.tsx` (the slide deck: arrows, swipe, progress, focus), `checkpoint.tsx` (3-question check), `path-tracker.tsx` (roadmap timeline, soft locks, resume button), `path-progress.ts` (browser storage, key `academy-path-v1`), `art/` (the SVG diagrams and module covers, drawn in code), `widgets/` (the order book, the candle builder and the slot that picks which tool or live chart a slide shows) |
| Market and news | `market/{market-ui,tv-panels,sparkline,correlation-tool}.tsx`, `tradingview-widget.tsx`, news: `news-card`, `news-list-grid`, `news-thumbnail`, `news-empty-state`, `markets-news-tabs`, `home-news-feed`, `news-grid`, `time-ago` |
| Forms and accounts | `agent-request-form.tsx`, `contact-composer.tsx`, `auth/{auth-form,auth-shell,password-field}.tsx` |
| Admin | `admin/{admin-nav,broker-admin-table,broker-form,bonus-manager,form-bits}.tsx` |
| Other | `banner-slot.tsx`, `ad-carousel.tsx` (section 13), `json-ld.tsx` (section 11), `prose-section.tsx` |

**`src/lib/` by use**

| File | Use |
|---|---|
| `api.ts` | Server-side backend client: types (`Broker`, `Bonus`, `NewsArticle`, admin types), cached fetchers (`getBrokers`, `getBroker`, `getBonuses`, `getNewsFeed` / `getNews` (never throw), market boards) and the `*Safe` variants that turn an API error into a friendly message |
| `client-api.ts`, `admin-client.ts`, `admin-api.ts` | Browser-side calls through `/api-proxy`; admin calls |
| `auth.ts`, `use-auth.ts`, `auth-server.ts` | Account calls, the auth hook, `getServerUser` / `requireMember` / `requireAdmin` |
| `broker-links.ts` | `getRegisterUrl(broker, source)` returns `/go/<slug>?src=<source>` and `BROKER_LINK_REL` is the link `rel` value; always use them for a new button |
| `broker-format.ts`, `broker-faq.ts`, `broker-schema.ts` | Number/label formatting (`leverageHeadline`, `overviewRows` with the "Details last checked" row), FAQ templates, structured data for broker pages |
| `config/broker-logos.ts` | Which logo file belongs to which broker (by slug) and each file's real pixel size, so a logo is drawn at its true shape. `resolveBrokerLogo()` picks the logo saved in `/admin/brokers` first, then this list, then the stand-in badge. Also holds `BROKER_NAMEMARKS`: the company name written beside the four icon-only logos (BlackBull, Blueberry, Exness, Pepperstone) in the homepage strip. Used by `broker-logo.tsx` and `broker-ribbon.tsx` |
| `config/logo.ts` | The brand logo: which file is used on light and on dark backgrounds, its shape (for reserved space), the alt text and the words shown if the file fails. Used by `components/logo.tsx` |
| `broker-logo-style.ts` | Stand-in logo for a broker with no logo file: a two-letter monogram (`brokerMonogram`) on one of 12 soft colours (`brokerTone`). Same result on server and browser. Used by `components/broker-logo.tsx` |
| `freshness.ts`, `format-date.ts` | `checkedStatus()` ("Not yet date-checked" / "Checked 12 Oct 2026" / stale after `DATA_STALE_AFTER_DAYS`, 60, in `site-config.ts`) and `expiryStatus()` ("Ends in 5 days"). `formatDate()` |
| `market-labels.ts` | `rankedCount(rows, key)`: how many tracked stocks a ranking is taken from (shown in the market table notes) |
| `countries.ts` | Country list and dial codes for the agent form |
| `site-config.ts` | **`SITE_NAME_PARTS`, `SITE_TAGLINE`, `SITE_DESCRIPTION`, `BASE_URL`, `CONTACT_EMAIL`, `RISK_WARNING`, `AFFILIATE_DISCLOSURE`, `NAV_LINKS`** |
| `seo.ts` | `pageMetadata`, `fitTitle`, `fitDescription`, `pageSchema`, `siteGraph`, `breadcrumbSchema` |

---

## 6. "Which file do I edit to...?"

| I want to... | Edit |
|---|---|
| Change the site name or tagline | `SITE_NAME_PARTS`, `SITE_TAGLINE` in `frontend/src/lib/site-config.ts` (the logo shows the first part green and the second part white or dark) |
| Change the logo (swap file, two-word or tagline version) | Put the new file in `frontend/public/images/logo/` and change the paths in `frontend/src/config/logo.ts`. Browser-tab icon, Apple icon and share image are separate (`app/icon.tsx`, `app/apple-icon.tsx`, `app/opengraph-image.tsx`) and still draw the old three-bar mark |
| Change which words in a heading are highlighted | Wrap them in `<Accent>…</Accent>` (from `components/fx-text.tsx`) in the page or component that holds the heading; remove the wrapper to switch it off. Speed and colours: the `.fx-accent` rules in `frontend/src/app/globals.css` |
| Make a heading fade up on load, or switch that off | Page titles (`<PageHero>`, any `SectionHeading as="h1"`) fade up by default. Turn one off with `rise={false}` on `SectionHeading`; for a hand-written `h1` add the class `fx-rise` and a delay with `style={{ "--fx-rise-delay": "80ms" }}` |
| Use gold instead of green in a highlighted heading word | `<Accent tone="gold">` (dark backgrounds only). The homepage slider sets it per slide with `tone: "gold"` in `components/hero-slider.tsx` |
| Make a live number glow green or red when it changes | Wrap it: `<FlashValue value={number} text={formattedText} />` (from `components/flash-value.tsx`). It works only for numbers our own backend supplies (`/stocks`, `/etfs`, `/futures`), never for TradingView widgets. The glow and its 400 ms fade are the `.fx-flash` rules in `globals.css` |
| Change how often the market pages re-read their prices | `everyMs` (default 60 s) on `<AutoRefresh>` inside `MarketStatus` in `components/market/market-ui.tsx`; it runs only while the tab is visible and the market is open |
| Make a button or card title get heavier on hover | Wrap the label in `<Kinetic>` (from `components/fx-text.tsx`); `from` and `to` set the weights (Inter 100-900 for buttons, Manrope 200-800 for titles; the default 700 to 850 suits buttons). `ButtonLink` and `ApplyButton` already do it |
| Make a heading's words rise out of a mask one by one, or switch that off | `SectionHeading` does it by default (`data-fx="words"`; page titles use `words-load`, which runs from first paint). For a hand-written heading add `data-fx="words"` and render the text through `splitWords(...)` from `components/fx-split.tsx`. Remove the attribute to switch it off. Page titles can be made still on a hard load with `rise={false}` on `SectionHeading`. Plain `<h2>` headings that have no `data-fx` rise out of a mask in one piece automatically (`data-fx="rise"`, set by `components/fx-scroll.tsx`); give one `data-fx="off"` to skip it |
| Make a list, card row or table cascade in | Add `data-fx="stagger"` to the parent (`ul`, `ol`, `tbody`, a grid of cards): its first 8 children rise 16 px one after another, 80 ms apart; `<hr>` children draw from the left. Other `data-fx` values: `wipe` (a line or label reveals from the left), `blur` (a paragraph sharpens in) |
| Add the sliding underline to a link, the shine to a button, the colour sweep to a card title | Classes: `fx-navlink` (header-style underline), `fx-flink` (footer link slide), `fx-shine` (light band across a button; already on `ButtonLink`, `ApplyButton` and the header button), `fx-fill` (title colour sweep on hover; goes on a `<Kinetic>` title inside a card with `data-kinetic-host`) |
| Set the real domain for canonicals, sitemap and structured data | `NEXT_PUBLIC_SITE_URL` at build time |
| Change a homepage picture | `frontend/src/config/home-images.ts` (one entry per picture), or replace the file it names in `frontend/public/images/home/` with a new one of the same shape |
| Change what the homepage strips show | `homeCurrencies`, `homeStocks` and `homeCrypto` in `TICKERS` in `frontend/src/components/market/tv-panels.tsx` |
| Change the size of the logos in the broker strip | `LOGO_HEIGHT` (56), `LOGO_PAD` (8) and `LOGO_MAX_WIDTH` (200, the widest a wordmark's box may get) at the top of `frontend/src/components/broker-ribbon.tsx`; the phone size is `--logo-scale` (0.85) on the `<section>` further down. The names beside icon-only logos scale with the height. Then update `ITEM_WIDTH_PX` (see the next row) |
| Change the speed of the broker logo strip | `SPEED_PX_PER_SECOND` at the top of `frontend/src/components/broker-ribbon.tsx` (higher is faster; 55 now). `ITEM_WIDTH_PX` there is the measured width of one broker (226) and only converts speed into the loop time; if you change the logo size, change it in proportion so the speed stays the same. The market strips are TradingView's and cannot be sped up |
| Change how long each hero slide stays | `AUTOPLAY_MS` at the top of `frontend/src/components/hero-slider.tsx` (2500 = 2.5 seconds) |
| Make a home price strip move (or stop it moving) | Add or remove symbols in `homeCurrencies`, `homeStocks` or `homeCrypto` in `components/market/tv-panels.tsx`. TradingView's tape scrolls only when its items are wider than the box, so a short list stands still; keep at least seven pairs or six coins on the homepage |
| Change colours, corners, shadows | the `@theme` block at the top of `frontend/src/app/globals.css` |
| Change the site's white (how warm or grey the off-white is) | `--color-white` in `globals.css` **and** `OFF_WHITE` in `frontend/src/config/surface.ts` (same hex in both; `npm run check:contrast` fails if they differ). Today `#f2ecde` (a warm cream, chosen on 3 Nov 2026 because the owner finds Windows Night light comfortable; `#f8f7f3` is a lighter, less warm step and pure white is `#ffffff`). The pale greens (`--color-sage`, `--color-sage-deep`, `--color-line`) were warmed with it |
| Change a page's title / description | `pageMetadata({...})` in that page's `page.tsx` |
| Add a link to the top menu | `NAV_LINKS` in `lib/site-config.ts` |
| Add a link to the footer | the link lists in `components/site-footer.tsx` |
| Add a new page | New `app/<name>/page.tsx` using `pageMetadata()` and `<JsonLd data={pageSchema(...)}>`; add its URL to `app/sitemap.ts`; link it from the menu or footer |
| Lock a page to logged-in members | Add the path to `MEMBER_ONLY_PATHS` in `config/access.ts` **and** add a `layout.tsx` that calls `requireMember()` (copy `app/analysis/layout.tsx`) |
| Make someone an administrator | `make-admin.bat` (they must have signed up first) |
| Add or edit a broker, hide a broker, set a referral link | Log in as admin, open `/admin/brokers`. No code needed |
| Add or change a broker's logo | Put the file in `frontend/public/images/brokers/`, add one line for the broker's slug in `frontend/src/config/broker-logos.ts` (file name and real width and height in pixels), restart the site. Or set the path in `/admin/brokers` > Logo file (a logo not listed in `broker-logos.ts` is drawn as a square) |
| Mark a broker as a partner (listed first, "Featured partner" badge) | `/admin/brokers`: the *Featured partner* switch in the broker's form |
| Add, edit, hide or delete a bonus | `/admin/bonuses`. No code needed |
| See how many people clicked each broker | `/admin/brokers` (today / 7 days / 30 days / total) |
| Read or export agent requests (leads) | `/admin/requests`, or `export-leads.bat` |
| Export members | `/admin/users` (Download CSV) |
| The 16 imported brokers' text and figures | `backend/app/db/real_brokers.py`, then run `import-brokers.bat --update` from a terminal (or just edit each broker at `/admin/brokers`; the script never overwrites your referral link, partner flag, order, logo or website) |
| Replace the three sample brokers and offers | Edit or delete them at `/admin`. To change the starter text itself: `backend/app/db/seed_data.py`, then `python -m app.db.seed --force` (only touches rows flagged as sample) |
| Edit an academy lesson or quiz (5-chapter course) | `frontend/src/content/academy/<chapter>.ts` |
| Edit a slide, tool or checkpoint question in the 12-module academy | `frontend/src/content/academy/modules/m<N>.ts`. Then run `npm run check:academy` (it checks title/anchor/point lengths, the "Risk:" point when leverage is mentioned, no broker names, answers in range). |
| Write the next academy module | Copy `m3.ts` to `m4.ts` (same shape, see `modules/types.ts`), add the import and put it in `MODULES` in `modules/index.ts`. The roadmap card, page, sitemap entry and "Next module" link appear on their own. Any diagram a slide needs is added in `components/academy/path/art/` and its key in `ArtKey` (`types.ts`). |
| Change which tool or live chart a slide shows | the slide's `widget` in its `m<N>.ts` (`kind` = `order-book`, `candle-builder`, `leverage`, `pip-value`, `position-size`, `risk-reward`, `tv-chart`, `tv-compare`, `tv-overview`, `tv-heatmap`, `tv-cross-rates`, `tv-stock-heatmap`, `tv-calendar`); new kinds go in `components/academy/path/widgets/index.tsx` |
| Change the academy's pass mark, phase names or roadmap titles | `PASS_MARK`, `PHASES`, `ROADMAP` in `frontend/src/content/academy/modules/index.ts` |
| Edit the "What can you trade?" cards | `frontend/src/data/learn.ts` |
| Add Telegram / WhatsApp / Instagram / TikTok / YouTube links | `CHANNEL_URLS` in `config/channels.ts` (WhatsApp as `https://wa.me/<digits only>`) |
| Set the contact email | `CONTACT_EMAIL` in `lib/site-config.ts` |
| Edit the Terms / Privacy / About / Disclosure text | the text inside `app/terms/page.tsx`, `app/privacy/page.tsx`, `app/about/page.tsx`, `app/disclosure/page.tsx` |
| Turn advertising, side ads or pop-ups on or off | `config/banners.ts` (section 13) |
| Show side ads beside another page's light section | Wrap that section in `<SideAdZone>` from `components/side-ads.tsx` (section 13) |
| Change which stocks and ETFs the market tables follow | `backend/app/services/market/universe.py` |
| Change refresh speeds or switch background jobs off | `.env` settings in section 4 (`MARKET_DATA_ENABLED=false` = no outside calls) |
| Add a backend endpoint | New file in `backend/app/api/routes/`, then register it in `backend/app/main.py` |
| Change the database | New Alembic migration in `backend/alembic/versions/` and update the model in `backend/app/models/` |

---

## 7. Pages

| Route | File | What it shows | Data | Access |
|---|---|---|---|---|
| `/` | `app/page.tsx` | Hero slider, broker logo strip (moving row of every broker we review), services, stats, about, 3-step process, broker comparison panel, then the three market sections (Currencies with a strip of the seven major pairs; Stocks and sectors with the one-month S&P 500 sector heat map and a strip of indices and blue chips; Crypto with a strip of the six biggest coins), then Live markets, asset classes, reasons, articles and latest news | brokers, news, TradingView | public |
| `/brokers` | `app/brokers/page.tsx` | Filterable directory with Featured partners first, quick-compare table, how we compare, scam warning signs, FAQ | `/api/brokers` | public |
| `/brokers/[slug]` | `app/brokers/[slug]/page.tsx` | Full review: verdict, key facts table, **current promotions for that broker (same slim offer rows, anchor `#promotions`, honest empty state)**, regulation, costs, deposits, platforms, pros/cons, red flags, FAQ, Apply button, "Sample data" badge when flagged | `/api/brokers/<slug>` | public |
| `/brokers/compare` | `app/brokers/compare/page.tsx` | Pick any two brokers | `/api/brokers` | public |
| `/brokers/compare/[pair]` | `app/brokers/compare/[pair]/page.tsx` | Side-by-side table, e.g. `/brokers/compare/sample-broker-a-vs-sample-broker-b`; reversed URLs canonicalise to alphabetical order | `/api/brokers` | public |
| `/bonuses` | `app/bonuses/page.tsx` | Offer board filterable by type and by broker; each offer is one slim row (broker logo, type, headline, the two key conditions, expiry and "Checked <date>"; about 70-95 px tall, so the 30 live offers fit in roughly 3,000 px) that opens to show the summary, every condition, a Claim offer button, a link to the review and the broker's own offer page; a note naming brokers with no offer listed; "how bonuses work" and warnings | `/api/bonuses` | public |
| `/learn` | `app/learn/page.tsx` | Roadmap of 5 chapters, "What can you trade?" | static content | public |
| `/academy` | `app/academy/page.tsx` | The 12-module roadmap as a three-phase timeline: progress bar, resume button, status chips (Not started, In progress, Done with score), soft-locked phases, "Coming soon" cards for unwritten modules | `content/academy/modules/*`, browser storage | public |
| `/academy/[module]` | `app/academy/[module]/page.tsx` | One module (`m1`, `m2`, `m3`): a slide deck (arrow keys, buttons or swipe on a phone), each slide with a title, one-line anchor, 3-4 points, a diagram, a live tool or chart and a "Try this" nudge; then a 3-question checkpoint. A plain-text version of the whole module sits under "Prefer to read?". Unknown module ids give a 404 | `content/academy/modules/*` | public |
| `/learn/[chapter]` | `app/learn/[chapter]/page.tsx` | One chapter (`basics`, `markets`, `charts`, `risk`, `brokers`): lessons, calculators, quiz, mark-as-read progress saved in the browser | `content/academy/*` | public |
| `/agent` | `app/agent/page.tsx` | "Get matched by an agent" form (name, phone, WhatsApp, Telegram, interests, consent, 18+) and social channels | `POST /api/leads` | public |
| `/about`, `/contact`, `/terms`, `/privacy`, `/disclosure` | `app/<name>/page.tsx` | About and mission, contact options with a message composer, legal and affiliate-disclosure text | static | public |
| `/stocks`, `/etfs`, `/futures` | `app/<name>/page.tsx` | (stocks only: a scrolling strip of indices and big shares) Index cards with a one-month trend line, then (stocks) a full-width one-month S&P 500 heat map or (ETFs) a one-month ETF heat map, then mover lists drawn as rows with a faint move bar, a trend line, a coloured % pill, volume bars and 52-week range gauges, then sector or asset-class bars. Every list says what it is ranked from (for example "among the 40 large US stocks tracked here, not the whole market") and "as of HH:MM UTC"; averages are labelled equal-weighted with a count beside each name. On a phone the lists drop the least important columns so the % change is never cut off | `/api/market/*`, TradingView (heat map) | public |
| `/crypto` | `app/crypto/page.tsx` | A scrolling strip of top coins, a full-width one-month crypto heat map (tile size = market cap, colour = last month's % change), then TradingView's Cryptocurrency Market table ranked by market cap (price, 24-hour volume, change; tabs for performance and technical views), a volatility warning and a link to the broker comparison. No backend data needed | TradingView | public |
| `/currencies` | `app/currencies/page.tsx` | A scrolling strip of fiat currency pairs only (no stocks or coins), then a tabbed one-month trend chart for the major pairs, a currency-strength heat map, a candlestick chart with a symbol search, and the cross-rates table (closed until opened) | TradingView | public |
| `/news` | `app/news/page.tsx` | Top Stories (one lead story, three cards, then a day-by-day list), Markets (tabs All / Stocks / Gold / Forex / Crypto) and Corporate Activity; refreshes itself every 5 minutes; **`noindex` and not in the sitemap** (see section 11) | `/api/news` | public |
| `/analysis` | `app/analysis/page.tsx` + `layout.tsx` | Chart, economic calendar, currency correlation tool | TradingView, `/api/correlation` | **members only**, noindex |
| `/login`, `/signup` | `app/login`, `app/signup` | Account forms (`?next=` and `?ref=` supported) | `/api-proxy/auth/*` | public, noindex |
| `/admin` | `app/admin/page.tsx` + `layout.tsx` | Dashboard: Apply-button clicks (today, 7 days, 30 days, all time), brokers and bonuses shown, shortcuts | `/api/admin/*` | **admin only** |
| `/admin/brokers`, `/new`, `/[id]` | `app/admin/brokers/...` | Broker list (clicks, shown/hidden, partner, sample flag), add/edit form | `/api/admin/brokers*` | **admin only** |
| `/admin/bonuses` | `app/admin/bonuses/page.tsx` | Add, edit, hide, delete offers | `/api/admin/bonuses*` | **admin only** |
| `/admin/requests` | `app/admin/requests/page.tsx` | Agent requests (leads) with CSV download | `/api/admin/leads*` | **admin only** |
| `/admin/users` | `app/admin/users/page.tsx` | Member list with CSV download | `/api/admin/users*` | **admin only** |
| `/go/<slug>` | rewrite in `next.config.ts` | Count the click, redirect to the referral link or broker website | `/api/go/<slug>` | public, not a page |

Main menu (`NAV_LINKS`): Home · Markets (Stocks, ETFs, Futures, Currencies, Crypto, News, Analysis with a lock) · Brokers · Bonuses · Learn (Trading academy, all chapters, the 5 chapters, What can you trade?) · Contact. The header also has a highlighted agent button to `/agent`.

---

## 8. Data sources and APIs

### 8.1 Where each page's data comes from

| Data | Source | How it reaches the page | Freshness |
|---|---|---|---|
| **Brokers and bonuses** | **Our database**: the three flagged sample brokers/offers at first, then whatever you enter at `/admin` | `/api/brokers`, `/api/bonuses`, cached by Next.js (1 h / 5 min) and cleared on every admin save | as edited |
| **Academy** | Typed content files in the code | build time | - |
| Forex prices in the live strip | Twelve Data (REST + WebSocket) | Backend keeps the pairs in memory; `/ws/ticker` pushes them | forex hours only |
| Stock and ETF quotes, movers | Finnhub, or Yahoo Finance as fallback | Background job -> `cached_data` -> `/api/market/*` | every few minutes while the US market is open |
| Indices, futures | Yahoo Finance (unofficial, no key) | Background job -> `/api/market/futures` | minutes while open |
| News | Finnhub (general, forex, crypto, merger) and NewsData.io (gold, stocks) | Background job `refresh_news` -> `cached_data` (key `news:<category>`) -> `/api/news` | Finnhub every `NEWS_REFRESH_MINUTES` (30); NewsData only when due (60 min; late on the free plan); a week of stories is kept |
| Correlation | Frankfurter (ECB rates), computed in `services/correlation.py` | cached 15 min | daily rates |
| Charts, heat maps, the crypto market table, calendar, the scrolling price strips | **TradingView free embed widgets** | Load in the visitor's browser (iframes) | live, per TradingView |
| One-month trend lines (`spark` on each quote) | Yahoo Finance daily closes, taken in the same call as the quote | Background job -> `cached_data` -> `/api/market/*` | with the quotes. Hidden when Finnhub is the quote source (it has no history) |

**Not checked from the build environment:** the live provider calls and the TradingView widgets need the open internet, so their pictures were never seen painted there (the boxes were checked for size and position only). Run `check-market-data.bat` and look at `/currencies`, `/analysis` and `/stocks` in a browser once your keys are in. The three scrolling strips are defined in `TICKERS` in `components/market/tv-panels.tsx`. On 21 Oct 2026 every share and coin symbol in them was looked up in TradingView's own symbol search (all found); the forex ones use TradingView's `FX:` alias and the three index ones (`FOREXCOM:SPXUSD`, `FOREXCOM:NSXUSD`, `FOREXCOM:DJI`) are the ones TradingView's own ticker-tape page uses. If one shows as unavailable, change it there.

**Heat-map timeframe.** TradingView has no `interval` setting for its heat maps. The colour setting is `blockColor`, and `"Perf.1M"` means the last month (the default, `"change"`, is only today's move). It is read from TradingView's own widget builder for the stock, ETF and crypto heat maps and set once as `ONE_MONTH` in `components/market/tv-panels.tsx`; other values there are `Perf.W`, `Perf.3M`, `Perf.6M`, `Perf.YTD` and `Perf.Y`. The crypto table has no sort setting: TradingView's Cryptocurrency Market widget always ranks by market cap (its `defaultColumn` picks the tab: `overview`, `performance`, `oscillators` or `moving_averages`).

**Licensing and limits (read before monetising).** Finnhub's free plan is for non-commercial use; NewsData's free plan is rate-limited and delayed; Yahoo's endpoints are unofficial and not licensed for redistribution; Twelve Data's free plan has a daily credit cap. TradingView widgets are free to embed with their attribution. Confirm each provider's terms before the site earns money.

**TradingView symbols:** use ones that work in the free widgets (`FX:`, `OANDA:`, `FX_IDC:`, `TVC:` metals and oil, US stocks like `NASDAQ:AAPL`, `AMEX:SPY`). Exchange futures and some index symbols fail in free embeds. Widgets are cross-origin iframes, so give them real hex colour values, not CSS variables. **Give every widget a box with a fixed height** (`TradingViewWidget` does this): a widget set to `autosize` rewrites its own container to `height: 100%`, which collapses to a few hundred pixels inside a box with no height.

### 8.2 Backend endpoints (all under `/api` unless noted)

| Method and path | Access | Purpose |
|---|---|---|
| `GET /health` | public | Health check |
| `GET /brokers`, `GET /brokers/{slug}` | public | Active brokers (never contains the referral link; has `apply_available` and `is_sample`) |
| `GET /go/{slug}?src=` | public | Count the click (bots ignored), redirect to the referral link, else the broker's website |
| `GET /bonuses` | public | Active offers |
| `POST /bonuses/sync` | scraper key | Upsert offers from an external scraper (off while `SCRAPER_API_KEY` is empty) |
| `GET /trustpilot/{domain}`, `POST /trustpilot/sync` | public / scraper key | Trustpilot data (no page uses this yet) |
| `POST /leads` | public (5/hour/visitor, honeypot, 18+ and consent required) | Save an agent-form lead. **There is no public endpoint that reads leads.** |
| `POST /auth/register`, `POST /auth/login`, `POST /auth/logout`, `GET /auth/me`, `GET /auth/session` | public (rate-limited) | Accounts. `/auth/session` returns the user or `null` (no error for visitors) |
| `GET/POST /admin/brokers`, `GET/PUT/PATCH /admin/brokers/{id}` | admin | Broker manager |
| `GET/POST /admin/bonuses`, `PUT/DELETE /admin/bonuses/{id}` | admin | Bonus manager |
| `GET /admin/users`, `GET /admin/users.csv` | admin | Member list and export |
| `GET /admin/leads`, `GET /admin/leads.csv` | admin | Agent requests (latest 500) and export |
| `GET /market/stocks`, `/etfs`, `/futures`, `/quotes?symbols=`, `/status` | public | Market snapshots |
| `GET /news?category=general\|forex\|crypto\|merger\|gold\|stocks&limit=1..100` (default `general`, 5), `GET /news/status` | public | Stored headlines (`id, headline, summary, image, source, url, datetime, related`; headers `X-News-Updated` and `Cache-Control: public, max-age=60`; 503 when nothing is stored and the provider fails); provider status (keys set or not, provider per category, refresh minutes, last refresh per category) |
| `GET /correlation?pair1=EUR/USD&pair2=GBP/USD&days=` | **members** | Pair correlation |
| `GET /sentiment` | **members** | News sentiment summary (empty while sentiment is off) |
| `WS /ws/ticker` (no `/api` prefix) | public | Live forex prices, one batch per second |
| `POST /admin/revalidate` (a **Next.js** route on port 3000) | admin | Clears the broker and bonus caches after an admin save |

Interactive documentation: `http://127.0.0.1:8000/docs`.

### 8.3 Background jobs
A one-minute tick runs whichever market boards are due; Finnhub calls share one limiter. One `refresh_news` job every `max(5, NEWS_REFRESH_MINUTES)` minutes (Finnhub categories each run, NewsData ones only when `NEWSDATA_REFRESH_MINUTES` have passed), plus a warm-up at start-up that fills any empty or out-of-date category. Forex poll, correlation warm-up every 15 minutes. Sentiment every 10 minutes **only** if `SENTIMENT_ENABLED=true`. All switched off by `MARKET_DATA_ENABLED=false`.

### 8.4 Database tables
`brokers` (review content, `affiliate_ib_link`, `website_url`, `is_active`, `is_partner`, `is_sample`, `reviewer_name`, `reviewed_on`), `broker_clicks` (no personal data), `bonus_listings` (terms, `expires_on`, `last_verified_on`, `is_sample`), `users` (argon2id hash only; `is_admin`, `is_active`, `source`), `leads` (personal data; `consent`, `source`, `sheet_synced_at`), `cached_data` (key + JSON snapshot; the news lives here as `news:<category>`), `news_items` (the old news table: nothing fills it any more; only the optional, switched-off sentiment code still reads it), `trustpilot_profiles`, `trustpilot_reviews`. One migration, `0001_initial_tables.py`, in `backend/alembic/versions/`.

---

## 9. Accounts and access

- **Sign up / log in** at `/signup` and `/login`. The login is a signed JWT in an httpOnly, SameSite=Lax cookie named `site_session` (7 days by default). Passwords are stored only as argon2id hashes. Failed attempts are rate-limited.
- **Three kinds of visitor:** anonymous (everything public), member (`/analysis`, correlation, sentiment), administrator (`/admin/*`).
- **Where it is enforced:** `config/access.ts` lists locked paths; `src/proxy.ts` redirects visitors with no cookie to `/login?next=...`; each locked area's `layout.tsx` calls `requireMember()` / `requireAdmin()`; and the API itself checks the cookie. A made-up cookie gets nowhere. A signed-in non-admin who opens `/admin` sees "not found".
- **Make an admin:** sign up on the site, then run `make-admin.bat` and type that email.
- **Referral tracking:** `?ref=` / `?utm_source=` on sign-up and agent-form URLs are stored in `users.source` and `leads.source`.
- **Safe redirects:** the `?next=` address is only honoured if it is a page on this site.

---

## 10. Brokers, referral links, bonuses and leads (the business part)

**The flow:** a visitor clicks *Apply* -> the browser opens `/go/<broker>?src=<button>` -> the API counts the click (no personal data, bots ignored) -> redirects to **your referral link**, or to the broker's own website while no referral link is saved. The public API never exposes the referral link itself.

**Why it works this way:** the link is not written into pages, so changing it at `/admin/brokers` updates every button at once.

**Loading many referral links at once (`set-referral-links.bat`).** Double-click it once: it writes `referral-links.csv` next to the `.bat` files, with one row per real broker. Put each broker's `https://` referral (IB) link in the third column, save the file as CSV, then double-click again. Rows with a blank link, or a slug starting with `#`, are ignored. A link already saved in the admin is **kept** and reported as "kept" (run `set-referral-links.bat replace` to overwrite on purpose). Links that are not https, are over 1000 characters, or name an unknown broker are skipped and listed in the report. The code is `backend/app/scripts/set_referral_links.py` (5 tests). The CSV holds your commercial links, so it is git-ignored: do not share it. Until a link is saved, buttons go to the broker's own website.

**The sample-data rule.** Until real facts are entered, brokers and bonuses are **fictional** and flagged `is_sample`, which shows a "Sample data" badge on the cards, tables, review pages, comparison pages and bonus board. Nothing about a real company has been invented. When you create a broker or bonus at `/admin`, leave "sample" off only for facts you checked yourself on the regulator's register and the broker's own legal pages.

**The 16 imported brokers (`import-brokers.bat`).** ACY Securities, AvaTrade, BlackBull Markets, Blueberry Markets, Exness, FXTM, IC Markets, MH Markets, MultiBank Group, Pepperstone, PrimeXBT and XM, plus, added on 2 Nov 2026, Vida Markets, BisMarkets, Xellion and GTC FX (described in the 2 Nov block below; the offers are described below too). Source for the broker facts: two public review sites (`fxadvisorpro.vercel.app` and `broker-info-website.vercel.app`), read in October 2026.
- **Taken:** facts only (regulators, minimum deposit, leverage, spreads, fees, platforms, deposit methods) and the offers' stated terms. The wording is original.
- **Not taken:** their ratings and scores (their opinion), their referral links, their logos (the logos on the site are the files you supplied, see section 12), their partner flags. `rating` is empty until you score a broker yourself. Apply buttons go to the broker's own website until you save your referral link. All 16 have their own website saved (MH Markets and MultiBank were added on 20 Oct 2026, read from each broker's own site). Re-running `import-brokers.bat` fills a website that is still blank and never replaces one you saved.
- **Convention:** `spread_eurusd_pips` is the *Standard* (no-commission) account's typical EUR/USD spread, so the table compares like with like. Raw/ECN spreads and commissions are described in the commission text.
- **Not verified.** The two sources disagree with each other in places (for example IC Markets' leverage, shown as 1:5000 by both and left as "varies by entity"), and some pages were marked as placeholder or illustrative. Each broker's summary ends with a note saying so. Check every figure on the broker's own site and the regulator's register, then edit the broker at `/admin/brokers`, delete that note from the summary and set *Details last checked on*. The *red flags* (regulator warnings, complaints) are reported by those third-party sites; verify or remove them.
- **Samples:** hidden, not deleted (tick *shown* in `/admin/brokers` to bring them back). Their sample offers disappear with them.
- **Re-running:** adds only what is missing. The website keeps a saved copy of the broker list for up to an hour (it survives a restart, in `frontend/.next/dev/cache/fetch-cache`), so a change made outside the admin screens (like this import) needs that saved copy cleared; `stop-site.bat` does it for you.

**The 31 offers (`import-bonuses.bat`; 24 read from each broker's OWN website on 23 Oct 2026, 7 added on 2 Nov 2026).** Data: `backend/app/db/real_bonuses.py`; importer: `backend/app/scripts/import_bonuses.py` (7 tests). Every public offer carries the page it came from (`source_url`) and the date it was read (`last_verified_on`, 23 Oct or 2 Nov 2026); the partner offers added on 2 Nov carry no checked date on purpose (see the 2 Nov block). Where a page did not state something (countries, minimum deposit, an end date) the term says so instead of guessing.
- **Listed:** ACY (10% credit to $5,000); IC Markets Global (100% first deposit, 50% after, to $25,000; its site is now `ic.com`); MultiBank (25% deposit bonus to $40,000, and a forex/metals cashback); Blueberry (20% trade credit, first-trade-free cover, refer a friend); FXTM (deposit bonus to $500, welcome bonus in Reward Points, welcome credit, Rewards programme, refer a friend; its site is now `fxtm.com`); XM (deposit bonus, size depends on region; refer a friend); PrimeXBT (Rewards Center and volume rewards, referral); Pepperstone (Active Trader Program rebates, retail and Pro referral); BlackBull (free TradingView plan, refer a friend); MH Markets (Grand Prix live trading contest, to 30 Oct 2026); AvaTrade (refer a friend, VIP interest).
- **Not listed, and why:** MH Markets' 10% bonus and cashback (its own pages say they ended 30 Sep 2026); BlackBull's demo competition (concluded); **Exness** (its website refused to open for our tools, and the only rewards page we could read is a 2021-22 pilot that has ended); AvaTrade's welcome "New Accounts Pack" (page unreadable); country-specific campaigns (IC Markets Lunar New Year and similar). The Bonuses page says "No offer listed yet" for brokers with none, and the review page shows an honest empty state.
- **Things to know:** XM's public pages give no current rate (the bonus is region-dependent), so its card quotes the rates from XM's undated bonus terms and says so. FXTM runs three overlapping welcome offers "from time to time"; each card says so. Where a broker's own pages disagree (AvaTrade's referral requirements, IC Markets' cTrader eligibility, FXTM's "first deposit(s)") the card says it and tells the reader to check.
- **Keeping it current:** offers expire on their own once `expires_on` passes (ACY 31 Dec 2026, MH Grand Prix 30 Oct 2026, BlackBull TradingView 30 Jun 2027); the rest have no end date and can change at any time. To refresh: re-read the source page, edit `real_bonuses.py` (or the offer at `/admin/bonuses`), change `CHECKED`, run `import-bonuses.bat`. It refreshes wording, terms, dates and source links by `external_id`, and never touches `sort_order`, `is_active` or the broker link, so an offer you hid stays hidden.
- **Each broker's short "Welcome bonus" line** (shown in the review page's "At a glance" table and used by the directory's "Has a bonus or promotion" filter) is refreshed by the same script, but only when it still holds text an earlier import wrote; a line you typed is kept.

**Added on 2 Nov 2026: Vida Markets, BisMarkets, Xellion, GTC FX and seven offers.** Data: `backend/app/db/real_brokers.py` (sort order 130-160) and `real_bonuses.py`. Facts were read from each broker's own website and from review pages on 2 Nov 2026 and are **not checked against the regulators' registers** (each summary ends with that note, `NEW_DATA_NOTE`).
- **Vida Markets:** registered in Anguilla; its only licence found (FSCA, South Africa, no. 42734) belongs to a separate South African entity. From $30, up to 1:1000 (some pages say 1:500), EUR/USD about 1.2 pips, MT4/MT5, its own copy-trading and PAMM. Public offer: 20% credit bonus up to $10,000 until 31 Dec 2026 (min. $50).
- **BisMarkets:** Saint Lucia, founded 2025, **no regulator named**, only 3 Trustpilot reviews, own apps and no MetaTrader. From $10, 1:500, Classic/Professional/Raw accounts.
- **Xellion:** founded 2025, Mauritius FSC **advisory** licence on a separate entity. From $50, up to 1:2000, MT5. Review sites report withdrawal complaints (including from Pakistan); these are **unverified** and the broker's summary says so. Its public bonus terms (PDF) describe a 20% credit that is removed on any withdrawal.
- **GTC FX:** offshore (Vanuatu VFSC and Anjouan), founded 2012. $0 Standard account, ECN from $3,000, MT4/MT5. Its own public bonus (50% margin bonus up to $10,000, min. $500) **excludes Pakistan**.
- **PrimeXBT:** nothing added (you said no bonus for now).
- **Partner offers (5):** MH Markets 40%, GTC FX 20% from $1,000, ACY 20% (not for Pakistani nationals), BisMarkets 25%, Xellion 20%. Their rates are the ones **you gave us**; we did not find them on the brokers' own sites, so each row says "Offer type: Partner offer" and "Rate supplied by the site owner on 2 Nov 2026; not checked on the broker's site", shows no checked date and tells the visitor the offer applies when they register through your link. Ask each broker's IB manager for the written terms, then edit the offer at `/admin/bonuses` or in `real_bonuses.py`. MH Markets' own 10% bonus ended 30 Sep 2026; ACY's own 10% credit (to $5,000, min. $200, to 31 Dec 2026) stays as a separate public offer, so each of those two brokers now has two rows.
- **Vida Markets "min dep 2k-3k":** we read this as the minimum deposit through your link (the Vida offer's terms say "$2,000 to $3,000 through our link (partner requirement, not on Vida's page)"). If it means something else, edit that term.
- **Welcome lines:** the short "Welcome bonus" lines of ACY and MH Markets were refreshed by the importer (they still held the earlier import text); the four new brokers have their own.
- **Referral links:** `referral-links.csv` (git-ignored) holds your seven links (Vida, BisMarkets, MH Markets, Xellion, GTC, PrimeXBT, ACY). The ACY link you gave began with `http://`; the importer only accepts `https://`, so it was saved as `https://www.acy.com/en?affiliate=...`. Double-click `set-referral-links.bat`; it never replaces a link you saved earlier (add the word `replace` to allow that). Until then the Open account buttons go to the broker's own site.
- **Logos (added later on 2 Nov 2026):** another agent saved `broker-info.md` and five logo files (Vida, BisMarkets, Xellion, GTC FX, PrimeXBT) in the site folder (the dossier now lives in `_laptop-only/research/`); the logos are now on the site (`frontend/public/images/brokers/`, listed in `config/broker-logos.ts`). That dossier's figures were NOT copied into the site where they disagree with the brokers' own pages (for example it gives Vida's minimum deposit as $5-25 for Standard STP and $50-100 for ECN, while Vida's own STP and ECN pages both say $30); read it as a lead to check, not as a source. The badge colours were re-seeded so the five brokers that had no logo all differ (`lib/broker-logo-style.ts`).
- **Tests:** counts in the import tests now follow the data files instead of a fixed number, and the news test's sample article date is now relative to today (it had a fixed October date that fell outside the 14-day window). 108 backend tests passed at that time (163 after the news port on 9 Dec 2026).

**Adding brokers and links (no code)**
1. Make yourself admin (section 9) and open `/admin/brokers`, then *Add broker*.
2. Fill the name, the web address (slug, e.g. `acme-markets`), the broker's own website, the logo file and the *Referral link (https only)*.
3. Fill the review fields from real, sourced facts: regulators, minimum deposit, leverage, EUR/USD spread, commission, fees, withdrawal speed, platforms, pros, cons, red flags, FAQ, *Reviewed by* and *Details last checked on*.
4. Tick *Featured partner* if it pays you a commission (listed first with a "Featured partner" badge; this is a commercial arrangement and the site says so, section 12). Untick *This is sample data* only when every figure is real and checked.
5. Save. Public pages refresh immediately. *Hide* a broker to remove it from public pages while keeping its data and click history.
6. Do the same for the three sample brokers: edit them into real ones or hide them. Hide or delete the sample bonuses at `/admin/bonuses` too.

**Bonuses (by hand).** At `/admin/bonuses` add each offer with its type (Welcome, No-deposit, Deposit match, Cashback, Promotion), headline, summary, the key terms, the broker's own promotion page (`source_url`, for readers to check), an expiry date and the date you last verified it. Expired offers should be hidden or deleted.

**Rules built into the code**
- The *Apply* and *Claim offer* buttons appear only while the broker has a website or a referral link saved (`apply_available`), so no button ever leads to a dead page.
- All outbound broker links carry `rel="noopener sponsored nofollow"`.
- Use `getRegisterUrl(broker, source)` and `BROKER_LINK_REL` from `lib/broker-links.ts` for a new button (or the ready-made `components/apply-button.tsx`), with a short `source` name such as `card`, `review`, `compare` or `banner`.
- Keep the affiliate disclosure and CFD risk warning in the footer and on the legal pages.
- A broker is shown first only if it is a partner; the sort menu on `/brokers` lets visitors reorder by minimum deposit, spread or rating.

**Leads ("Get matched by an agent")** - `/agent` collects name, phone, WhatsApp, Telegram, email, country, optional birth date and gender, interests, preferred contact and message, with the 18+ and consent boxes required and a hidden spam-trap field. Stored in `leads`. View them at `/admin/requests` or run `export-leads.bat` (UTF-8 CSV that opens correctly in Excel; cells starting with `=`, `+`, `-` or `@` are neutralised).

**"Chat with an agent" button** - once `CHANNEL_URLS.whatsapp` holds `https://wa.me/<number>`, a floating button appears on every public page. With no number it is hidden.

**Sending leads to a Google Sheet** - every new lead is copied automatically in the background. Setup (5 minutes):
1. Create a Google Sheet. Extensions > Apps Script; paste `backend/integrations/google-sheet/leads-sheet.gs`.
2. Change the `SECRET` line to a long random string.
3. Run the `setup` function once and allow access.
4. Deploy > New deployment > Web app (Execute as: Me; Who has access: Anyone). Copy the link.
5. Set `LEADS_SHEET_WEBHOOK_URL` (the link) and `LEADS_SHEET_SECRET` (the same secret) in `backend/.env`, then run `restart-site.bat`.
6. Share the Sheet with the agent as Editor.
7. Send older leads with `sync-leads-sheet.bat`; submit the `/agent` form to test.

If the Sheet is unreachable the lead is still saved in the database; `sync-leads-sheet.bat` sends the missed ones later.

---

## 11. SEO

**Full audit, every route, what was wrong, what was changed, what was not measured and the decisions left for you: `SEO_AUDIT.md` (9 Dec 2026, branch `feature/seo`).** In short:

- **One helper decides everything a page tells Google.** `lib/seo.ts`: `pageMetadata()` (title, description, canonical, robots, Open Graph, Twitter, share image), `pickTitle()` and `buildDescription()` (wordings that fit 45 to 60 and 130 to 160 characters), `pageSchema()` / `siteGraph()` (structured data). `lib/broker-seo.ts` does the same for the per-broker and per-pair pages. No page writes these tags by hand.
- **The public address.** `NEXT_PUBLIC_SITE_URL` (in `lib/site-config.ts`) is the one source for canonical links, the sitemap, share cards and structured data. **A production build stops with a message if it is missing, is `localhost`, a hosting address (`*.vercel.app`, `*.up.railway.app` and similar) or a placeholder.** The rule is `lib/base-url-rule.ts`, run from `next.config.ts`. `npm run build:local` builds for a test on your own computer with the rule off; `SEO_STRICT=1` applies it to any build, `SEO_STRICT=0` switches it off. `npm run dev` (what `start-site.bat` runs) is not affected.
- **One host.** The www / non-www twin of the address, and plain `http`, answer 308 to the real address (`next.config.ts`). Pages on a hosting provider's default address carry `X-Robots-Tag: noindex, nofollow`.
- **`app/sitemap.ts`:** every broker, every comparison pair (alphabetical order), every lesson and module, the hub pages. `lastModified` only where a real date exists (a broker's "Last reviewed" date). `app/robots.ts` blocks only `/admin/`, `/api-proxy/` and `/go/`; pages that must stay out of results (login, sign-up, `/analysis`, `/news`) are **not** blocked there, so Google can read their `noindex`.
- **Structured data on every indexable page:** WebPage (or CollectionPage, AboutPage, ContactPage, LearningResource) plus breadcrumbs; ItemList on listings; Article + FAQ on reviews (a Review only for a broker that has a rating); the home page has a linked Organization + WebSite + WebPage graph, with your social profiles from `config/channels.ts` as `sameAs`.
- **`noindex`:** login, sign-up, `/analysis`, admin, `/news` (not in the sitemap; to index it see `SEO_AUDIT.md` section 9), sample brokers and their comparisons, and the 404 page.
- Heading levels keep one `<h1>` per page and no jumps; images have alt text and sizes; fonts load through `next/font` (`app/layout.tsx`); the offer details on `/bonuses` are in the page's HTML even while a row is closed.
- **The check:** with the site running, `npm run check:seo -- --origin http://127.0.0.1:3000` fetches every sitemap URL the way Google does and tests status, noindex, canonical, title and description length, headings, structured data, share tags, image alt text, link names, duplicates, `robots.txt`, redirects and the preview-host header. It must end with "PASSED".

**Still to do (yours):** the decisions in `SEO_AUDIT.md` section 11 (final site name and tagline, real domain, social links, named reviewers and dates, a branded contact email, which comparison pages stay indexable); fill "Details last checked on" for each broker in the admin; after launch the checklist in section 13 of `SEO_AUDIT.md` (Search Console, sitemap, PageSpeed).

---

## 12. Design and branding

- **Look:** modern forest-green hero panels with a dot grid, emerald accent, pale sage cards, warm cream content areas (`#f2ecde`, since 3 Nov 2026), rounded cards, pill buttons, Manrope headings and Inter body text. Motion is gentle (fade-in on scroll, hover lift) and switches off for visitors who prefer reduced motion.
- **One source of truth for colours:** the `@theme` block at the top of `frontend/src/app/globals.css`. Change a value and the whole site follows.

| Token | Class examples | Value | Use |
|---|---|---|---|
| `--color-white` | `bg-white`, `text-white`, `border-white` | `#f2ecde` | The site's "white": a warm cream (changed 3 Nov 2026 from pure `#ffffff`, which glared, first to `#f8f7f3`, then to this warmer shade so the site feels like Night light is already on). Every `bg-white` page, card, button and logo box uses it, and so does white text on dark areas. TradingView widgets need a real hex, so it is written once more as `OFF_WHITE` in `src/config/surface.ts`; the contrast check fails if the two differ. Contrast was re-checked: body text 15.8:1, grey text 5.5:1 on it. Two pictures with a pure-white background (`candles.webp` on the first service card, `bull-bear.webp`) are blended into the cream with `mix-blend-multiply`; any new picture with a white background on a light card needs the same class |
| `--color-forest` | `bg-forest` | `#132720` | Hero panels, header, footer |
| `--color-deep` | `bg-deep` | `#16674b` | Gradient end, accents on dark |
| `--color-emerald` | `text-emerald`, `bg-emerald` | `#26c48c` | Brand accent, buttons, highlights |
| `--color-sage` | `bg-sage` | `#e2e9dd` | Pale cards and panels (warmed from `#e2edea` on 3 Nov 2026; `--color-sage-deep` is `#d1dcd0`) |
| `--color-ink`, `--color-muted`, `--color-line` | `text-ink`, `text-muted`, `border-line` | `#0b1511`, `#52615b`, `#d8dccd` | Text and borders (muted text was darkened on 20 Oct 2026 to reach 4.5:1) |
| `--color-up`, `--color-down`, `--color-gold` | `text-up`, `text-down`, `bg-gold` | `#0d7550`, `#b92b2b`, `#e6b84a` | Gain, loss (darkened on 20 Oct 2026 and again on 3 Nov 2026 for contrast on the cream), partner / warning highlights |
| `--color-emerald-dark` | `text-emerald-dark` | `#0c6b4c` | Green text on light backgrounds (darkened slightly on 3 Nov 2026 to keep 4.5:1 on the cream) |
| `--color-mkt`, `--color-mkt-panel`, `--color-mkt-head` | `bg-mkt`, `bg-mkt-panel`, `bg-mkt-head` | `#0b1511`, `#0f1f19`, `#142a21` | The dark market pages: page band, cards, card header rows |
| `--color-mkt-text`, `--color-mkt-muted` | `text-mkt-text`, `text-mkt-muted` | `#e7f0ec`, `#9fb2aa` | Text on those pages |
| `--color-mkt-up`, `--color-mkt-down` | `text-mkt-up`, `text-mkt-down`, `fill-mkt-up` | `#34d399`, `#ff7b7b` | Gain and loss on dark (the light-page greens and reds are too dark here) |

- Reusable surfaces in `globals.css`: `.forest-gradient`, `.dot-grid`, `.glass`.
- **Dark market pages.** `/stocks`, `/etfs`, `/futures`, `/currencies` and `/crypto` sit on the dark `mkt` colours so charts and numbers read like a trading screen; the rest of the site stays light. The shared pieces are in `components/market/market-ui.tsx` (`MarketShell`, `MarketPanel`, `QuoteTable`, `IndexCards`, `AverageBars`, `Pct`) and `sparkline.tsx`. `/analysis` is still on white cards (`Panel` in `tv-panels.tsx`).
- **The scrolling price strips** are `components/market/market-ticker.tsx`: each of `/currencies`, `/stocks` and `/crypto` draws its own (`<MarketTicker kind="..." />`, right under the header), and other pages have none. They are TradingView's ticker-tape widget (loads in the visitor's browser). To change what scrolls, edit `TICKERS` in `components/market/tv-panels.tsx`. To add a strip to another page, add a kind there and place `<MarketTicker>` on the page. The homepage uses the shorter kinds `homeCurrencies` (the seven major pairs), `homeStocks` and `homeCrypto` (Bitcoin, Ethereum, Solana, XRP, Dogecoin, Cardano) inside `<MarketTickerBar>`, a rounded bar with a small label that sits directly under each section's picture or chart and loads when it scrolls into view. TradingView's strip moves at a fixed speed that its widget does not let us change, and it scrolls only when its items are wider than the box (the homepage lists were lengthened on 22 Oct because four pairs and three coins fitted and stood still). It also follows the visitor's system "reduce motion" setting as far as we know: with Windows animation effects off the strips can stand still whatever we do. We could not load TradingView from our test machine, so the scrolling itself was not seen there.
- **The broker logo strip** (`components/broker-ribbon.tsx`, homepage only; the component keeps its old name) is our own, not TradingView's. Since 22 Oct 2026 it is a dark section directly under the hero slider headed "The brokers we review and compare" (grey and white, like a "companies that use us" strip): logos only, muted until the pointer is over them, no ratings, **no scrollbar and no play or pause button**. Each logo sits on a small white box at its real shape and links to the broker's review; a broker with no logo file shows its two-letter badge and name; brokers marked as samples keep a small "Sample" tag. The row moves left continuously and loops without a visible jump (the list is shown twice and slid left by exactly half its width, `ticker-scroll` and `.animate-ticker` in `globals.css`), and it stops while the pointer is over it or a link has keyboard focus. **Since 2 Nov 2026 it always moves, even when the visitor's system has "reduce motion" on** (on Windows: Settings > Accessibility > Visual effects > Animation effects off). Before that it followed the setting and showed one still, wrapped row, which is what the site owner saw on his own computer. The track now carries `data-play="true"` (the exception in the reduced-motion block of `globals.css`) and has no `motion-reduce:` classes. It still stops while the pointer is over it or a link has keyboard focus, and it has no play/pause button on purpose. To make it respect the setting again, remove `data-play` and add `motion-reduce:` classes that show one centred, wrapped row (the comment at the top of `broker-ribbon.tsx` says how). Speed is about 55 px per second; one loop of the 16 brokers takes about 66 seconds (it was about 99 seconds with 12 brokers, which the strip repeated to fill the width; the time follows the number of brokers, so it changes if you add or hide some). **Size (2 Nov 2026):** the logo boxes were enlarged from 40 to 56 px tall (about 40% bigger; wordmarks 28% to 45% larger) and drawn at 85% of that on phones so two fit on screen.
  **Names beside icon-only logos (2 Nov 2026):** four logo files are just an icon (BlackBull, Blueberry, Exness, Pepperstone), so in the strip each is drawn with the company name next to it on the same white box: `BlackBull` and `Blueberry` in bold with a small spaced "MARKETS" under them, `exness` and `pepperstone` in lowercase bold. The XM icon already reads "XM", and PrimeXBT already shows its name beside its badge. The names are live text in the site's headline font, **not copies of the brokers' own lettering**; the case, weight and colour come from what we could find (BlackBull's brand guide, Exness' brand colours), and the Blueberry and Pepperstone styles are our best match, so check them against the brokers' sites. Edit or add one in `BROKER_NAMEMARKS` in `config/broker-logos.ts`; the drawing is in `StripLogo` in `broker-ribbon.tsx`. Review pages, cards and tables are unchanged because the name already stands beside the logo there. It is hidden if there are no brokers. To show it on every page, move `<BrokerRibbon>` from `app/page.tsx` into `app/layout.tsx` (it needs the brokers list passed in).
- **Heat maps** use one box style, `HEATMAP_BOX` in `tv-panels.tsx`: `w-full min-h-[500px]` and a fixed height of 520 / 600 / 640px on phone / tablet / desktop.
- **Homepage pictures (21 Oct 2026):** three pictures in `public/images/home/`, each cropped to fill a tall frame (`object-cover w-full h-full`, so keep the subject in the middle): `currency-hero.webp` (from `Pictures\Pic3.jpg`, screens of forex charts), `stocks-desk.webp` (from `Pic4.jpg`, a trader at work) and `crypto-hero.webp` (from `Pic_1.jpg`, a BTC/USDT chart on a phone; note that file's name has an underscore). `Pic2.jpg` (an AI-looking green render with a garbled coin) and `Pic5.jpg` (a bright coin jar) were left out because they do not match the dark look. `config/home-images.ts` lists them; each has a neutral stand-in in `public/assets/placeholders/` (`currency-hero.png`, `stocks-hero.png`, `crypto-hero.png`) that shows automatically if the picture cannot load. To use your own graphic, replace the file named in `src` there. The three market sections are one block in `app/page.tsx` (from the comment "New. A." to the end of "New. C."); cut and paste it to move them between any two original sections.
- **Hero slider (21 Oct 2026):** five slides in the `slides` list at the top of `components/hero-slider.tsx`, in play order: Learn (`Pic4.jpg`, a person at two laptops), Compare brokers (`Pic3.jpg`, several chart screens), Bonuses (`Pic5.jpg`, a jar of coins with a seedling; it has a light green wash because it is a bright photo), Live markets (`Pic_1.jpg`, a BTC/USDT chart on a phone) and Crypto (`Pic2.jpg`, a trader at a green-lit desk with an Ethereum chart; the symbols on the desk in that render are garbled, so look at it before launch). Each picture is a portrait crop (1100 x 1774 px, webp) in `public/images/hero/`. To swap one, replace its file (keep it portrait, subject in the middle) or change `image` in the list; `focus` moves the crop. Timing is `AUTOPLAY_MS` (2500 = 2.5 seconds; it was 3500 until 22 Oct). The slideshow waits while the mouse is over the text or a control has keyboard focus, has a Pause/Play button next to the counter (and next to the arrows on a phone), and **keeps running when the system has "reduce motion" on** (the slides then only cross-fade, nothing slides or zooms). All five pictures stay loaded in the page so the next one never loads late. On a phone the picture is a band under the text. The older tall drawings `public/images/hero-{learn,compare,bonus}-tall.webp` are no longer used by the slider; the wide versions are still used by the service and article cards.
- **Contrast is checked by a script.** `cd frontend && npm run check:contrast` (also part of `run-tests.bat`) reads the tokens above (including the dark market pairs) and the 12 logo colour pairs from `lib/broker-logo-style.ts` and fails if any text-on-background pair is under 4.5:1. If you change a colour, run it. Each token in `globals.css` has a comment with its ratios.
- **Broker logos (22 Oct 2026):** the logo files you supplied are in `frontend/public/images/brokers/`, named after each broker: `acy-securities.svg`, `avatrade.svg`, `blackbull-markets.png`, `blueberry-markets.png`, `exness.png`, `fxtm.svg`, `ic-markets.png`, `mh-markets.svg`, `multibank-group.svg`, `pepperstone.png`, `xm.png`. `config/broker-logos.ts` maps each broker to its file. A logo is drawn on a white box at its true shape (`components/broker-logo.tsx`: 40, 56 or 64 px tall; the ribbon uses 36 px), never stretched or cropped. Choices made from your `Logos` folder: the **SVG** was used where there is one (the matching small PNGs for ACY, AvaTrade and FXTM are 16 to 48 px favicons and would look blurry); for IC Markets the dark-text `IC_Markets.png` was used because the boxes are white (`IC-logo-fsa.png` is the white-text version for dark backgrounds, kept in your `Logos` folder); `FXTM.svg` was used because it carries its own dark background (`new-FXTM-logo.svg` is white text on nothing and would vanish on white); `ava-logo.svg` and `new-acy-securities-logo.svg` are byte-for-byte copies of `AvaTrade.svg` and `ACY_Securities.svg`. The FXTM file was slimmed from 198 KB to 52 KB by shrinking the picture embedded inside it (visually identical at display size; your original is untouched). The AvaTrade file shows the brand's "20 Years" mark, as supplied. **PrimeXBT has no logo file**: add it as described in section 6 and it appears everywhere. A broker with no logo shows a two-letter code on a soft colour that is the same every time (`lib/broker-logo-style.ts`).
- **Brand logo and text effects (22 Oct 2026):** the logo is `components/logo.tsx` (files and size in `config/logo.ts`, copies of your designer's files in `frontend/public/images/logo/`: `D_horizontal_light.svg` for white areas, `D_horizontal_dark.svg` for dark areas, plus the other variants, the symbol, the favicon and the avatar, unused so far). It is a client component: on a load error (or a file that failed before the page woke up) it swaps to live text of the same height. The light sweep is a masked gradient laid over the logo (`.logo-sheen` in `globals.css`), so the artwork itself is never redrawn. The heading effect is `.fx-accent` (green resting colour, a pale highlight crossing every 7 s; `.fx-on-light` swaps to the text-safe deep green on white and sage sections; `.fx-accent-fast` is the 3.2 s version used on the slider so it finishes inside one slide). Both are CSS background-position animations on a few words, with no script, no size change, a static fallback for reduced motion, forced-colour and print, and every colour in the sweep is at least 3:1 on its background, the level large headings need (the deep green used on white is 5.9:1). Checked 22 Oct 2026: layout shift 0.002 on the home page (from the existing nav, not the logo), no sideways scroll at 390 px, fallback tested by blocking the logo files.
- **Premium text motion (22 Oct 2026, second round):** four effects, all in the "premium typographic motion engine" block at the end of `globals.css`. (1) The logo sweep now runs every 8 s (1.3 s of movement) and again at once when the pointer rests on the logo. (2) Page titles and their intro fade up (`.fx-rise`, opacity and translate only); gradient words are `<Accent>`, with `tone="gold"` (gold to brass) on the homepage Bonuses slide. (3) Price flash: `<FlashValue>` puts a green or red glowing copy of a changed number over it, fading out in 400 ms; used on the `/stocks`, `/etfs` and `/futures` index cards, quote tables and % pills, with `<AutoRefresh>` re-reading the page every 60 s while the market is open (scroll position and widgets are kept; only changed numbers are replaced). (4) `<Kinetic>`: labels get heavier on hover or keyboard focus with no change of box size, because a hidden copy at the heaviest weight holds the space; on `ButtonLink`, `ApplyButton`, the header "Talk to an agent", and the Academy and Learn card titles. Everything has a fallback for reduced motion, forced colours and print. **Limits:** the prices on `/currencies`, `/crypto`, the homepage and all ticker strips and heatmaps are TradingView widgets (another site's iframe), so they cannot be flashed or restyled; flashes come in bursts because the backend refreshes about every 5 minutes; `AutoRefresh` costs one server render per visitor per minute while the market is open. Only the fade-up and the flash are strictly opacity/transform; the gradient and logo sweeps animate `background-position` and the kinetic label animates `font-weight` (repaints, never layout). Checked 22 Oct 2026 (scratch build, Chromium): layout shift 0 on 15 routes at phone width and 0.002 at desktop width (the same 0.002 is in the version before this round: the header's button row changes height by 2 px early in the load), no sideways scroll on 15 routes at 390 and 1366 px, button and card boxes identical before and after hover, 29 flashes on a forced data change with no shift and the TradingView widgets kept. Full audit with page-by-page placement and code: `MOTION_EFFECTS_AUDIT_2026-10-22.md` in the Project.
- **Text and hover effects, third round (22 Oct 2026):** many more small effects, all CSS plus one tiny script. (1) **Words rise out of a mask** (the same reveal as the home hero lines) on every `SectionHeading` and the Stats bento title: each word slides up from behind an invisible lower edge, 55 ms apart (45 ms on page titles); a highlighted `<Accent>` phrase stays whole and only fades and sharpens (its gradient runs across the whole phrase). Each word sits in a `.fx-m` mask whose `clip-path` is animated, so it exists only while the animation runs and nothing stays clipped afterwards (reaches 0.12 em above and 0.28 em below the line, so capitals and descenders are never trimmed). Page titles and their small eyebrow label do this from the first paint (no script needed); headings further down do it when they scroll into view. (2) **Eyebrow labels wipe in** from the left; intro paragraphs **sharpen in** from a soft blur; plain `<h2>` headings (market panels, legal pages, reviews) **rise out of a mask in one piece** (`data-fx="rise"`). (3) **Card lists cascade**: service cards, article cards, the three-step flow, the scam-sign and ranking cards, the about lists, news, the broker compare tabs, the market tables and index cards, the Academy path and the footer link columns. (4) **Hover effects:** header links get a green underline that grows from the left and leaves to the right (and stays while the dropdown is open), footer links slide 4 px and underline, every button has a light band that crosses it, service/article/Academy/Learn card titles sweep to green, and selected text turns brand green. How it works: `components/fx-scroll.tsx` (mounted once in `app/layout.tsx`) adds the class `fx-js` to the page and marks each `data-fx` element `data-in` when it scrolls into view; whatever is already on screen when the page first loads is marked `data-seen` and stays exactly as drawn, so nothing blinks. `components/fx-split.tsx` (`splitWords`) cuts heading text into word spans without changing the text, the order or the spaces. The CSS is sections 6 to 9 of `globals.css`. Only opacity, transform, filter and clip-path are animated, so no layout shift. **Page-title trade-off:** on a page whose title is the largest element (`/currencies` measured), the browser's largest-contentful-paint time moves from about 0.26 s to 0.93 s on a fast computer, because the title finishes revealing later (still under the 2.5 s "good" line; the other pages measured no change). Use `rise={false}` on that page's `SectionHeading` for an instant title. **Fallbacks:** with reduced motion (on Windows: Settings > Accessibility > Visual effects > Animation effects off), no script, or a browser without IntersectionObserver, nothing is hidden and nothing moves; forced-colour mode shows plain text and plain underlines; print shows everything. **Limits:** TradingView widgets cannot be animated; an element far above an anchor you jump to stays hidden until it is scrolled to (it then animates normally); heading words are inline-block spans (the text is unchanged for search engines and screen readers); the outer `Reveal` fade and the inner effects layer on the homepage and look fine together. Checked 22 Oct 2026 (scratch build, Chromium): `tsc`, `eslint` and `next build` clean; after a full scroll, no element stays hidden on 18 routes at 1366 and 390 px; 0 px height difference across 31 headings at both widths; layout shift unchanged (0.002 desktop, the existing nav; 0 phone); no extra load delay on the largest heading; client-side page changes, an anchor jump, reduced motion and JavaScript off all tested. Backups of the files before each step: `_out/backup-2026-10-22-motion-fx2` (before the third round) and `_out/backup-2026-10-22-motion-fx3` (before the mask-reveal change) on your PC.
- **Freshness on the pages:** broker cards, review pages, the compare panel and the bonus board show "Checked <date>" or "Not yet date-checked" (and "Ends in N days" on offers). Enter the "Details last checked on" date at `/admin/brokers` and the date at `/admin/bonuses` and these fill in. Over 60 days old is flagged as stale. Nothing is dated automatically.
- **Partner disclosure:** the "Featured partner" badge and the note under "How we compare brokers" say plainly that partners pay a commission and are shown first by default. Keep that wording honest if you change the ordering.
- TradingView widgets are iframes: give them real hex colours. The market pages use the dark theme on the `#0f1f19` panel colour and `/analysis` uses the light theme on white (both set once in `components/market/tv-panels.tsx`).
- After a visual change, look at `/` (slider, broker logo strip, the three market sections), `/brokers` (cards, filters), `/brokers/compare` and `/contact`, at phone width as well, then run `npm run build`.

---

## 13. Advertising: banners, side ads and pop-ups

`config/banners.ts` holds every switch and list. `components/banner-slot.tsx` draws a strip, `components/ad-carousel.tsx` is the slider inside every ad, `components/side-ads.tsx` draws the tall side ads (`SideAdZone`, wrapped around one light section of a page) and `components/popup-ads.tsx` draws the pop-ups. All ads say "Advertisement", have an "Apply Account" button and carry "T&Cs apply. Your capital is at risk." Every claim on a banner is one the broker makes on its own website. In development a disabled strip shows a dashed box with its name; on the live site it shows nothing.

**What is on today (since 3 Nov 2026), for Vida Markets, PrimeXBT and Xellion**

| Where | What | Slot / switch |
|---|---|---|
| Home page | a strip under the broker logos, and a second one between "Compare brokers" and the market hubs | `home-wide`, `home-mid` |
| `/brokers` | a strip above the list | `brokers-wide` |
| `/bonuses` | a strip above the offers | `bonuses-wide` |
| `/news` | a strip above the headlines | `news-wide` |
| `/academy` | one strip under the introduction (none inside lessons) | `academy-wide` |
| `/brokers/compare` | a strip above the comparison | `compare-wide` |
| `/currencies`, `/stocks`, `/etfs`, `/futures`, `/crypto` | a strip at the top of the dark panel | `markets-wide` |
| Review page of each partner broker | a 300x250 slider with only that broker's banners | `review-rectangle` |
| Home, `/brokers`, `/bonuses`, `/news` on wide screens (1480px wide, 760px tall and up) | two tall 120x600 ads in the side margins, beside the light stretches only (the home page has four, between its dark sections; the other three pages have one each); never beside a dark band; none on smaller screens or on other pages | `SIDE_ADS_ON` |
| Pop-ups (below) | slide-in card, phone bar, exit window | `POPUP_ADS` |

Each strip rotates through the brokers every 7 seconds, pauses while the mouse is over it, and starts on a different broker on each page. Phones get the 320x100 versions.

**Pop-ups**
- **Card:** on screens 640px wide and up, a small card slides in at the bottom left after 8 seconds, or sooner once the visitor has scrolled 40% down the page. On very wide screens it lines up with the page's left edge so it never covers a side ad.
- **Bar:** on phones, a bar along the bottom after 6 seconds or 30% scroll. The chat button moves up while it is open. There is no full-screen pop-up on phones (it irritates visitors and Google can lower the ranking of pages that have one).
- **Exit window:** on a computer with a mouse (1024px and up), when the mouse leaves the page through the top (towards the tabs or address bar), after the visitor has been on the page 15 seconds. It is a proper dialog: Esc, the X or a click outside closes it, Tab stays inside it, and it holds a "Compare all brokers" link and the paid-advertisement line.
- Each one can be closed with its X and then does not return for 6 hours (card, bar) or 24 hours (exit window) in that browser (`localStorage` key `popup-ads-v1`; clear it, or use a private window, to see them again). On a partner broker's review page the pop-ups show only that broker's banners.
- Never shown on `/admin`, sign-in and sign-up, the legal pages, `/contact`, `/agent`, `/about`, the academy lessons (`/academy/<module>`), the written chapters (`/learn/<chapter>`) or a review page of a broker that has no banners.

**Switches (all in `config/banners.ts`)**
- `PARTNER_BANNERS_ON = false` switches every partner ad off at once: strips, side ads and pop-ups.
- `POPUP_ADS.on = false` switches all pop-ups off; `POPUP_ADS.card.on`, `.bar.on` or `.exit.on` switch one kind off. The same block holds the delays (`afterSeconds`, `scrollPercent`, `minSeconds`) and how long a closed pop-up stays away (`hideForHours`).
- `SIDE_ADS_ON = false` removes the side ads (the pages still work; `SideAdZone` then just shows its content).
- In `PARTNER_BANNERS`, a broker's `on: false` removes just that broker everywhere (for example if its offer stops).
- One strip off: set that slot's `enabled` to `false` in `BANNER_SLOTS` (or remove its `<BannerSlot ... />` line from the page).

**Side ads: where they sit and why (changed 3 Nov 2026)**
- The first version pinned two 120x600 ads to the screen edges (`position: fixed`). On a wide screen they slid over the dark top banner, the logo strip and the pictures while the visitor scrolled, which looked untidy. They are now **sticky** instead and live only inside `SideAdZone`, a wrapper placed round **one light (white or pale green) section** of a page. At the top of the page they start below the dark banner; while the visitor reads the section they stay in view beside it; when the section ends they ride up with its bottom edge and leave with it, whole (never cut in half). They never touch a dark band.
- Today the wrapper is on the list sections of `/brokers`, `/bonuses` and `/news`, and on **four light stretches of the home page** (the second part of this change, the same afternoon, because the first version had removed them from the home page): (1) the strip under the logo ribbon, the services, the stats and the about section; (2) the broker comparison and the second strip; (3) the live-markets section; (4) the articles and the latest headlines. Between them the home page is dark (hero, logo ribbon, the three-step path, the currency, stock and crypto hubs, the asset cards and the reasons), and there the side ads are absent. There are **no side ads** on the market pages (dark), the compare page, the academy, the lesson pages or the review pages (a review page has its own 300x250 slider).
- A stretch shorter than 720px shows no side ads at all (an empty news list, or a table filtered down to a few rows), because an ad cut off at the edge looks worse than none. This is done in CSS (`side-ads.tsx`).
- They show only when the window is at least 1480px wide and 760px tall; below that, nothing is drawn and no space is taken. The page content is never narrowed, so there is no layout shift.
- The two margins start on different brokers (`startAt` on the wrapper; it alternates 0, 1, 0, 1 down the home page, `/brokers` uses 1, the others 0) so the same broker is not shown twice at once.
- To add them to another page: wrap one light section in `<SideAdZone>...</SideAdZone>` (import it from `@/components/side-ads`). Do not wrap a section that has a dark background or full-bleed pictures. Do not give a parent `overflow: hidden`, which stops the sticky behaviour (the wrapper uses `overflow: clip` for that reason). On the home page a new light section needs its own `<SideAdZone>` or must sit next to an existing zone, inside the same wrapper; a dark section between two zones must stay outside both.
- Two other ways to show them, if you prefer: a normal sidebar column beside the content (300x600 or 300x250, as news sites do), which uses real page width, or no side ads at all (`SIDE_ADS_ON = false`). The side ads are the lowest-ranked placement in `banner-placement-guide.md`.

**Pictures and click counting**
- Pictures: `frontend/public/images/banners/<broker-slug>/<broker-slug>-<offer>-<size>.webp` with sizes `600x90`, `320x100`, `300x250` and `120x600` (each file is stored at 2x for sharp screens). The broker slugs are `vida-markets`, `primexbt`, `xellion`. The 120x600 side ads exist for the offers marked `tall: true`.
- Every ad links to `/go/<broker-slug>?src=<where>-<offer>`, so the tag is stored with every click. `/admin/brokers` currently shows clicks per broker only (not per placement); a per-placement report is Phase 0 in `banner-placement-guide.md`. `<where>` is: `home`, `home2`, `brokers`, `bonus`, `news`, `academy`, `compare`, `markets` (the strips), `review` (review pages), `side` (side ads), `pop` (slide-in card), `bar` (phone bar), `exit` (exit window). Example: `exit-start-30`. The text must stay within 40 characters. Ad links carry `rel="noopener sponsored nofollow"` and open in a new tab.
- The original files and the scripts that draw them are in `Banners/` (see its `README.md`); each broker's `build.py` lists the claims, the source pages and the date they were read (2 Nov 2026). To change a banner, edit the `build.py`, run it, then copy the new `.webp` over the one in `public/images/banners/`.

**Left out on purpose (do not add without checking)**
- **Vida Markets "20% credit bonus" banners** (they exist in `Banners/vida/`): they say "Min. deposit $50" (Vida's own page), but through our partner link the bonus on this site needs $2,000 to $3,000 (`real_bonuses.py`), so the banner would contradict the site. Redo them with the partner terms first.
- **PrimeXBT "Welcome bonus up to $500"** (in `Banners/primexbt/`): this site lists PrimeXBT's Rewards Center instead, so the amounts would not match.
- **PU Prime** (banners in `Banners/pu-prime/`): it is not a broker on this site yet. Add it at `/admin/brokers` (or `real_brokers.py`) with its referral link first; until then `/go/pu-prime` has nowhere to send a visitor.
- Vida Markets' own site describes its services as "non-regulated" (read 2 Nov 2026). Decide whether you want to promote a non-regulated broker, and make sure its regulation status is shown clearly on its review page.

**Setting up ads for another broker**
1. Add the images to `frontend/public/images/banners/<broker-slug>/` (`.webp` recommended).
2. Add the broker and its offers to `PARTNER_BANNERS` in `config/banners.ts`; every strip, side ad and pop-up then picks it up.
3. Make sure the broker exists on the site so `/go/<broker-slug>` works and clicks are counted at `/admin/brokers`.
4. For one broker's review page only, use `scoped: { "<broker-slug>": <config> }` on `review-rectangle`; `scopedOnly: true` hides the slot everywhere else.

**Slot options:** `type: "image" | "iframe" | "script"`, `imageUrl`, `href`, `altText`, `imageWidth / imageHeight`, an optional phone `mobile` image, and for sliders `carousel: { slides, stageDesktop, stageMobile, startAt, intervalMs }`. Third-party `script` ads always run inside a sandboxed frame with no access to this site.

> The site works fine without ads: set `PARTNER_BANNERS_ON = false` and every ad disappears, nothing else changes.

---

## 14. Testing and quality

- **Backend:** `run-tests.bat` (or `cd backend && .venv\Scripts\python.exe -m pytest -q`). 163 tests (9 Dec 2026): settings-file loading (blank values fall back to defaults), the real-broker import and the offers import (idempotent, never touches your own settings), sign-up/login/rate limits, locked API, admin endpoints (brokers, bonuses, members, leads and CSV), click counting and bot filtering, referral-link rules (including the bulk loader `set-referral-links.bat`), lead capture (honeypot, 18+, consent, rate limit), Google Sheet hand-off, seed and migrations, market and news pipelines (including the one-month trend line on each quote), correlation. Providers are faked; no real network calls; a separate throw-away database.
- **Academy content check:** `cd frontend && npm run check:academy` (reads `content/academy/modules/`; fails on a long title, anchor or point, a missing "Risk:" point on a leverage slide, a broker name inside a lesson, a wrong answer index). Currently: 3 modules written, 18 slides, 9 checkpoint questions, 9 modules still to write.
- **Frontend:** `cd frontend && npm run typecheck && npm run lint && npm run build`. All clean. After deleting `.next`, run `npx next typegen` before `tsc`.
- **Click-tested in the build environment** (real backend + production frontend, outside internet blocked): sign-up/log-in/log-out; `/analysis` redirect for visitors; non-admin gets "not found" on `/admin`; saving a broker and seeing the public page change; Apply button -> `/go` redirect with the click counted and a bot not counted; lead form -> `/admin/requests` and CSV; quiz, calculators and progress; phone-width layout (no sideways scroll) on all public pages.
- **Not verified here - check these on your computer first:**
  1. `start-site.bat` and the other `.bat` files on Windows (written carefully, never run on Windows).
  2. `npm install` and the Docker database on your machine.
  3. Live data with your API keys (`check-market-data.bat`), and the TradingView widgets in a real browser.
  4. The Google Sheet hand-off with your own Sheet.
  5. The live TradingView charts inside academy lessons (Module 2 slide 5, Module 3 slide 6): the page, slide controls and sizes were checked, but the charts themselves were never seen painted.
  6. The new tickers, the three one-month heat maps and the crypto table (`/crypto`, `/stocks`, `/etfs`, `/currencies`): their settings were copied from TradingView's own widget builder and the frames were confirmed to load at full size, but the pictures were never seen painted. Open each page in a normal browser once. The homepage now has four more of these (the three strips and the S&P 500 heat map); with them blocked, the test browser showed empty boxes of the right size in the right order.
- **Security headers:** `next.config.ts` sends `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, `Strict-Transport-Security` and hides `X-Powered-By`. **No Content-Security-Policy yet** - TradingView widgets load scripts from other origins, so a policy must be tested in a real browser first.
- **Not measured:** Lighthouse / Core Web Vitals (run PageSpeed Insights after launch).

---

## 15. Open items and roadmap

**Owner decisions / content**
1. **Choose a site name** and update it everywhere (section 17), (the logo artwork is done; the text, the browser-tab icon and the share image still need the new name and mark).
2. **Verify the 12 imported brokers** and add your referral links and partner flags at `/admin/brokers` (section 10); add any other brokers you want.
3. **Re-check the public imported offers** before you promote them (each links to its broker's page and shows the date it was read, 23 or 2 Nov 2026) and confirm the partner rates with each broker's IB manager, add your own at `/admin/bonuses`, and read Exness's current page yourself (we could not): add an offer if it has one.
4. **Set the contact email** (`CONTACT_EMAIL`) and **social links** (`CHANNEL_URLS`).
5. **Review Terms, Privacy, About, Disclosure** with a qualified person; check the `/agent` wording matches your real process.
6. **Set up the leads Google Sheet** (section 10).
7. **Add real API keys** to `backend/.env` (Finnhub, NewsData.io, Twelve Data) and decide the data-licensing route before monetising (section 8).
8. **Advertising:** strips, side ads and pop-ups are on for Vida Markets, PrimeXBT and Xellion (section 13). Decide on PU Prime (add it as a broker first) and on bonus banners with the partner terms; confirm each offer on a banner is still live before you rely on it; once the per-placement report exists (`banner-placement-guide.md`, Phase 0) use it to see which placement works, and switch off any pop-up you find too pushy.
9. **Names and dates:** reviewer names / "reviewed on" dates per broker; author and dates for the academy chapters if you want them shown.
10. **Photos:** on 20 Oct 2026 the four home and page illustrations (`hero-learn`, `hero-compare`, `hero-bonus`, `about-laptop`) were replaced with original drawn illustrations (no third-party photos, no brand logos); on 21 Oct 2026 the three slider ones were redrawn in tall 2:3 format (`*-tall.webp`) because the wide ones were being cropped. On 21 Oct 2026 the homepage got three photos from your `Pictures` folder for the market sections and all five for the hero slider (see section 12); their source is unknown too, so confirm you may use them. The remaining photos (`classroom`, `desk-night`, `candles`, `bull-bear`) came from your folder and their source is unknown: confirm you have the right to use them or replace them.

**Academy to-do**
- **Write modules 4-12** (titles and topics are already in the roadmap). Planned order: 4-6, then 7-9, then 10-12. The 'Risk Management Math' module (10) is where the position-size and risk/reward calculators go.
- **Planned tools not built yet:** a market-hours clock (module 4); slides that name a tool not built yet show "An interactive tool for this slide is on its way".
- **Facts to verify before launch** (marked "Check this yourself" on the slide): whether a broker passes orders on or trades against you, negative balance protection, candle colour conventions, what tick volume means in forex.
- Lessons never name a broker, and never promise profit. They link to `/brokers` and the live market pages instead.
- Progress lives in the visitor's browser (`localStorage`, key `academy-path-v1`), so clearing browser data or switching device starts over. Accounts could store it later.

**Ideas that are half-prepared**
- *Trustpilot ratings on broker pages* - backend tables and endpoints exist; no page shows them yet.
- *Automatic bonus updates* - `POST /api/bonuses/sync` accepts offers from an external scraper (needs `SCRAPER_API_KEY`); no scraper is included. The 23 Oct 2026 offers were read by hand from each broker's own pages and loaded with `import-bonuses.bat`; a scheduled re-read is not set up.
- *News sentiment* - built, switched off (costs credits). It still reads the old `news_items` table, which the new news feature does not fill, so it would find nothing to score; decide whether to remove it or point it at the new stories before switching it on.

**Small known gaps**
- US market holidays are not tracked on the market boards.
- The live ticker's in-memory cache and rate limiters are per process (fine for one server; revisit before running several copies).
- The rate limiter is in memory too, so it resets when the backend restarts.
- The stocks, ETFs and futures pages show general news, not per-asset news.
- The scrolling price strips need no key (they are TradingView's). The old backend-driven live pair strip (`forex-ticker.tsx`, `/ws/ticker`) is no longer used by any page; the backend still fetches those forex prices when a Twelve Data key is set (`MARKET_DATA_API_KEY`), which uses up the free daily credits for nothing. Leave the key empty if you do not need it.
- `/etfs`, `/futures` and `/news` have no scrolling strip. To add one, see section 12.
- The trend lines on `/stocks`, `/etfs` and `/futures` need the Yahoo quote source. If Finnhub is set as the quote source they are simply not drawn.
- A currency-strength chart drawn by the site itself (from the ECB daily rates the correlation tool already fetches) would replace TradingView's heat map and work without any widget. Not built.

---

## 16. Not built, on purpose

These were in an earlier plan for a different, barchart-style site and are **not** part of this one: a site-wide search box, a watchlist, a "performance" panel, mega menus, options and tools pages, shadcn/Zustand/React Query, semantic news search (no vector column exists), an AI broker matchmaker, per-asset news, and the helper scripts `export-users.bat` / `clean-project.bat` (members are exported from `/admin/users` instead). Add them only if the owner asks.

---

## 17. Names that still need updating

When you decide on your site name, update all of these **in one step**:

| Where | What to change | Why it matters |
|---|---|---|
| `frontend/src/lib/site-config.ts` | `SITE_NAME_PARTS`, `SITE_TAGLINE`, `SITE_DESCRIPTION`, `CONTACT_EMAIL` | Every page title, the logo text, structured data |
| `frontend/src/config/logo.ts` and `frontend/public/images/logo/` | The logo files, their shape and the fallback words (done: Investing Do) | The logo in the header and footer |
| `frontend/src/app/icon.svg`, `apple-icon.tsx`, `opengraph-image.tsx` | Browser-tab icon, iPhone icon and social share image | Look of the site in tabs and shared links | Done 9 Dec 2026: all three use the D mark (`icon.svg` is a copy of `D_favicon.svg`). |
| `NEXT_PUBLIC_SITE_URL` | The real https address (at build time; the build stops without it, section 11) | Canonical links, sitemap, structured data, the www redirect |
| Login cookie name `site_session` | `backend/app/core/security.py` **and** `frontend/src/config/access.ts` | **Both must match**; renaming signs every member out |
| JWT issuer `broker-site` | `backend/app/core/security.py` | Tokens are validated against it |
| Window titles "Site backend" / "Site website" | `start-site.bat` **and** `stop-site.bat` | `stop-site.bat` finds the two windows by these titles |
| Database credentials | `docker-compose.yml`, `backend/.env.example`, `backend/app/core/config.py` default | Holds all existing data - only rename on a fresh database |
| Docker volume `site_pgdata` | `docker-compose.yml` | Renaming it makes the old database look empty |

> The Terms, Privacy, About and Disclosure pages and the footer read the name from `site-config.ts`, so a rename there is enough for them.

---

## 18. Your partner brokers and referral links

Every link the owner provides is kept here (no passwords or secret keys, ever). Add new ones to this table as you set up your partner brokers. The live values are entered at `/admin/brokers`; this table is your own record.

| What | Link / Value |
|---|---|
| Design inspiration | FXVibe - Forex Prop Firm React Next.js template (ThemeForest) |
| [BROKER_1 NAME] website | [ADD] |
| [BROKER_1 NAME] referral link | [ADD WHEN RECEIVED] |
| [BROKER_1 NAME] affiliate/IB account | [ADD] |
| [BROKER_2 NAME] website | [ADD] |
| [BROKER_2 NAME] referral link | [ADD WHEN RECEIVED] |
| Agent WhatsApp number | [ADD: https://wa.me/COUNTRYCODENUMBER] |
| Agent Telegram | https://t.me/investingdo |
| Facebook | https://www.facebook.com/investingdoinfo/ |
| X (Twitter) | https://x.com/Investingdoinfo |
| Instagram | https://www.instagram.com/investingdo/ |
| Leads Google Sheet webhook URL | [ADD AFTER SETUP] |
| Site domain | [ADD WHEN DECIDED] |

**Image folders**

```
frontend/public/images/            served by the website as /images/...
  (page images)                    hero-learn/compare/bonus and about-laptop (original illustrations), classroom, desk-night, candles, bull-bear (your own photos, licence to confirm)
  brokers/                         broker logos, one file per broker, named after the broker's slug (all 16 present). Listed in src/config/broker-logos.ts
  logo/                            the brand logo files (D_horizontal_light/dark etc.), listed in src/config/logo.ts
  banners/<broker-slug>/           banners for that broker (vida-markets, primexbt, xellion today; .webp)
```
