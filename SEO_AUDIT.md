# SEO audit and fixes: Investing Do

Date: 9 Dec 2026. Branch: `feature/seo` (nothing pushed, nothing deployed). Everything below was measured on a production build of this code running on a test machine, with a test database that holds the 16 real brokers (plus 3 "sample" brokers that are hidden from search on purpose). Nothing was checked against the live site, because it is not live yet.

## 1. Result in one table

| | Before | After |
|---|---|---|
| Problems found by the crawler (160 sitemap URLs + noindex pages + redirects + robots.txt) | 752 | 0 |
| Warnings | not counted | 12 (all "the same advertisement appears more than once on a page", see section 7) |
| Pages with a title of 45 to 60 characters | 16 of 160 | 160 of 160 |
| Pages with a description of 130 to 160 characters | 33 of 160 | 160 of 160 |
| Pages with a unique title and a unique description | not checked | 160 of 160 |
| Pages with a share image (`og:image`, `twitter:image`) | 1 of 160 | 160 of 160 |
| Pages with a heading jump (h1 to h3, h2 to h4) | 20 | 0 |
| Pages with structured data (JSON-LD) | 157 of 160 (`/terms`, `/privacy`, `/disclosure` had none) | 160 of 160, each with a page node and breadcrumbs (the home page has the page node and no breadcrumb, as it should) |
| Production build with a missing or test address | built silently with `localhost` | stops with a clear message (tested with 10 bad addresses) |
| Lighthouse SEO score (home, one broker page, bonuses) | not run | 100, 100, 100 |

"Before" numbers come from `baseline.json`, the same crawler run on the code as it was this morning.

## 2. Route inventory

Every route in `frontend/src/app`, plus the rewrites and redirects in `next.config.ts` and `proxy.ts`.

| Route | File | Class | Notes |
|---|---|---|---|
| `/` | `app/page.tsx` | Indexable | Organization + WebSite + WebPage graph |
| `/brokers` | `app/brokers/page.tsx` | Indexable | Listing with ItemList |
| `/brokers/<slug>` (16 real) | `app/brokers/[slug]/page.tsx` | Indexable | Review. Sample brokers (`is_sample`) are `noindex` and not in the sitemap |
| `/brokers/compare` | `app/brokers/compare/page.tsx` | Indexable | Picker page |
| `/brokers/compare/<a>-vs-<b>` (120) | `app/brokers/compare/[pair]/page.tsx` | Indexable (thin, see section 8) | Canonical order is alphabetical; the reverse order answers 308 |
| `/bonuses` | `app/bonuses/page.tsx` | Indexable | |
| `/learn`, `/learn/<chapter>` (5) | `app/learn/...` | Indexable | |
| `/academy`, `/academy/<module>` (3 written, 9 "coming soon" have no page) | `app/academy/...` | Indexable | |
| `/stocks`, `/etfs`, `/futures`, `/currencies`, `/crypto` | `app/<name>/page.tsx` | Indexable | Market tools, little written text |
| `/agent` | `app/agent/page.tsx` | Indexable | Lead form. `?source=` and `?ref=` links all canonicalise to `/agent` |
| `/about`, `/contact`, `/disclosure`, `/terms`, `/privacy` | `app/<name>/page.tsx` | Indexable | Trust pages |
| `/news` | `app/news/page.tsx` | **noindex**, not in sitemap | Feed of other publishers' headlines (section 9) |
| `/login`, `/signup` | `app/login`, `app/signup` | **noindex** | Crawlable on purpose so the noindex is read |
| `/analysis` | `app/analysis/page.tsx` | **noindex**, members only | Visitors without a login cookie get 307 to `/login?next=...` (`proxy.ts`) |
| `/admin/*` (6 pages) | `app/admin/...` | **noindex**, administrators only | `robots.txt` also disallows it |
| `/admin/revalidate` | `app/admin/revalidate/route.ts` | Not a page (POST, 403 for non-admins) | |
| any missing address | `app/not-found.tsx` | **noindex**, status 404 | Now has useful links |
| error screen | `app/error.tsx` | Not a page | Shows no technical details to visitors |
| `/robots.txt`, `/sitemap.xml`, `/manifest.webmanifest` | `app/robots.ts`, `app/sitemap.ts`, `app/manifest.ts` | Not pages | Manifest is new |
| `/opengraph-image`, `/icon.svg`, `/apple-icon` | `app/opengraph-image.tsx`, `app/icon.svg`, `app/apple-icon.tsx` | Not pages | Share card, favicon, iPhone icon |
| `/api-proxy/*` | rewrite in `next.config.ts` | Not a page | Goes to the backend; disallowed in `robots.txt` |
| `/go/<slug>` | rewrite in `next.config.ts` | Redirect (backend, `X-Robots-Tag: noindex`) | Counts the click, then leaves the site; disallowed in `robots.txt` |
| other host (www / non-www) | redirect in `next.config.ts` | Redirect 308 | New |
| plain http | redirect in `next.config.ts` | Redirect 308 | New |
| trailing slash (`/brokers/`) | Next.js built in | Redirect 308 | Already worked |
| reversed comparison (`b-vs-a`) | `compare/[pair]/page.tsx` | Redirect 308 | Already worked |

