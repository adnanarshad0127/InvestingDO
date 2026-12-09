# [YOUR_SITE_NAME] - Project Guide

> **The one document about this project.** Give it to a person or an AI agent and they can understand what the website is, how it is built, which file does what, and where its data comes from.
> **Last checked against the code: [DATE].** File paths, routes, endpoints and settings below were checked against the project folder on that date. If you change the site, update this file.

**Contents:** 0 Rules for agents · 1 What this website is · 2 State today · 3 Architecture · 4 Run it · 5 Folder map · 6 "Which file do I edit to...?" · 7 Pages · 8 Data sources and APIs · 9 Accounts and access · 10 Brokers, referral links, leads · 11 SEO · 12 Design and branding · 13 Banners · 14 Testing · 15 Open items and roadmap · 16 Removed features and history · 17 Names that still need updating

---

## 0. Rules for an agent working on this project

1. **Secrets.** Never open, print, copy, commit or edit `backend/.env` or `backend/.auth_secret`. They hold the API keys and the login-signing secret, and the owner manages them. Variable *names* are in `backend/.env.example`; never put a key into code, docs or chat.
2. **Never run `docker compose down -v`** (or delete the Docker volume). It erases the database: members, leads, click history and every referral link.
3. **This is not the Next.js you remember.** The site uses Next.js 16.3 and React 19. `frontend/AGENTS.md` says to read the matching guide in `frontend/node_modules/next/dist/docs/` before writing framework code (for example `proxy.ts` replaces `middleware.ts`; `params` and `searchParams` are Promises).
4. **Do not call market or news providers from page code.** Pages read stored snapshots through the backend. Only the background jobs talk to providers (keeps the free plans alive; see section 8).
5. **Do not rename the login cookie or the JWT issuer** (section 17). Renaming them signs every member out and breaks the two files that must match.
6. **Referral links belong in the database, not in code.** They are set on `/admin/brokers`. Every "Apply Account" button goes through `/go/<slug>` so clicks are counted (section 10).
7. **Never invent facts** in broker reviews, dates, authors or ratings. Real content only; leave a gap and flag it.
8. **Check your work:** `cd frontend && npx tsc --noEmit && npx eslint src`, and `run-tests.bat` for the backend. Both are clean today.
9. **Keep this file true.** If a change makes a section wrong, fix the section.

---

## 1. What this website is

**[YOUR_SITE_NAME]** is a CFD and derivatives-focused markets and broker-comparison website, modelled on [barchart.com](https://www.barchart.com) (dense, light theme, blue brand colour, many small data panels). It has three jobs:

| Job | What the visitor gets | Pages |
|---|---|---|
| **Market data and news** | Stocks, ETFs, futures and currency boards, charts, an economic calendar, financial news | `/`, `/stocks`, `/etfs`, `/futures`, `/currencies`, `/news`, `/analysis` (members) |
| **Broker comparison (the business)** | Reviews and side-by-side comparison of regulated CFD/derivatives brokers, with "Apply Account" buttons that go through the owner's referral (IB / affiliate) links | `/brokers`, `/brokers/<broker>`, `/brokers/compare/...` |
| **Education and lead capture** | A 5-chapter trading academy, and a "Get matched by an agent" form that collects leads (name, phone, WhatsApp, Telegram) for a human agent | `/learn`, `/agent`, `/contact` |

**Phases**

1. *Finish the website* — pages, accounts, admin tools, SEO, branding.
2. *Add brokers and referral links* — the tooling is ready (section 10); add your partner brokers via `/admin/brokers`.
3. *Grow the network* — leads from `/agent`, member sign-ups tracked by `?ref=` / `?utm_source=`, social channels (Telegram, WhatsApp, Instagram, TikTok), optional ad banners.

**Audience:** retail CFD and derivatives traders looking for a broker. **Tone:** plain, factual, risk-aware (affiliate disclosure and risk warnings are on `/about`, `/terms`, `/privacy` and in the footer).

---

## 2. State today ([DATE])

**Working**
- All public pages in section 7, including live-style boards backed by stored snapshots, news with pictures, broker directory/reviews/comparisons.
- Member accounts (sign up, log in, log out), one members-only page (`/analysis`), an admin area (broker manager with referral links and click counts; member list).
- Click-counting redirect `/go/<broker>`; agent lead form `/agent` saved to the database.
- Full SEO layer (metadata, canonicals, sitemap, robots, structured data) — section 11.
- Backend test suite and a clean type-check and lint on the frontend.

**Placeholders and things only the owner can supply**
- **Site name and domain:** replace every `[YOUR_SITE_NAME]` in this guide and set the frontend variable `NEXT_PUBLIC_SITE_URL` to the real address wherever the site is built.
- **Referral links:** go to `/admin/brokers` and paste each partner broker's IB/affiliate link. Buttons go through `/go/<slug>` so every click is counted.
- **Partner brokers:** add your partner brokers via the admin panel. Mark them as partners so they appear first with a "Featured Partner" badge.
- **Social links:** Telegram, Instagram and TikTok are empty in `frontend/src/config/channels.ts` (a channel with no link is hidden on the live site). Set WhatsApp to your agent's number so the floating "Chat with an agent" button shows on every public page.
- **Leads Google Sheet:** built and tested, switched off until `LEADS_SHEET_WEBHOOK_URL` and `LEADS_SHEET_SECRET` are set in `backend/.env` (section 10).
- **API keys:** news and prices need real keys in `backend/.env` (Finnhub, NewsData.io, Twelve Data). Without them the site still runs: news shows an empty-state message, stock quotes fall back to Yahoo, and the forex strip stays still.
- **Banners:** configure your ad slots in `config/banners.ts` once you have your broker partners' banner creatives (section 13).
- **"My Watchlist"** box on the home page is a disabled "Coming soon" placeholder.
- **Sample data:** the "Performance" panel on `/analysis` uses fixed mock numbers (`components/performance-chart.tsx`).
- **Chapters** have no publish dates or named author; **broker reviews** have no named reviewer.
- **`/contact`** shows a placeholder email address; a branded address would build trust.

---

## 3. Architecture

```
 Browser
   |   pages (HTML)                     /api-proxy/*  and  /go/<slug>
   v                                          |
 Next.js 16 (frontend, port 3000) ------------+--(rewrites in next.config.ts)--+
   |  server components fetch                                                  |
   |  http://localhost:8000/api/...                                            v
   +------------------------------------------------------> FastAPI backend (port 8000)
                                                               |        |        |
        TradingView free embed widgets                         |        |        +--> background jobs (APScheduler)
        (run in the visitor's browser,                         |        |              fetch providers, store snapshots
         not through our servers)                              |        v
                                                               |   PostgreSQL 16 + pgvector (Docker, port 5432)
                                                               v
                                               Finnhub - NewsData.io - Yahoo Finance - Twelve Data - Frankfurter
```

- **Pages read, jobs write.** A page request never waits for a data provider: the background jobs store snapshots in the `cached_data` table (JSONB) and pages read the latest copy. If a snapshot is stale the page still answers instantly and a refresh runs in the background.
- **Accounts go through the website.** Browser calls to account endpoints use `/api-proxy/...`, which Next.js forwards to `http://localhost:8000/api/...`. The login cookie therefore belongs to the website's own address and works the same on localhost and the live domain with no extra CORS or cookie-domain settings.
- **Cached broker data.** Server-side broker fetches are cached for 1 hour with the tag `brokers`; saving a broker in the admin screens calls `POST /admin/revalidate` so the public pages update immediately.

**Stack**

| Layer | Technology |
|---|---|
| Frontend | Next.js 16.3.0 (App Router, Turbopack), React 19.2, TypeScript, Tailwind CSS v4 (no `tailwind.config`; tokens live in `globals.css`), shadcn/ui on `@base-ui/react`, framer-motion 13, Zustand 5 (small stores), TanStack React Query 5, lucide-react. Fonts: Inter and JetBrains Mono (`next/font/google`) |
| Backend | Python, FastAPI 0.115, SQLModel 0.0.22, asyncpg, Alembic 1.14, APScheduler 3.11, httpx, numpy, argon2-cffi (passwords), PyJWT (login tokens) |
| Database | PostgreSQL 16 with the pgvector extension (`pgvector/pgvector:pg16` in `docker-compose.yml`; development credentials only) |
| Charts and widgets | TradingView free embed widgets through one wrapper, `frontend/src/components/tradingview-widget.tsx` |
| Package managers | npm (frontend), pip with `backend/requirements.txt` (backend). Local venv is Python 3.10; the Docker image uses 3.12 |

---

## 4. Run it

### On Windows: double-click the `.bat` files in the project folder

| File | Use |
|---|---|
| `start-site.bat` | Starts Docker Desktop if needed, the database, applies migrations, adds any missing starter brokers, then opens two windows: API (port 8000) and Web (port 3000). Writes `start-site.log`. |
| `restart-site.bat` | Closes those two windows (and anything on ports 8000/3000) and runs `start-site.bat` again. Use after changing backend code or `.env`. |
| `run-tests.bat` | Runs the backend tests in a throw-away database; real data is never touched. |
| `make-admin.bat [email]` | Makes an existing member an administrator (they must have signed up first). |
| `export-leads.bat` | Writes `leads-export.csv` (agent-form leads). Personal data: git-ignored, do not share. |
| `sync-leads-sheet.bat` | Sends every lead in the database to the agent's Google Sheet. Safe to run again: leads already in the Sheet are skipped. |
| `export-users.bat` | Writes `members-export.csv` (member list). Personal data: git-ignored. |
| `check-market-data.bat` | One small call to each data provider to confirm the keys in `.env` work (prints OK / FAIL / SKIP, never the keys). |
| `check-news.bat` | Diagnoses the news pipeline. Writes `check-news.log`. |
| `clean-project.bat` | One-off clean-up that makes the folder deploy-ready (delete it after use). |

Open **http://localhost:3000** for the site and **http://localhost:8000/docs** for the API interactive docs.

### By hand (any OS)

```bash
# 1. Database (Docker required)
docker compose -p [YOUR_PROJECT_NAME] up -d --wait db
docker compose -p [YOUR_PROJECT_NAME] exec -T db psql -U [DB_USER] -d [DB_NAME] -c "CREATE EXTENSION IF NOT EXISTS vector;"

# 2. Backend
cd backend
python -m venv .venv
.venv\Scripts\python.exe -m pip install -r requirements.txt
copy .env.example .env
.venv\Scripts\python.exe -m alembic upgrade head
.venv\Scripts\python.exe -m app.db.seed
.venv\Scripts\python.exe -m uvicorn app.main:app --host 127.0.0.1 --port 8000

# 3. Frontend
cd frontend
npm install
npm run dev
```

### Backend settings (`backend/.env`; names only)

| Variable | Purpose | Default |
|---|---|---|
| `DATABASE_URL` | Postgres connection | the Docker dev database |
| `FINNHUB_API_KEY` | Stock/ETF quotes, earnings, news | empty (Yahoo fallback) |
| `NEWSDATA_API_KEY` | Gold and stocks news | empty |
| `MARKET_DATA_PROVIDER`, `MARKET_DATA_API_KEY` | Twelve Data forex prices for the live ticker | `twelvedata`, empty |
| `MARKET_DATA_ENABLED` | Master switch for all quote/news background jobs | `true` |
| `STOCK_QUOTE_PROVIDER` | `auto` / `finnhub` / `yahoo` | `auto` |
| `MARKET_REFRESH_MINUTES`, `NEWS_REFRESH_MINUTES`, `NEWSDATA_REFRESH_MINUTES`, `FOREX_POLL_MINUTES`, `FINNHUB_CALLS_PER_MINUTE` | Refresh cadence and rate-limit budget | 5, 30, 60, 15, 50 |
| `NEWS_ENRICH_IMAGES`, `NEWS_MIN_WITH_IMAGES` | Look up article pictures; minimum articles with a picture | `true`, 6 |
| `ANTHROPIC_API_KEY`, `ANTHROPIC_MODEL`, `SENTIMENT_ENABLED` | News sentiment scoring. **Off by default; costs real credits once on.** | off |
| `VOYAGE_API_KEY` | Reserved for future semantic search; unused | empty |
| `SCRAPER_API_KEY` | Shared secret for the external bonus/Trustpilot scraper | empty |
| `LEADS_SHEET_WEBHOOK_URL`, `LEADS_SHEET_SECRET` | The agent's Google Sheet webhook and shared secret. Both empty = off. | empty |
| `CORS_ORIGINS`, `BACKEND_PORT` | Allowed browser origins; port | `http://localhost:3000`, 8000 |
| `ENVIRONMENT`, `AUTH_SECRET`, `SESSION_DAYS`, `COOKIE_SECURE` | Login system. `ENVIRONMENT=production` makes `AUTH_SECRET` mandatory and turns on Secure cookies. | `development`, auto, 7 |

Frontend variables (baked in at build time): `NEXT_PUBLIC_API_BASE_URL` (default `http://localhost:8000`); `NEXT_PUBLIC_SITE_URL` — the site's real https address, used for canonical links, the sitemap, social cards and structured data.

### Deploying (checklist)

| Piece | What to do |
|---|---|
| Database | A managed Postgres with the `pgvector` extension. Its URL goes into `DATABASE_URL` in the `postgresql+asyncpg://...` form. |
| Backend | Build context is `backend/` (`backend/Dockerfile`, Python 3.12). `entrypoint.sh` runs `alembic upgrade head`, then `python -m app.db.seed`, then Uvicorn on `$PORT`. Set variables in the host's dashboard, never in files. |
| Backend variables | `ENVIRONMENT=production` and a long random `AUTH_SECRET`; `CORS_ORIGINS` = the website's real address; `DATABASE_URL`; the data keys. |
| Frontend | Build command `npm run build`, start `npm start`. Set `NEXT_PUBLIC_API_BASE_URL` and `NEXT_PUBLIC_SITE_URL` **before the build**; changing them later needs a rebuild. |
| After launch | Referral links at `/admin/brokers`; submit `/sitemap.xml` in Google Search Console; check each data provider's terms before monetising (section 8). |

---

## 5. Folder map

```
[YOUR_PROJECT_FOLDER]/
|- WEBSITE_GUIDE.md          THIS FILE
|- docker-compose.yml        Postgres + pgvector only
|- *.bat                     Windows helper scripts (section 4)
|- backend/                  FastAPI app (below)
|- frontend/                 Next.js app (below)
```

### Backend (`backend/`)

```
backend/
|- app/main.py               FastAPI app: CORS, startup/shutdown, mounts all routers under /api and /ws
|- app/api/deps.py           who is calling? get_current_user_optional / require_user / require_admin
|- app/api/routes/           one file per endpoint group
|    admin.py - admin_brokers.py - auth.py - brokers.py - go.py - leads.py - market.py - news.py
|    correlation.py - sentiment.py - bonuses.py - trustpilot.py - health.py
|- app/api/ws/ticker.py      WebSocket /ws/ticker: live forex prices every second
|- app/core/config.py        all settings (reads .env)    security.py    rate_limit.py
|- app/db/session.py         async engine/session    seed.py + seed_data.py  starter brokers
|- app/models/               SQLModel tables (section 8.4)
|- app/services/
|    broker_links.py         link validation, where a click goes, bot detection
|    cache_service.py        get/set snapshots in the cached_data table
|    news_service.py         fetch, de-duplicate, add pictures, store and serve news
|    lead_sheet.py           copies each new lead to the agent's Google Sheet
|    scheduler.py            APScheduler jobs
|    sentiment_service.py    optional Anthropic news-sentiment pipeline (off)
|    user_export.py          CSV export of members
|    market/                 clients.py, refresh.py, views.py, universe.py, hours.py, limiter.py, mentions.py
|- alembic/versions/         database migrations (never edit applied ones; add new ones)
|- tests/                    pytest files + fake_providers.py (no real network calls)
|- integrations/google-sheet/leads-sheet.gs   the script for the agent's Google Sheet
|- Dockerfile, .dockerignore, entrypoint.sh, requirements.txt, pytest.ini, .env.example
```

### Frontend (`frontend/`)

```
frontend/
|- package.json  next.config.ts  eslint.config.mjs  tsconfig.json  components.json (shadcn)  AGENTS.md
|- public/images/branding/   logo.png, logo-dark.png, logo-icon.png
|- public/images/brokers/    broker logos (svg/png)
+- src/
    |- proxy.ts              members-only redirect: no login cookie -> /login?next=...
    |- app/                  pages + layout.tsx, globals.css, robots.ts, sitemap.ts, app icons
    |- components/           shared UI (grouped below)
    |- config/               access.ts   banners.ts   channels.ts
    +- lib/                  data access, helpers and SEO (below)
```

**`src/components/` by use**

| Area | Files |
|---|---|
| Page shell | `site-nav.tsx`, `site-footer.tsx`, `site-search.tsx`, `mega-menu-markets.tsx`, `mega-menu-brokers.tsx`, `user-menu.tsx`, `logo.tsx`, `sidebar-banners.tsx`, `banner-slot.tsx`, `ad-carousel.tsx`, `section-heading.tsx`, `time-ago.tsx`, `auto-refresh.tsx` |
| Market boards | `market/*`: `data-table`, `tabbed-table`, `columns.ts`, `index-strip`, `asset-class-tiles`, `breadth-panel`, `sector-bars`, `diverging-bars`, `primitives`, `format.ts`, `live-status`, `market-unavailable`, `home-markets-today.tsx` |
| TradingView embeds | `tradingview-widget.tsx` (the one wrapper), `advanced-chart`, `economic-calendar`, `market-data-table`, `market-heatmap`, `market-screener`, `stock-hotlists`, `company-spotlight`, `technical-analysis-gauge`, `trading-signal-panel`, `market-hub.tsx`, `sliding-tape`, `ticker-tape.tsx` |
| News | `news-card`, `news-grid`, `news-list-grid`, `markets-news-tabs`, `news-thumbnail`, `news-empty-state`, `home-news-feed` |
| Brokers | `broker-showcase-card`, `broker-directory-filters`, `broker-quick-filters`, `broker-compare`, `broker-compare-table`, `broker-picker-slot`, `broker-faq`, `broker-logo`, `how-we-rank-brokers`, `scam-warning-signs`, `top-rated-badge`, `home-brokers-promo`, `brokers-promo-banner` |
| Leads and channels | `agent-request-form`, `contact-composer`, `social-channels`, `channel-icons`, `agent-chat-button` |
| Accounts | `auth/auth-form`, `auth-shell`, `password-field`, `admin/admin-tabs`, `admin/brokers-table`, `admin/broker-form`, `admin/broker-editor`, `admin/users-table` |
| Academy | `learn/learn-roadmap`, `learn/learn-progress`, `learn/quiz`, `learn/quiz-data.ts`, `learn/diagrams`, `learn/topic-prose`, `learn/leverage-calculator`, `learn/risk-reward-calculator` |
| Analysis extras | `correlation-tool` (members), `performance-chart` (mock numbers) |
| SEO | `json-ld.tsx` |
| UI kit | `ui/` shadcn primitives: `button`, `card`, `badge`, `skeleton`, `tilt-card`, `dropdown-menu` |

**`src/lib/` by use**

| File | Use |
|---|---|
| `api.ts` | Backend client: `request()`, `ApiError`, `getBrokers/getBroker` (1 h cache), `getRegisterUrl`, `BROKER_LINK_REL`, `getNews/getNewsFeed`, `getCorrelation`, `getWsUrl`, the `Broker` type |
| `market-api.ts`, `market-types.ts` | Fetch and types for `/api/market/*` |
| `auth.ts`, `use-auth.ts`, `auth-server.ts` | Account calls, auth hook, `getServerUser` / `requireMember` / `requireAdmin` |
| `admin-brokers.ts` | Browser calls to the admin broker endpoints |
| `lead.ts`, `countries.ts` | Agent-form rules and country dial codes |
| `site-config.ts` | **`BASE_URL`, `SITE_NAME`, `SITE_TAGLINE`, `SITE_LOGOS`** |
| `seo.ts` | `pageMetadata`, `fitTitle`, `fitDescription`, `pageSchema`, `ORG_ID`, `SITE_ID` |
| `broker-schema.ts`, `broker-faq.ts`, `broker-directory.ts` | Broker structured data, FAQ templates, card/filter shaping |
| `learn-content.tsx` | All academy text (`CATEGORIES`, `getCategory`) |
| Other | `ticker-context.tsx`, `tradingview-theme.ts`, `time.ts`, `utils.ts`, `providers.tsx`, `use-*.ts`, `store/learn-progress-store.ts` |

---

## 6. "Which file do I edit to...?"

| I want to... | Edit |
|---|---|
| Change the site name, tagline, domain or logo paths | `frontend/src/lib/site-config.ts`; replace images in `frontend/public/images/branding/` and `frontend/src/app/{icon,apple-icon,opengraph-image}.png` |
| Set the real domain for canonicals, sitemap and structured data | `NEXT_PUBLIC_SITE_URL` at build time |
| Change colours, corners, shadows | `:root { }` in `frontend/src/app/globals.css` |
| Change the page title / description | `TITLE` / `DESCRIPTION` constants at the top of that page's `page.tsx` |
| Add a link to the top menu | `NAV_LINKS` in `components/site-nav.tsx` |
| Add a link to the footer | `SITEMAP` arrays in `components/site-footer.tsx` |
| Add a new page | New `app/<name>/page.tsx` using `pageMetadata()` and `<PageJsonLd>`; add URL to `app/sitemap.ts`; link from menu or footer |
| Lock a page to logged-in members | Add path to `MEMBER_ONLY_PATHS` in `config/access.ts` **and** add a `layout.tsx` that calls `requireMember()` |
| Make someone an administrator | `make-admin.bat` (they must have signed up first) |
| Add or edit a broker, hide a broker, set a referral link | Log in as admin, open `/admin/brokers`. No code needed |
| Change the starter brokers' review text | `backend/app/db/seed_data.py`, then `python -m app.db.seed --force` |
| Make a broker a partner (listed first, "Featured Partner" badge) | `/admin/brokers`: the "Partner" button on the broker's row |
| Hide a broker without deleting it | `/admin/brokers`: the "Shown" / "Hidden" button on its row |
| Change the broker "last reviewed" date in the schema | `BROKER_REVIEWED_DATE` in `lib/broker-schema.ts` |
| See how many people clicked each broker | `/admin/brokers` (today / 7 days / 30 days / total) |
| Export leads or members | `export-leads.bat`, `export-users.bat` |
| Add Telegram / WhatsApp / Instagram / TikTok links | `CHANNEL_URLS` in `config/channels.ts` |
| Set the agent's WhatsApp number | `CHANNEL_URLS.whatsapp` in `config/channels.ts` written as `https://wa.me/<digits only>` |
| Turn on an advertising banner | `config/banners.ts` (section 13) |
| Add or edit academy lessons or quizzes | `lib/learn-content.tsx` and `components/learn/quiz-data.ts` |
| Change which stocks and ETFs the movers tables follow | `backend/app/services/market/universe.py` |
| Change refresh speeds or switch background jobs off | `.env` settings in section 4 (`MARKET_DATA_ENABLED=false` = no outside calls) |
| Add a backend endpoint | New file in `backend/app/api/routes/`, then `app.include_router(...)` in `backend/app/main.py` |
| Change the database | New Alembic migration in `backend/alembic/versions/` and update the model in `backend/app/models/` |
| Edit the Terms / Privacy / About text | `SECTIONS` in `app/terms/page.tsx` / `app/privacy/page.tsx`; text inline in `app/about/page.tsx` |
| Edit the Contact page cards | `CHANNELS` in `app/contact/page.tsx` |

---

## 7. Pages

| Route | File | What it shows | Data | Access |
|---|---|---|---|---|
| `/` | `app/page.tsx` | Live forex strip, market summary, quote tables, sidebar, broker promo, financial news | TradingView widgets; WebSocket `/ws/ticker`; `/api/market/quotes`; `/api/news` | public |
| `/stocks` | `app/stocks/page.tsx` | Index strip, stock movers, near-52-week highs/lows, chart, heat map, hotlists, earnings, news | `/api/market/stocks` + TradingView | public |
| `/etfs` | `app/etfs/page.tsx` | Index strip, ETF tables and performance, asset-class tiles, gauge, news | `/api/market/etfs` + TradingView | public |
| `/futures` | `app/futures/page.tsx` | Futures board with open/closed status, chart, news | `/api/market/futures` + TradingView | public |
| `/currencies` | `app/currencies/page.tsx` | Live forex chart, currency heat map, live rates table, news, economic calendar | TradingView; `/api/news?category=forex` | public |
| `/news` | `app/news/page.tsx` | Top stories, tabbed categories, about a week of backlog | `/api/news` | public |
| `/analysis` | `app/analysis/page.tsx` + `layout.tsx` | Advanced chart, performance (mock), economic calendar, correlation tool, heat map, movers, screener, news | TradingView; `/api/correlation` | **members only**, noindex |
| `/brokers` | `app/brokers/page.tsx` | Directory: filters, top-3 showcase, how we rank, list, scam warning signs | `/api/brokers` | public |
| `/brokers/[slug]` | `app/brokers/[slug]/page.tsx` | Full review: verdict, regulation, conditions, deposits, red flags, FAQ, Apply Account | `/api/brokers/<slug>` | public |
| `/brokers/compare`, `/brokers/compare/[pair]` | `app/brokers/compare/...` | Pick two brokers; side-by-side comparison | `/api/brokers` | public |
| `/learn`, `/learn/[chapter]` | `app/learn/...` | Trading academy, 5 chapters, quizzes, calculators, progress saved in the browser | `lib/learn-content.tsx` (static) | public |
| `/agent` | `app/agent/page.tsx` | "Get matched by an agent" lead form + social channels | `POST /api/leads` | public |
| `/about` `/contact` `/terms` `/privacy` | `app/<name>/page.tsx` | Static pages (About holds the affiliate disclosure) | static | public |
| `/login`, `/signup` | `app/login`, `app/signup` | Account forms | `/api-proxy/auth/*` | public, noindex |
| `/admin/brokers`, `/admin/brokers/[id]` | `app/admin/brokers/...` | Broker manager: list, add/edit, show/hide, referral link, click counts | `/api/admin/brokers*` | **admin only** |
| `/admin/users` | `app/admin/users/page.tsx` | Member list with CSV export | `/api/admin/users` | **admin only** |
| `/go/<slug>` | rewrite in `next.config.ts` | Count the click, redirect to referral link or broker website | `/api/go/<slug>` | public, not a page |

Main menu (`NAV_LINKS`): Home, Stocks, ETFs, Futures, Currencies, Brokers, Investing (opens the markets mega menu; links to `/analysis`, shows a lock for logged-out visitors), News, Learn. Right of it: Contact. The header also has a highlighted "Get Agent Access" button to `/agent?source=header`.

---

## 8. Data sources and APIs

### 8.1 Where each page's data comes from

| Data | Source | How it reaches the page | Freshness |
|---|---|---|---|
| Forex prices in the live strip | Twelve Data (REST + WebSocket) | Backend keeps 7 pairs in memory; `/ws/ticker` pushes every second | forex hours only |
| Stock and ETF quotes, movers | Finnhub or Yahoo Finance fallback | Background job -> `cached_data` -> `/api/market/*` | every 5 min while US market is open, hourly otherwise |
| Indices, futures | Yahoo Finance (unofficial, no key) | Background job -> `/api/market/futures` | every 10 min while open, 1-2 h otherwise |
| Earnings, 52-week range, market cap | Finnhub | Background job (6 h / 24 h) | daily-ish |
| News | Finnhub (main, forex, crypto, merger) and NewsData.io (gold, stocks) | Background job -> `cached_data` -> `/api/news` | Finnhub every 30 min; NewsData every 60 min (12 h late on free plan) |
| Correlation | Frankfurter (ECB rates), computed in `correlation.py` | Cached 15 min | daily rates |
| Charts, heat maps, screener, calendar | **TradingView free embed widgets** | Load in the visitor's browser (iframes) | live, per TradingView |
| Brokers | **Our database**, seeded from `seed_data.py`, edited at `/admin/brokers` | `/api/brokers`, cached by Next.js for 1 h | as edited |
| Academy | Static code (`learn-content.tsx`) | build time | - |
| Performance panel on `/analysis` | **Mock numbers in code** | - | not real |

**Licensing and limits (read before monetising).** Finnhub's free plan is non-commercial; NewsData's free plan is rate-limited and 12 hours late; Yahoo's endpoints are unofficial and unlicensed for redistribution; Twelve Data's free plan is 800 credits a day. TradingView widgets are free to embed with attribution. Confirm each provider's terms before the site earns money.

**TradingView free embed symbols that work:** `TVC:` metals and oil (e.g. `TVC:USOIL`), `CAPITALCOM:`, `OANDA:`, `FOREXCOM:`, `FX:`, `FX_IDC:`, US stocks and ETFs (`NASDAQ:AAPL`, `AMEX:SPY`), `BITSTAMP:` crypto, `FRED:` yields. **These fail:** `CBOE:VIX`, `TVC:VIX`, `TVC:NI225`, exchange futures (`NYMEX:CL1!`, `COMEX:GC1!`, `CME_MINI:ES1!`). Widgets are cross-origin iframes — give them real hex colour values, not CSS variables.

### 8.2 Backend endpoints (all under `/api` unless noted)

| Method and path | Access | Purpose |
|---|---|---|
| `GET /health` | public | Health check |
| `GET /brokers`, `GET /brokers/{slug}` | public | Active brokers; one broker |
| `GET /go/{slug}?src=` | public | Count click, redirect to referral link |
| `POST /leads` | public (rate-limited, honeypot, age check, consent) | Save an agent-form lead |
| `POST /auth/register`, `POST /auth/login`, `POST /auth/logout`, `GET /auth/me` | public | Accounts |
| `GET /admin/users`, `GET /admin/users.csv` | admin | Member list and export |
| `GET/POST /admin/brokers`, `GET/PUT/PATCH /admin/brokers/{id}` | admin | Broker manager |
| `GET /market/stocks`, `/etfs`, `/futures`, `/quotes?symbols=`, `/status` | public (30 s cache) | Market snapshots |
| `GET /news?category=general\|forex\|crypto\|merger\|gold\|stocks&limit=` | public | Stored headlines |
| `GET /news/status` | public | Provider info, last refresh, counts |
| `GET /correlation?pair1=EUR/USD&pair2=GBP/USD&days=` | **members** | Pair correlation |
| `GET /sentiment` | **members** | News sentiment summary |
| `GET /bonuses`, `POST /bonuses/sync` | public / scraper key | Deposit-bonus listings (no page uses this yet) |
| `GET /trustpilot/{domain}`, `POST /trustpilot/sync` | public / scraper key | Trustpilot data (no page uses this yet) |
| `WS /ws/ticker` | public | Live forex prices, one batch per second |

Interactive documentation: `http://localhost:8000/docs`.

### 8.3 Background jobs
Quotes: a one-minute tick runs whichever boards are due; Finnhub calls share one limiter (50/min). News refresh every `NEWS_REFRESH_MINUTES`. Correlation warm-up every 15 min. Sentiment every 10 min **only** if `SENTIMENT_ENABLED=true`. All switched off by `MARKET_DATA_ENABLED=false`.

### 8.4 Database tables
`brokers` (review content, `affiliate_ib_link`, `website_url`, `is_active`), `broker_clicks` (no personal data), `users` (argon2 hash only; `is_admin`, `is_active`, `source`), `leads` (personal data; no public read endpoint), `cached_data` (key + JSONB snapshot + refreshed_at), `news_items` (sentiment + vector column), `bonus_listings`, `trustpilot_profiles`, `trustpilot_reviews`. Migrations are in `backend/alembic/versions/`.

---

## 9. Accounts and access

- **Sign up / log in** at `/signup` and `/login`. The login is a signed JWT in an httpOnly cookie (see section 17 for the cookie name; default 7 days). Passwords are stored only as argon2id hashes.
- **Three kinds of visitor:** anonymous (everything public), member (`/analysis`, correlation, sentiment), administrator (`/admin/*`).
- **Where it is enforced:** `config/access.ts` lists locked paths; `src/proxy.ts` redirects no-cookie visitors to `/login?next=...`; the page's `layout.tsx` calls `requireMember()` / `requireAdmin()`; and the API itself locks data. A made-up cookie gets nowhere.
- **Make an admin:** sign up on the site, then run `make-admin.bat your@email`.
- **Referral tracking:** `?ref=` / `?utm_source=` on sign-up and agent-form URLs are stored in `users.source` and `leads.source`.

---

## 10. Brokers, referral links and leads (the business part)

**The flow:** visitor clicks *Apply Account* -> browser opens `/go/<broker>?src=<button>` -> API counts the click (no personal data, bots ignored) -> redirects to **your referral link**, or to the broker's own website while no link is saved.

**Why it works this way:** the link is not written into pages, so changing it at `/admin/brokers` updates every button at once.

**Adding brokers and links (no code)**
1. Make yourself admin (section 9) and open `/admin/brokers`.
2. *Add broker* or open an existing one.
3. Paste the referral link (must start with `https://`). Add `website_url` and the logo path (`/images/brokers/<file>`; put the file in `frontend/public/images/brokers/`).
4. Fill the review fields. Use real, sourced facts only.
5. Save. Public pages refresh immediately. *Hide* a broker to remove it from public pages while keeping its data and click history.

**Rules built into the code**
- All outbound broker links carry `rel="noopener sponsored nofollow"`.
- `getRegisterUrl(broker, source)` returns `/go/<slug>?src=<source>`; always use it for a new button, with a short `source` name such as `card`, `review` or `compare`.
- The affiliate disclosure and CFD risk warning must stay on `/about`, `/terms`, `/privacy` and in the footer.

**Partner brokers.** Brokers with `is_partner = true` appear first with a gold "Featured Partner" badge. To change who is a partner: `/admin/brokers` > Partner button. The partner flag is never overwritten by `seed --force`. A partner's rating is not changed by the flag.

**Leads ("Get matched by an agent")** — `/agent` collects name, phone, WhatsApp, Telegram, optional DOB and gender, interests, preferred contact, with age (18+) and consent checks. Stored in `leads`. Run `export-leads.bat` to get a CSV.

**"Chat with an agent" button** — once `CHANNEL_URLS.whatsapp` holds `https://wa.me/<number>`, a floating button appears on every public page. With no number it is hidden.

**Sending leads to a Google Sheet** — every new lead is copied automatically. Setup (5 min):
1. Create a Google Sheet. Extensions > Apps Script; paste `leads-sheet.gs`.
2. Change the `SECRET` line to a long random string.
3. Run the `setup` function and allow access.
4. Deploy as Web app (Execute as: Me; Who has access: Anyone). Copy the link.
5. Set `LEADS_SHEET_WEBHOOK_URL` and `LEADS_SHEET_SECRET` in `backend/.env`, then `restart-site.bat`.
6. Share the Sheet with the agent as Editor.
7. Resend old leads with `sync-leads-sheet.bat`; submit the `/agent` form to test.

**Growth tools already in place:** the `/go` click report, `?ref=` / `?utm_source=` capture, social-channel cards, ad-banner slots (section 13).

---

## 11. SEO

- `lib/seo.ts`: `pageMetadata()` builds title, description, canonical, Open Graph and Twitter tags; `fitTitle()` / `fitDescription()` keep titles within 60 characters and descriptions 130-160 characters.
- `components/json-ld.tsx` + `pageSchema()`: structured data on every public page (WebPage, breadcrumbs, ItemList on `/brokers` and `/learn`, Article on chapters, Review/FAQ on brokers, linked Organization + WebSite graph on the home page).
- `app/sitemap.ts` (all public URLs), `app/robots.ts` (disallows `/admin/`, `/api-proxy/`, `/go/`), favicon, Apple icon, share image.
- Login, sign-up, `/analysis` and admin are `noindex`. Reversed comparison URLs canonicalise to the alphabetical one.
- Exactly one `<h1>` per page, no heading jumps, alt text on every image, semantic landmarks.

**Still to do:** set `NEXT_PUBLIC_SITE_URL`; add social links (they become `sameAs` automatically); add chapter publish dates, author name, named broker reviewer; after launch submit `/sitemap.xml` to Google Search Console and run PageSpeed Insights.

---

## 12. Design and branding

- **Brand:** name `[YOUR_SITE_NAME]`; tagline `[YOUR_TAGLINE]`. Logo files in `frontend/public/images/branding/` (`logo.png` on light backgrounds, `logo-dark.png` for the nav bar, `logo-icon.png` square). Component: `components/logo.tsx`. Paths in `SITE_LOGOS` in `lib/site-config.ts`.
- **Theme:** one source of truth, `frontend/src/app/globals.css`. Edit only the values in `:root { }`; do not rename anything in `@theme inline { }`.

| Token | Class | Value | Use |
|---|---|---|---|
| `--page-bg`, `--surface` | `bg-page-bg`, `bg-surface` | `#ffffff` | Page and cards |
| `--surface-inverse` | `bg-surface-inverse` | `[YOUR_NAV_COLOR]` | Top navigation bar |
| `--accent`, `--accent-dark` | `text-accent`, `bg-accent` | `[YOUR_BRAND_COLOR]`, darker | Brand colour: links, active items |
| `--accent-strong` | `bg-accent-strong` | `[YOUR_HIGHLIGHT_COLOR]` | Highlight colour (header button, badges) |
| `--text`, `--text-muted`, `--text-inverse` | `text-text`... | `#000`, `#4b5563`, `#fff` | Text |
| `--line` | `border-line` | `#e5e7eb` | Borders |
| `--status-up`, `-down`, `-warn` | `text-status-up`... | `#16a34a`, `#dc2626`, `#d97706` | Gain, loss, warning |
| `--radius` | `rounded-*` | `0.625rem` | Corner radius |

- Fonts: Inter (body) and JetBrains Mono (numbers) in `app/layout.tsx`.
- TradingView widgets are iframes — give them real hex colour values, not CSS variables. There is no dark theme.
- Layering (z-index): sidebar banners 40, nav 50, mobile backdrop 60, drawer 70, search and dialogs 80.
- After a visual change, look at `/` (nav, banner, tables), `/brokers` (cards, filters), `/contact` (form) and finish with `npm run build`.

---

## 13. Banners (ad slots and sliders)

`config/banners.ts` defines the slots; `components/banner-slot.tsx` draws them; `components/ad-carousel.tsx` is the slider. In development a disabled slot shows a dashed box with its name; on the live site it shows nothing.

**Setting up banners for your partner brokers**
1. Add banner images to `frontend/public/images/banners/<broker-slug>/`.
2. Define slots in `config/banners.ts`.
3. For exclusive broker pages (e.g. `/brokers/your-broker`), add to `EXCLUSIVE_PAGES` so only that broker's banners show there.
4. All banner links should go through `/go/<slug>?src=banner` so every click is counted in `/admin/brokers`.

**Slot config options**
- Plain slot: `enabled`, `type: "image" | "iframe" | "script"`, `imageUrl`, optional `href`, `altText`, `imageWidth / imageHeight`, `heightDesktop / heightMobile`, `mobile` (phone image), `format` (`wide`, `rectangle`, `skyscraper-left`, `skyscraper-right`).
- Slider slot: `carousel: { slides, stageDesktop, stageMobile, startAt?, intervalMs? }`.
- `scoped: { <broker-slug>: <config> }` swaps in that advertiser's content on their exclusive page.
- `scopedOnly: true` means the slot only appears on the scoped page.
- Banner links carry `rel="noopener sponsored nofollow"` like the Apply Account links.

> **TODO:** Add your partner broker banner creatives and configure slots in `config/banners.ts`. The site works fine without banners — leave all slots disabled until you have creatives.

---

## 14. Testing and quality

- **Backend:** `run-tests.bat` (or `cd backend && .venv\Scripts\python.exe -m pytest -v`). Tests cover: Google Sheet hand-off, auth (sign-up, login, rate limits), locked API, admin endpoints, broker links and click counting, market data pipelines, news. Providers are faked; no real network calls; a separate test database.
- **Frontend:** `cd frontend && npx tsc --noEmit` and `npx eslint src` (both should be clean). `npm run build` needs internet and the API reachable; after deleting `.next` run `npx next typegen` before `tsc`.
- **Manual checks after big changes:** sign up and log in; `/analysis` redirects logged-out visitors to `/login`; a non-admin gets "not found" on `/admin`; save a referral link, click Apply Account, see the count rise; submit the agent form and run `export-leads.bat`; every URL in `/sitemap.xml` returns 200 with one `<h1>`.
- **Security headers:** `next.config.ts` sends `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, `Strict-Transport-Security`, hides `X-Powered-By`. **No Content-Security-Policy yet** — TradingView widgets load scripts from other origins, so a policy must be tested in a real browser first.
- **Not measured:** Lighthouse / Core Web Vitals (run PageSpeed Insights after launch). TradingView tables should be eyeballed in a real browser.

---

## 15. Open items and roadmap

**Owner decisions / content**
1. **Choose a site name** and update `frontend/src/lib/site-config.ts` (`SITE_NAME`, `SITE_TAGLINE`), logos in `frontend/public/images/branding/`, the three PNGs in `src/app/` (favicon, Apple icon, share image), and `NEXT_PUBLIC_SITE_URL` at build time.
2. **Add your partner brokers** via `/admin/brokers` — name, logo, review fields, referral link, mark as partner.
3. **Set social links** in `config/channels.ts` (Telegram, WhatsApp, Instagram, TikTok).
4. **Set up the leads Google Sheet** (section 10).
5. **Add real API keys** to `backend/.env` (Finnhub, NewsData.io, Twelve Data).
6. **Set a branded email** for `/contact`.
7. **Add broker banner creatives** and configure in `config/banners.ts` (section 13).
8. **Verify all broker facts** before launch — regulators, leverage, spreads, deposits. Check on each regulator's own register and the broker's own legal pages.
9. **Chapter dates, author name, named broker reviewer** — add before publishing.
10. **Decide the data licensing route** before monetising (section 8).

**Product ideas already half-prepared**
- *Watchlist / portfolio* — accounts exist; the home sidebar box is a placeholder.
- *Bonuses and Trustpilot ratings on broker pages* — backend tables and endpoints exist; no page shows them yet.
- *News sentiment* — built, switched off (costs credits).
- *Semantic search over news* — vector column exists, unused.
- *AI "broker matchmaker"* — not built.
- *Real performance panel* on `/analysis` (replace the mock numbers).

**Small known gaps**
- The Markets mega menu has a "Trade Ideas" link to `/analysis#trade-ideas`, which has no matching section.
- The search overlay (Ctrl/Cmd+K) has no Tab focus trap.
- The Stocks, ETFs and Futures hubs show the `general` news category; a per-asset feed needs a backend change.
- US market holidays are not tracked.
- The live ticker's in-memory cache and rate limiters are per process (fine for one server; revisit before running multiple instances).

---

## 16. Removed features and history

- **Options page — removed.** No licensed free options feed exists; it had only sample data. `/options` redirects to `/`.
- **Tools page (12 calculators) — removed.** `/tools` redirects to `/`. The academy keeps its own two calculators inside `/learn`.
- **Reliability hardening:** `localhost` mapped to `127.0.0.1` (Windows IPv6 fix); pages time out after 8 s; `error.tsx` handles a down API.

---

## 17. Names that still need updating

When you decide on your site name, update all of these **in one step**:

| Where | What to change | Why it matters |
|---|---|---|
| `frontend/src/lib/site-config.ts` | `SITE_NAME`, `SITE_TAGLINE`, `BASE_URL` fallback | Every page title, tagline and canonical URL |
| `frontend/public/images/branding/` | `logo.png`, `logo-dark.png`, `logo-icon.png` | Every logo on the site |
| `frontend/src/app/` | `icon.png`, `apple-icon.png`, `opengraph-image.png` | Browser tab icon and social share image |
| Login cookie name | `backend/app/core/security.py` **and** `frontend/src/config/access.ts` | **Both must match**; renaming signs every member out |
| JWT issuer | `backend/app/core/security.py` | Tokens are validated against it |
| `start-site.bat` window titles | used by `restart-site.bat` to find and close windows | If you rename, update both `.bat` files together |
| Database credentials | `docker-compose.yml` and `backend/.env` | Holds all existing data — only rename on a fresh database |

> **Rename in one step.** After renaming the cookie or JWT issuer, every member will be signed out and will need to log in again.

---

## 18. Your partner brokers and referral links

Every link the owner provides is kept here (no passwords or secret keys, ever). Add new ones to this table as you set up your partner brokers.

| What | Link / Value |
|---|---|
| Reference design | https://www.barchart.com |
| [BROKER_1 NAME] website | [ADD] |
| [BROKER_1 NAME] referral link | [ADD WHEN RECEIVED] |
| [BROKER_1 NAME] affiliate/IB account | [ADD] |
| [BROKER_2 NAME] website | [ADD] |
| [BROKER_2 NAME] referral link | [ADD WHEN RECEIVED] |
| Agent WhatsApp number | [ADD: https://wa.me/COUNTRYCODENUMBER] |
| Agent Telegram | [ADD] |
| Leads Google Sheet webhook URL | [ADD AFTER SETUP] |
| Site domain | [ADD WHEN DECIDED] |

**Image folders**

```
frontend/public/images/            served by the website as /images/...
  branding/                        [YOUR_SITE_NAME] logos
  brokers/                         broker logos (one file per broker)
  banners/
    [broker-slug]/                 banners for that broker (.webp recommended)
      drafts/                      PNG originals and preview sheets
```

A new broker's banners get their own folder under `banners/` (for example `banners/broker-a/`).