There were no stub folders or test pages in `app/` (no empty folders, nothing named test, demo or design), so nothing had to be removed.

## 3. What was wrong, and what was changed

Counts are from the first crawl of the unchanged code.

| Route | File | Class | Problem | Fix |
|---|---|---|---|---|
| All 159 indexable pages except the home page | `lib/seo.ts`, `app/layout.tsx` | Indexable | No `og:image` or `twitter:image`. A page that sets its own Open Graph block replaces the layout's, and the share image lived only in the layout | `pageMetadata()` always adds an image (the site card, or a page's own) to both Open Graph and Twitter |
| 144 pages | every `page.tsx` | Indexable | Title not 45 to 60 characters (for example `/about` was 20, `/contact` 22, `/terms` 24) | Every title rewritten. `pickTitle()` chooses the longest wording that fits for broker, comparison, lesson and module pages |
| 127 pages | every `page.tsx` | Indexable | Description not 130 to 160 characters; 17 were cut off with "..." | Every description rewritten. `buildDescription()` adds whole sentences and never cuts one |
| 16 broker reviews | `brokers/[slug]/page.tsx`, `lib/seo.ts` | Indexable | Article structured data had no headline, author, publisher or image (32 findings) | `pageSchema({ type: "Article" })` adds them. Dates and a named author are added only when they exist |
| `/bonuses` and 16 broker reviews | `bonus-row.tsx`, `brokers/[slug]/page.tsx` | Indexable | Heading jumped from h1 to h3 (17 pages) | The headings are now h2, with the exact same styling (the screenshots of the first screen are pixel-identical) |
| 3 lessons | `components/academy/calculators.tsx` | Indexable | Heading jumped from h2 to h4 | h3, same styling |
| `/terms`, `/privacy`, `/disclosure` | the three `page.tsx` | Indexable | No structured data | WebPage + BreadcrumbList |
| `/bonuses` and the promotions block of 16 reviews | `components/bonus-row.tsx` | Indexable | **The details of each offer (summary, conditions, "Claim offer", "Read review" and "Offer terms" links) only existed after a click** | The panel is always in the page and only hidden until opened. 30 of 30 panels are now in the HTML; opening a row still works (tested in a browser) |
| Home and the market, brokers, bonuses and academy pages | `banner-slot.tsx`, `ad-carousel.tsx` | Indexable | Banner links were named only by their picture's alt text; nothing told a screen-reader user that it is an advertisement that opens a new tab | Name is now "<ad text> (advertisement, opens in a new tab)" |
| Broker review, `/bonuses` | `apply-button.tsx`, `bonus-row.tsx` | Indexable | Two buttons for the same broker had the same spoken name | `detail` option ("sidebar", or the offer's name). "Read review" and "Offer terms" links got fuller names too |
| `robots.txt` | `app/robots.ts` | Not a page | Blocked `/login`, `/signup`, `/analysis`. A page that is blocked cannot show its noindex | Only `/admin/`, `/api-proxy/` and `/go/` are blocked |
| Whole site | `next.config.ts` | Redirect | No redirect from the other host (www or not), none from http | 308 to the one real address, derived from `NEXT_PUBLIC_SITE_URL` |
| Whole site | `next.config.ts` | Not a page | Default hosting addresses (`*.vercel.app`, `*.up.railway.app` and similar) would be indexable duplicates of the whole site | They send `X-Robots-Tag: noindex, nofollow` |
| Whole site | `next.config.ts`, `lib/base-url-rule.ts` | Not a page | A missing address silently became `http://localhost:3000` in every canonical link | Production build stops with a message (section 5) |
| Whole site | `lib/site-config.ts` | Indexable | The site name was the placeholder "YourBrand" in every title, schema block and the share card | "Investing Do" (see section 11, decision 1) |
| Whole site | `app/icon.tsx`, `app/apple-icon.tsx`, `app/opengraph-image.tsx` | Not a page | Favicon, iPhone icon and share card used the old three-bar placeholder | Use the real D logo mark |
| Whole site | `app/layout.tsx` | Indexable | No permission for large image previews and full text snippets; no manifest | `max-image-preview:large`, `max-snippet:-1`, locale, `application-name`, `manifest.webmanifest` |
| Whole site | `app/globals.css`, `app/layout.tsx` | Indexable | Fonts came from a CSS import: found late, no preload | `next/font/local` with the same two font files, `display: swap`, size-matched fallback |
| Home | `hero-slider.tsx`, `broker-ribbon.tsx`, `app/page.tsx` | Indexable | The first picture competed with 4 other slides, 8 logo preloads and a below-the-fold hub picture marked "priority" | Lower fetch priority for slides 2 to 5 and the logos; `priority` removed from the hub picture. Lighthouse home: 54 to 82 (section 6) |
| 404 | `app/not-found.tsx` | noindex | A dead end | Five useful links, `noindex`, status 404 |
| 120 comparisons | `brokers/[slug]/page.tsx` | Indexable | Each review linked only 6 of the 15 other brokers, so 45 of the 120 comparison pages had no normal link pointing to them | The rest sit in a "More comparisons" list (a native `<details>`, in the page's HTML). All 15 links per review |
| 16 reviews | `brokers/[slug]/page.tsx` | Indexable | No link to the method, none to the full disclosure | Added to the small print, next to the review date |
| Privacy checkbox | `agent-request-form.tsx` | Indexable | Plain `<a>` for an internal link | `<Link>` |

Not changed, on purpose: the page designs, the H1 wording, the ad system, the colour system, the footer risk warning (already on every page), and the news page.

## 4. What changed in the code (one place per job)

| Job | Where |
|---|---|
| The site's identity (name, address rule, tagline, risk warning) | `lib/site-config.ts` |
| The rule for the public address (testable, no imports) | `lib/base-url-rule.ts` |
| Titles, descriptions, canonical, share images, robots, JSON-LD helpers | `lib/seo.ts`: `pageMetadata()`, `fitTitle()`, `fitDescription()`, `pickTitle()`, `buildDescription()`, `pageSchema()`, `siteGraph()` |
| Titles and descriptions that depend on a broker name | `lib/broker-seo.ts` |
| Redirects, preview-host noindex, image caching, build guard | `next.config.ts` |
| `robots.txt`, `sitemap.xml`, manifest | `app/robots.ts`, `app/sitemap.ts`, `app/manifest.ts` |
| The check that runs against every sitemap URL | `scripts/seo-check.mjs` (`npm run check:seo`) |
| A local test build that skips the address rule | `scripts/build-local.mjs` (`npm run build:local`) |

Every page already used `pageMetadata()`; no page writes a title, canonical or share tag by hand.

## 5. Checks run, with results

| Check | Result |
|---|---|
| `tsc --noEmit` | passes, no output |
| `eslint src` | passes, no warnings |
| `npm run check:contrast` | all 56 colour pairs reach 4.5:1 |
| `npm run check:academy` | passes (3 modules, 18 slides, 9 questions) |
| Production build with `NEXT_PUBLIC_SITE_URL=https://www.investingdo-audit.com` (a made-up but real-looking domain) | passes |
| Production build with the address missing | **fails**, exit 1, "NEXT_PUBLIC_SITE_URL is not set." |
| ... with `http://localhost:3000` | **fails**, "must start with https://" |
| ... with `https://my-site.vercel.app` | **fails**, "a test or hosting-provider address (vercel.app)" |
| ... with `https://my-site.up.railway.app` | **fails**, same message for `up.railway.app` |
| ... with `https://shop.invalid` | **fails** (`invalid`) |
| ... with `https://your-domain.com`, `https://yourbrand.com`, `https://example.com` | **fail** (placeholder words, `example.com`) |
| ... with `http://www.real-domain.com` (no https) and `https://www.real-domain.com/path` | **fail** |
| `SEO_STRICT=1` with `next dev` and a localhost address | **fails** ("SEO check stopped this build"), so the rule can be applied to any build |
| `npm run build:local` with no address | passes the check stage (rule switched off for a local test) |
| `npm run check:seo` on all 160 sitemap URLs | **passed**: status 200, not noindex, canonical = own address, one h1, no heading jumps, title 45 to 60, description 130 to 160, JSON-LD valid, Open Graph and Twitter present, alt on every image, no duplicate titles or descriptions |
| Noindex pages (`/login`, `/signup`, `/news`, `/analysis`, `/admin`, a missing page) | all noindex (or redirected to login); the missing page returns 404 |
| Redirects | other host: 308 to the real address; http: 308 to https (query string kept); trailing slash: 308; reversed comparison: 308 to the alphabetical URL |
| Preview-host header | `demo-app.vercel.app` and `demo-app.up.railway.app` get `X-Robots-Tag: noindex, nofollow`; the real host does not |
| `robots.txt` | allows everything, disallows only `/admin/`, `/api-proxy/`, `/go/`, has the `Sitemap:` line, blocks no page that is in the sitemap |
| Screenshots before and after, first screen of home, brokers, bonuses, a lesson, a review | pixel-identical (0.00 % changed). The 404 page differs only by the new links |
| Browser test | a bonus row opens and closes; "More comparisons" opens; no console errors |

Cache headers measured: `/_next/static/*` and the font files `public, max-age=31536000, immutable`; `/images/*` `public, max-age=604800, stale-while-revalidate=86400` (new); the backend sets `Cache-Control: public, max-age=60` on the news endpoint (`backend/app/api/routes/news.py`, read in the code).

### Lighthouse (lab test, mobile settings, run on this test machine, one run each)

| Page | Performance | Accessibility | Best practices | SEO | LCP | Blocking time | Layout shift |
|---|---|---|---|---|---|---|---|
| Home, before the priority changes | 54 | 93 | 100 | 100 | 5.7 s | 1180 ms | 0 |
| Home, after | 82 | 93 | 100 | 100 | 3.7 s | 330 ms | 0 |
| A broker review | 91 | 100 | 100 | 100 | 2.8 s | 240 ms | 0 |
| Bonuses | 90 | 96 | 100 | 100 | 3.1 s | 220 ms | 0 |

Lab scores move by 5 to 10 points between runs, so read "54 to 82" as "clearly better", not as an exact gain. The home page loads about 240 KB of JavaScript (compressed) in 53 requests, all from the site itself; no third-party script is requested during the initial load (the TradingView widgets load only when they come near the screen).

### NOT measured

- **Real-world speed (Core Web Vitals from real visitors).** The site is not live, so there is no field data. After launch, open PageSpeed Insights for `https://<your-domain>/` and `https://<your-domain>/brokers/<any-slug>` and wait 28 days for real-user data.
- **The TradingView widgets themselves.** This test machine cannot reach TradingView. What was checked is that none loads at page load, and that each has a reserved height in the code.
- **The news endpoint live.** Without news keys the endpoint answers 503 here, so the 60-second cache header was read in the code, not seen on the wire.
- **Google's own tools** (Rich Results Test, URL Inspection, Search Console). The structured data was validated by the crawler for the properties Google requires, not by Google.
- **Indexing, rankings, Bing.** Nothing is live.
- **Real production data.** The test database has no "Last reviewed" date and no reviewer name for any broker (section 10), and may differ from your live data.

## 6. Per-route summary (after)

| Route | Title (chars) | Description (chars) | H1 | Structured data |
|---|---|---|---|---|
| `/` | 57 | 147 | Learn to trade with confidence, one lesson at a time. | Organization, WebPage, WebSite |
| `/brokers` | 57 | 136 | Compare brokers side by side | CollectionPage, ItemList + BreadcrumbList |
| `/bonuses` | 53 | 146 | Sign-up bonuses, with the small print up front | CollectionPage + BreadcrumbList |
| `/learn` | 55 | 142 | Learn to trade, one chapter at a time | CollectionPage, ItemList + BreadcrumbList |
| `/academy` | 56 | 141 | From your first chart to a daily trading plan | CollectionPage, ItemList + BreadcrumbList |
| `/stocks` | 56 | 139 | Stocks at a glance | WebPage + BreadcrumbList |
| `/etfs` | 49 | 143 | ETFs by asset class | WebPage + BreadcrumbList |
| `/futures` | 57 | 157 | Futures | WebPage + BreadcrumbList |
| `/currencies` | 54 | 151 | Currencies and forex rates | WebPage + BreadcrumbList |
| `/crypto` | 58 | 135 | Crypto at a glance | WebPage + BreadcrumbList |
| `/agent` | 46 | 130 | Get Matched With a Broker Agent | ContactPage + BreadcrumbList |
| `/about` | 57 | 143 | About Investing Do | AboutPage + BreadcrumbList |
| `/contact` | 59 | 154 | Contact us | ContactPage + BreadcrumbList |
| `/disclosure` | 56 | 153 | Risk and affiliate disclosure | WebPage + BreadcrumbList |
| `/terms` | 59 | 144 | Terms of use | WebPage + BreadcrumbList |
| `/privacy` | 59 | 143 | Privacy policy | WebPage + BreadcrumbList |
| `/learn/basics` | 56 | 148 | Forex and CFD basics | LearningResource, WebPage + BreadcrumbList |
| `/learn/markets` | 52 | 149 | How markets move | LearningResource, WebPage + BreadcrumbList |
| `/learn/charts` | 50 | 158 | Reading charts | LearningResource, WebPage + BreadcrumbList |
| `/learn/risk` | 51 | 158 | Risk management | LearningResource, WebPage + BreadcrumbList |
| `/learn/brokers` | 53 | 153 | Choosing a broker | LearningResource, WebPage + BreadcrumbList |
| `/academy/m1` | 52 | 157 | Market Anatomy | LearningResource, WebPage + BreadcrumbList |
| `/academy/m2` | 58 | 155 | Instrument Deep-Dive | LearningResource, WebPage + BreadcrumbList |
| `/academy/m3` | 56 | 139 | Reading the Screen | LearningResource, WebPage + BreadcrumbList |
| `/brokers/<slug>` (x16) | 54 to 60 | 133 to 160 | "<Broker> review" | Article + FAQPage + BreadcrumbList |
| `/brokers/compare/<a>-vs-<b>` (x120) | 51 to 60 | 141 to 160 | "<A> vs <B>" | WebPage + BreadcrumbList |

Each page has a title that ends with " | Investing Do" (the home page is the exception: its title is written out in full). Titles and descriptions are unique across all 160 URLs.

## 7. Warnings that remain

- **The same advertisement appears more than once on a page** (12 warnings: home has Vida Markets 4 times, PrimeXBT 4 and 2 times, Xellion 2 times; the market pages have the same PrimeXBT ad twice). That is a banner-configuration choice (`config/banners.ts`), not a code fault, and the links are correctly marked `sponsored nofollow noopener`. If you want each ad to appear once per page, show a different creative in each slot.
- **Accessibility, not SEO** (home, found by Lighthouse, not changed because they change the design): the small grey sub-label under some broker logos in the strip is 3.0 to 3.2:1 contrast; the dots under the banner are 10 px (the guideline is 24 px); two logo links have an accessible name that differs from their visible text.
- **Home page JavaScript.** One 224 KB (uncompressed) chunk takes about 3.3 s of main-thread time on the simulated slow phone. It contains the animation library and the page's interactive pieces. Splitting it is a larger refactor, not an SEO fix.
- **Dynamic pages.** The home page, brokers, bonuses and market pages are rendered on each request (`force-dynamic`), so the first byte takes about 0.5 s here. Caching them for a few minutes would help speed, but it changes how quickly an admin edit shows. That trade-off is yours (section 11).

## 8. Thin or duplicate pages (recommendation only, nothing was deleted)

| Pages | Problem | Recommendation |
|---|---|---|
| 120 comparison pages (`/brokers/compare/<a>-vs-<b>`) | The same table template for every pair, with only the two brokers' figures changed. Google may treat most as near-duplicates and index few. They are in the sitemap because the brief says so | **Merge or limit.** Keep indexable the pairs people really search for (for example your five most popular brokers against each other, about 10 pages), add one unique paragraph of verdict to each, and set `noindex` on the rest until they have their own text. The picker keeps working for everyone |
| `/stocks`, `/etfs`, `/futures`, `/currencies`, `/crypto` | Mostly live widgets; little written text for a search engine to read | **Expand.** 150 to 300 words of plain explanation above or below the widgets (what the page shows, how to read it, link to the related lesson) |
| `/agent` | A lead form | Keep, but it will not rank; it is a conversion page |
| `/disclosure`, `/terms`, `/privacy` | Short starter text | Keep; they are trust pages. Have a lawyer review them (they say so in their own code comments) |
| 9 academy modules marked "coming soon" | No pages, only entries on `/academy` | Good as is. Do not create empty pages for them |
| `/news` | Other publishers' headlines | `noindex` (section 9) |
| Sample brokers (3) and their comparisons | Fictional placeholders | Already `noindex` and out of the sitemap. Delete them from the live database before launch |

## 9. News (`/news`)

Default rule applied: `noindex` and not in the sitemap. The page is a feed of headlines from other publishers; indexing it would add near-duplicate snippets that the sources already own. If you later want it indexed, it needs, first: a unique written introduction for each category page, canonical URLs for each category, and no copied article bodies (headlines and a link only). Then remove `noindex: true` in `app/news/page.tsx` and add `/news` to the list in `app/sitemap.ts`.

## 10. Trust signals (E-E-A-T): what exists and what is missing

| Signal | Status |
|---|---|
| Risk warning | In the footer and the top bar of every page, and on the home page, lessons, academy and review pages |
| Affiliate disclosure | In the footer of every page, on `/brokers`, `/bonuses`, `/about`, every review and comparison; reviews now link to the full `/disclosure` page |
| About, Contact, Terms, Privacy, Disclosure | All exist and are linked in the footer. **The legal pages are starter text and need a lawyer** |
| Review date | Each review shows "Last reviewed <date>" or says plainly "not yet date-checked". **In the test data no broker has a date**, so every review says "not yet date-checked". Fill "Details last checked on" for each broker in the admin once you have really checked it |
| Named reviewer | Field exists (`reviewer_name`), **empty for every broker**. Without it the review is credited to the organization |
| Method | Reviews and the footer link to "how we compare brokers" (`/brokers#how-we-compare`) |
| Lessons and academy | No named author, no dates. Structured data credits the organization and carries no dates, because none were given |
| Branded contact email | **None** (`CONTACT_EMAIL` is empty). The contact page offers the social channels only |
| Social profiles | Facebook, Telegram, X and Instagram links from `config/channels.ts` are used as `sameAs` in the Organization data. WhatsApp is empty |
| Real address, company name | None on the site. Add them to About and Contact if they are true |

## 11. Decisions only you can make

1. **The site name.** I set it to "Investing Do" (the logo, the project and your social handles all use it). If the public name is written "InvestingDo", change `SITE_NAME_PARTS` and `SITE_NAME` in `lib/site-config.ts`; every title, schema block and the share card follow. The tagline "Learn to trade. Compare brokers. Claim better deals." is still the placeholder; it appears on the share card and in the home page's structured data.
2. **The real domain and which host is the main one (www or not).** Set `NEXT_PUBLIC_SITE_URL` in the hosting settings, for example `https://www.your-domain.com`. The other variant redirects to it automatically. The build refuses a test address.
3. **The social links.** Please confirm that the four links in `config/channels.ts` are yours and live; they are published to Google as your official profiles.
4. **Named authors and real dates** for lessons and reviews, if you have them. I did not invent any.
5. **A branded contact email** (for example `support@your-domain.com`). A personal Gmail or Outlook address on a finance site weakens trust; leave `CONTACT_EMAIL` empty until you have a branded one.
6. **Which of the 120 comparison pages stay indexable** (section 8), and whether to delete the 3 sample brokers from the live database.
7. **Whether `/news` should ever be indexed** (section 9). Default: no.
8. **Caching the main pages for a few minutes** (faster, but admin edits take a few minutes to appear).
9. **A square PNG logo of at least 512 x 512** for Google. The Organization data points to the SVG mark today, which Google accepts but renders less reliably.
10. **Analytics.** No analytics tool is installed, so none was added. If you choose one, it must respect a cookie-consent choice and be named in the privacy policy.
11. **A Next.js security notice.** The production build prints "Your version of Next.js is affected by a known security vulnerability" and asks for an upgrade, every other time it runs. I did not run the upgrade (it changes the framework version and needs its own testing). Say if you want it done separately on its own branch.
12. **The GitHub repository** `adnanarshad0127/InvestingDO` is public and empty. Make it private before pushing, and do not push the large folders on your PC (`Pictures`, `Banners`, `Logos`, `website theme`, `_out`).

## 12. Keyword plan (one main phrase and two or three supporting ones per page)

"Title / H1 / intro / description" show whether the main phrase's words appear there. I changed titles and descriptions to match; I did not touch the visible H1 or intro text (design), so a dash there is an optional copy change for you.

| Page | Main phrase | Supporting phrases | Title | H1 | Intro | Descr. |
|---|---|---|---|---|---|---|
| `/` | compare brokers | forex trading education; broker bonuses; learn to trade | yes | no | no | no |
| `/brokers` | compare forex brokers | CFD brokers; broker minimum deposit; broker regulation | yes | no | no | yes |
| `/bonuses` | broker bonuses | forex welcome bonus; broker promotions; forex cashback | yes | no | yes | yes |
| `/learn` | learn forex trading | forex trading for beginners; free trading course; CFD trading basics | yes | no | yes | no |
| `/academy` | free trading academy | trading course for beginners; candlestick charts; trading plan checklist | yes | no | no | yes |
| `/learn/basics` | forex basics | what is a pip; what is leverage; forex lot size | yes | yes | yes | no |
| `/learn/markets` | how markets move | what moves forex prices; interest rates and currencies; trading sessions | yes | yes | yes | no |
| `/learn/charts` | reading charts | candlestick charts for beginners; support and resistance; moving average | yes | yes | yes | no |
| `/learn/risk` | risk management trading | position size; stop loss; risk reward ratio | yes | no | yes | no |
| `/learn/brokers` | choosing a broker | forex broker regulation; forex broker fees; broker bonuses explained | yes | yes | yes | no |
| `/academy/m1` to `m3` | the module name (Market Anatomy, Instrument Deep-Dive, Reading the Screen) | order book; bid and ask; candlestick anatomy | yes | yes | n/a | no |
| `/stocks` | stock market movers | top gainers and losers; 52-week highs and lows; S&P 500 heat map | yes | no | no | no |
| `/etfs` | ETF heat map | ETF leaders and laggards; top ETFs today; ETF performance by asset class | yes | no | yes | no |
| `/futures` | futures prices | index futures; energy futures; metals futures | yes | no | yes | yes |
| `/currencies` | live forex rates | currency strength heat map; forex cross rates; forex chart | yes | no | no | yes |
| `/crypto` | crypto heat map | top cryptocurrencies by market cap; crypto prices; crypto market table | yes | no | yes | yes |
| `/agent` | broker agent | choose a forex broker; talk to an agent; broker matching | yes | yes | yes | no |
| `/about` | Investing Do | how we compare brokers; how the site earns money; trading education | yes | yes | yes | no |
| `/contact` | contact Investing Do | report a mistake; data deletion request; questions | yes | no | yes | no |
| `/brokers/<slug>` (x16) | `<broker> review` | `<broker>` spreads; `<broker>` regulation; `<broker>` minimum deposit | yes | yes | n/a | yes (15 of 16; Vida Markets' long tagline leaves no room for the word) |
| `/brokers/compare/<a>-vs-<b>` (x120) | `<a> vs <b>` | `<a>` or `<b>`; `<a>` vs `<b>` spreads | yes | yes | n/a | yes |

(The check is strict: every word of the main phrase must appear. "Description: no" mostly means the description uses different, natural wording.)

### Ten new pages or topics worth writing (each only from facts the site already holds or you can verify)

| # | Page idea | What people are after (search intent) | Built from |
|---|---|---|---|
| 1 | Lowest minimum deposit forex brokers | Commercial: find a broker I can start with for little money | The `min_deposit_usd` of every broker, sorted, with a link to each review |
| 2 | Best forex brokers for beginners | Commercial: which broker is easiest to start with | Your own criteria on `/brokers#how-we-compare` plus the broker data |
| 3 | Spread vs commission accounts explained | Informational: what do these account types cost | Broker cost fields and the Basics lesson |
| 4 | Forex broker regulation explained (ASIC, FCA, CySEC, offshore) | Informational: is this broker safe | The `regulators` field of every broker; strongest E-E-A-T page you can write |
| 5 | How forex bonus conditions work (volume requirements, expiry) | Informational, with a path to `/bonuses` | The "reading guide" already on `/bonuses` |
| 6 | Are forex bonuses worth it? | Commercial investigation | Real offers and their conditions from `/bonuses` |
| 7 | What is a pip and how to calculate pip value | Informational, with a tool | The calculators already in the academy |
| 8 | What is leverage in forex, and how much is too much | Informational, high search volume | Basics and Risk lessons, plus regulator leverage limits you can verify |
| 9 | Forex trading sessions: the best times to trade | Informational | The planned academy module 4 (Timezones and Liquidity) |
| 10 | How to open a forex account, step by step | Transactional: ready to sign up | The "Open account" flow, risk warning, and broker comparison links |

Write these as normal single pages, one at a time, each with its own real content. Do not mass-generate pages.

## 13. After launch (checklist)

1. Set `NEXT_PUBLIC_SITE_URL` to the final address in the hosting settings, build, and open `https://<domain>/robots.txt` and `https://<domain>/sitemap.xml`: both must answer 200, with your domain in every address.
2. Check the live site answers on one address only: the other host (www or not) and `http://` must redirect (308) to it, and `https://<your-hosting-name>.vercel.app` (or railway) must carry `X-Robots-Tag: noindex`.
3. Run `npm run check:seo -- --origin https://<domain>` from the `frontend` folder. It must end with "PASSED".
4. Google Search Console: add the **domain property** (verify with the DNS record), open Sitemaps, submit `https://<domain>/sitemap.xml`, then use URL Inspection on the home page and one broker page and press "Request indexing".
5. Bing Webmaster Tools: sign in and import the site from Search Console, or add it and submit the same sitemap.
6. Check the Pages report in Search Console after a week: "Crawled, currently not indexed" on comparison pages means Google sees them as thin (section 8).
7. PageSpeed Insights on the home page and one review page; again after 28 days for real-user data.
8. Analytics only if you choose a tool; it must follow the cookie-consent choice and be named in the privacy policy.
9. Add the "Last reviewed" date and reviewer name to each broker in the admin, and a branded contact email, before asking Google to index the reviews.

## 14. How to re-run the checks

```
cd frontend
npm run typecheck
npm run lint
NEXT_PUBLIC_SITE_URL=https://<your-domain> npm run build     # fails if the address is missing or a test address
npm run build:local                                          # a test build on your own computer, address rule off
npm run check:seo -- --origin http://127.0.0.1:3000          # with the site running; also: --json report.json
```

`SEO_STRICT=1` applies the address rule to any build (for example a staging build). `SEO_STRICT=0` switches it off.
