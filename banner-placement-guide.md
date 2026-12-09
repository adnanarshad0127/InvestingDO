# Banner, Pop-up & Native Advertising Strategy — Investing Do

> **Version 2.0 · 3 November 2026.** Replaces the 2 November 2026 version of this file.
> Written for the Investing Do website (`frontend/src/config/banners.ts`). It matches the dark forest-green design, the ad system that is already built, and the affiliate-commission revenue model that is already in the code.
> **Not legal advice.** Section 7 is a checklist to take to a lawyer or compliance adviser, not a substitute for one.

---

## Who should read what

This guide is meant to be used by three different people without anyone having to translate for them.

| You are the… | Read these sections | You walk away with |
|---|---|---|
| **Business owner** | 2 (short version), 3 (benchmarks), 6 (revenue), 7 (compliance), 9 (roadmap) | What to do first, what it is likely to earn, what can go wrong, what decisions are yours |
| **Designer** | 5 (design brief), 7.3 and 7.4 (what a banner may say), Appendix B | Exact sizes, safe zones, colours, fonts, headline rules, file limits, disclaimer text and where it goes |
| **Developer** (or an AI agent) | 1 (context and constraints), 4 (A/B and tags), 8 (native card, with code), 9 (roadmap), Appendix A | How the ad system is wired, what to build next, the code sketch, how to verify |

## Contents

1. Why this guide exists (kept from the earlier version, with a status update)
2. The short version
3. Industry benchmarks: what comparison sites really do, and how much of it we could verify
4. A/B testing plan
5. Banner design brief
6. Placements ranked, and the revenue model
7. Compliance and legal checklist
8. The native "Sponsored card" (the biggest new idea in this guide)
9. Phased roadmap
- Appendix A: How the ad system is wired today (developer reference)
- Appendix B: What looks wrong, and how to fix it
- Appendix C: What could not be found (for the next person or AI agent)
- Appendix D: Sources

---

## 1. 🧠 Why This Guide Exists — Context for Any AI or Developer Picking This Up

> ### ⚠️ Status update, 3 November 2026 — read this before the original text below
> The original section below was written on 2 Nov 2026, before the partner banners and pop-ups were finished. The text is kept because the context in it is still right, but these statements in it are **out of date or wrong**:
>
> | The original text says | What is true now |
> |---|---|
> | "The only missing piece is the actual banner image files" | **Done for all three partners.** 27 `.webp` files exist in `public/images/banners/<broker-slug>/`: every offer has 600×90, 320×100 and 300×250 (stored at 2× resolution), and the three offers marked `tall: true` also have 120×600. |
> | "Banner slots … all slots are currently ON" | True, and more is live than before: strips on the home page (two), brokers, bonuses, news, academy, compare and the market pages; a scoped rectangle on each partner's review page; side ads on screens ≥1480 px wide (since the afternoon of 3 Nov only beside light stretches: the light parts of the home page and the list sections of `/brokers`, `/bonuses` and `/news`; see the next row); and three pop-ups. See Appendix A. |
> | Admin analytics: "`/admin/brokers` page shows how many clicks each banner placement got" | **Not true.** The admin dashboard (`/admin`) shows clicks **per broker** (today / 7 days / 30 days / total). The database *does* store the `src` tag on every click (`broker_clicks.source`), but no screen groups clicks by placement yet. That report has to be built (Phase 0, section 9). |
> | "Pop-ups are cookie-capped" | They are capped with the browser's **localStorage** (key `popup-ads-v1`), not a cookie. This matters for the privacy page — see section 7.8. |
> | `review-rect` tag, `skyscraper-left` / `skyscraper-right` slots | The real review tag is `review` (clicks arrive as `review-<offer>`). Side ads use the tag `side`. `skyscraper-left` / `-right` are *formats*, not slots. |
> | Side ads are "fixed" rails on every allowed page (the first version, and the wording elsewhere in this guide before 3 Nov, afternoon) | **Changed.** Fixed rails slid over the dark top banners, the logo strip and the photos as the visitor scrolled, which looked untidy. They are now **sticky** and live only inside `SideAdZone`, a wrapper round one light section. Today that is the list section of `/brokers`, `/bonuses` and `/news` and four light stretches of the home page (the dark hero, logo ribbon, three-step path, market hubs and asset cards have none); there are none on the market pages, compare, the academy, lessons or review pages. A stretch under 720 px tall shows none. The ads ride up with the bottom edge of their stretch instead of being cut off. Switch: `SIDE_ADS_ON`. See Appendix A. |
> | Compare page is `/compare` | It is `/brokers/compare` (and `/brokers/compare/<pair>`). |
> | "Round the corners to 8 px" / "don't use blue, red…" | The page itself clips every banner with a **12 px** radius (`rounded-xl`); do not bake corners into the image. The delivered banners use each broker's own brand colours inside the site's typography and disclaimer treatment, so a blanket "no blue/red" rule is wrong; see section 5.6. |
> | Pop-up card mockup shows a dimmed page | The slide-in card does **not** dim the page. Only the centred exit window has a dark backdrop. |
> | Mockup images (`C:\Users\HP ENVY\.gemini\…`) | Those links point at another machine and are gone from this version. The ASCII diagrams in this guide replace them. |
> | "Every serious broker comparison site (BrokerChooser, Investopedia, FX Empire, DailyForex) uses banner ads" | **Only partly verified.** FXEmpire and FXStreet publish banner formats; DailyForex and ForexBrokers.com label paid broker boxes; BrokerChooser's disclosure describes partners but no ad formats; Investopedia could not be opened. See section 3. |
> | Constraint list | Two items were added by the owner on 3 Nov 2026 and are included below ("Added 3 Nov 2026"). |


This section explains **why we are doing this**, **what problem we are solving**, and **what constraints we are working under**. If another AI agent or developer continues this work, read this section first before touching any code.

### What This Website Is

**Investing Do** is a forex and CFD broker comparison website. It reviews brokers (Vida Markets, PrimeXBT, Xellion, GTC FX, BisMarkets, etc.), compares their fees and platforms, and earns money by referring users to those brokers when they click "Open Account" or "Apply Now" links.

- The site is built with **Next.js (frontend)** and **FastAPI (backend)** with a PostgreSQL database.
- Every referral click goes through **`/go/<broker-slug>?src=<source>`** which counts the click in the database before redirecting. This is how the site tracks which pages and placements earn the most.
- Partner brokers pay a commission when a visitor they referred signs up and deposits money. This is the **primary revenue model**.

### Why We Are Adding Banners

The site currently earns only through text-based "Apply Now" / "Open Account" buttons on review pages. Banners are being added to:

1. **Increase revenue** — banner ads on high-traffic pages (home, brokers list, news) earn commission from clicks even when the visitor doesn't read a full review.
2. **Promote partner brokers more visibly** — the site has 3 active partner brokers (Vida Markets, PrimeXBT, Xellion) who pay for preferential placement. Banners are part of that deal.
3. **Use dead screen space** — on wide desktop screens, the margins left and right of the content column are completely empty. Side skyscraper ads (120×600 px) use this space without touching the layout. (Since 3 Nov they are shown only beside light sections, so they never cross a dark banner; see the status box.)
4. **Match industry standard** — every serious broker comparison site (BrokerChooser, Investopedia, FX Empire, DailyForex) uses banner ads. Not having them makes the site look less established.

### Why the User Said "It Doesn't Look Right"

The banner system in `config/banners.ts` was already built and switched ON. But the **banner images** that were created/tested did not match the website's visual design. Specifically:

- The site uses a **premium dark forest-green colour scheme** (`#132720`, `#26c48c`, `#e2e9dd`). Generic ad banners with white backgrounds, bright red CTAs, or random stock photos look completely out of place.
- The site's design language is **editorial and trustworthy** — rounded cards, clean typography (Manrope + Inter fonts), emerald accents. A loud, aggressive ad banner destroys that feeling instantly.
- Financial/forex sites are especially sensitive to this because visitors are evaluating whether to trust the site with their money research. A site that looks like it's plastered with cheap ads loses credibility.

**The conclusion:** the code infrastructure is correct and complete. The problem is purely **visual** — the banner images need to be designed to match the site's own colour palette and style.

### What Has Already Been Built (Do Not Rebuild)

An AI agent continuing this work should know that the following is **already done and working**:

| Component | Location | What it does |
|---|---|---|
| Banner slot config | `frontend/src/config/banners.ts` | Defines all ad slots, sizes, which brokers rotate, timing |
| Banner slot renderer | `frontend/src/components/banner-slot.tsx` | Renders the correct image/carousel/iframe for each slot |
| Ad carousel | `frontend/src/components/ad-carousel.tsx` | Auto-rotates multiple broker banners with dots navigation |
| Side ads | `frontend/src/components/side-ads.tsx` | `SideAdZone`: wrap one light section of a page and 120×600 skyscrapers stick in the margins beside it |
| Pop-up ads | `frontend/src/components/popup-ads.tsx` | Card (bottom-left), bottom bar (mobile), exit-intent |
| Click tracking | `frontend/src/lib/broker-links.ts` | `getRegisterUrl(slug, source)` builds `/go/slug?src=source` |
| Admin analytics | `/admin/brokers` page | Shows how many clicks each banner placement got |

**All slots are currently ON** for the 3 partner brokers. The only missing piece is the **actual banner image files** in `public/images/banners/<broker-slug>/`.

### What Still Needs to Be Done

1. **Get banner images designed** — A graphic designer needs to create `.webp` images at 4 sizes per offer per broker. The design brief is in the "Complete Image Checklist" section below.
2. **Put images in the right folder** — `public/images/banners/<broker-slug>/` — and the banners will appear automatically.
3. **Test on live staging** — check desktop, tablet, and mobile to confirm images look correct at each breakpoint.
4. **Optionally: add more broker partners** — BisMarkets, GTC FX (researched, info saved in `broker-info.md`) could become future partners. Adding them to `PARTNER_BANNERS` in `banners.ts` is a one-step change once a deal is agreed.

### Constraints Any AI Agent Must Respect

- **Never open** `backend/.env` or `backend/.auth_secret` — these contain secrets.
- **Never run** `docker compose down -v` — this deletes the database.
- All banner clicks **must** go through `/go/<slug>?src=<tag>` — use `getRegisterUrl()`, never hardcode affiliate URLs in code.
- Always use `BROKER_LINK_REL` on external links (already `rel="noopener sponsored nofollow"`).
- Referral URLs belong in the **database**, not in code. Only the slug goes in `banners.ts`.
- All banners **must** carry the disclaimer: `T&Cs apply. Your capital is at risk.` — this is a regulatory requirement for CFD advertising.
- Do not show a competitor's ad on a broker's own review page — use the `scoped` system in `banners.ts` (already set up correctly).

**Added 3 Nov 2026 to the constraint list above** (these come from the owner's latest instructions and apply to every section that follows):

- **All affiliate links must use `getRegisterUrl(slug, source)`** and carry `BROKER_LINK_REL`. Never hard-code a URL. (Checked on 3 Nov: no hard-coded `/go/` URLs exist outside `lib/broker-links.ts`.)
- **Do not add Google AdSense or any third-party ad network** without the owner's explicit approval. (The `script`/`iframe` slot types in `banners.ts` exist, are sandboxed, and are *off*; they stay off.)
- **Never print or paste a referral link** in chat, files, comments or screenshots. Referral links live in the database (and in the git-ignored `referral-links.csv`).
- Use only claims the broker makes on its own website. Never redraw or invent a broker's logo.

---

## 2. The short version

**Where things stand.** The ad system is built and live: eight page strips, a review-page rectangle for each partner, side ads on wide screens (beside the light stretches of the home page and of three list pages), and three pop-ups, all rotating Vida Markets, PrimeXBT and Xellion, with every click counted through `/go/<broker>?src=<tag>`. What is missing is not more banners. It is **measurement, a native format, and a compliance decision about who may see these ads.**

**Eight recommendations, in order**

| # | Recommendation | Why | Section |
|---|---|---|---|
| 1 | **Fix measurement first.** Add an impression counter (or analytics) and a "clicks by placement" report. | Today the site records clicks but not how many times an ad was *shown*, and the admin screen cannot split clicks by placement. Without both, no CTR figure in this guide can be checked. | 4, 9 (Phase 0) |
| 2 | **Decide who may see sponsored ads.** Hide all sponsored placements from UK, EU and Australian visitors unless a partner is licensed there. | According to the research in `broker-info.md`, all three active partners are offshore and do not take UK/EU clients (Xellion also not Australian). Promoting them to those audiences is the single biggest legal exposure. | 7.1, 7.4 |
| 3 | **Update the privacy page.** | It says local storage is used "only for the academy progress". Pop-ups now also store a timestamp in localStorage. | 7.8 |
| 4 | **Build the native "Sponsored card"** on `/brokers` and the home page, then A/B it against the image banners. | It looks like the content the visitor came for and FXEmpire sells it as a separate product. **But** the "3–5× better than banners" claim could not be backed by reliable data, so plan for *some* uplift and measure. | 8 |
| 5 | **Keep the review-page rectangle and the in-content strips as the core.** Treat the skyscrapers, exit window and phone bar as extras that must earn their place. | Highest intent and lowest annoyance first; passive and interruptive formats last. | 6 |
| 6 | **Make one 300×250 per offer count three times.** It feeds the review rectangle, the pop-up card and the exit window. | Design effort goes where it is reused most. | 5, 6 |
| 7 | **Test in this order, for at least two full weeks, deciding the rule before you look.** | The site's traffic is small enough that only large differences are detectable (section 4.5). | 4 |
| 8 | **Add GTC FX / BisMarkets only after the checklist in 9.5.** | Every new partner multiplies compliance and creative-approval work. | 9 |

**Three things this guide could not settle** (full list in Appendix C): real traffic and click numbers for Investing Do; what each partner actually pays per funded account (the forex market range of roughly $300–$800 per account is a mid-market figure from one affiliate-network article, not your deal); and the exact FCA / ESMA / ASIC wording for risk warnings (given below in the form widely published, but it **must be confirmed with each broker's compliance team**).

---

## 3. Industry benchmarks: what comparison sites really do

### 3.1 How this was researched, and the limits

On 3 Nov 2026 the public advertising, "how we make money" and disclosure pages of the sites below were read, plus one live review page and one broker-list page. **What this method can and cannot show:**

- It was read as **page text** (converted and summarised by a small model), not as screenshots. It shows labels, wording, formats named in media kits and page structure. It **cannot** show pixel positions, what a banner looks like, whether a pop-up fires, or how often.
- Where a page does not say something (for example "no CTR figures stated"), that is reported as *not stated*, not guessed.
- **Investopedia could not be checked.** Its pages sit behind a bot check (Cloudflare "Just a moment…") that was not bypassed. Nothing in this guide is claimed about Investopedia.
- Nobody publishes click-through or conversion rates for forex placements. See 3.6.

### 3.2 Site by site (what was verified)

| Site | What the pages say | Placements / formats actually named | What it teaches Investing Do |
|---|---|---|---|
| **BrokerChooser** ([advertiser disclosure](https://www.brokerchooser.com/advertiser-disclosure)) | Free for users; earns compensation when visitors click to a partner and visit or open and fund an account. Some content is "promotional and/or sponsored in nature". States its opinions are independent of partner payments. | **None described.** No ad sizes, positions or label wording. It lists partners in five groups (stockbrokers, CFD/forex brokers, options/futures brokers, publisher partnerships, advertising partners). | A *named partner list* on the disclosure page builds trust cheaply. Whether BrokerChooser uses banners could not be confirmed. |
| **DailyForex** ([how we make money](https://www.dailyforex.com/how-we-make-money); a live review page) | Funded by partnership agreements; partners "may be placed prominently in some areas"; writers are "sealed off" from the partnership team; footer says it receives advertising fees from brokers, including some in its rankings. | On a review page: **"Ad" and "sponsored-broker" tags** near the top, in the header area and just before the table of contents, each next to a **"Start Trading"** button; an **Advertiser Disclosure block above the article body**; a ranked list ("Rank 1 … 8") with logo, rating, bullet points and two buttons, **"Get Started" and "Read Review"**; affiliate links routed through the site's own `/dr/` paths (looks like first-party redirects; inferred, not stated). | The closest model for Investing Do's `BrokerCard`: ranked cards, two buttons, an explicit "Ad" tag where money changes hands, disclosure *above* the content, own-domain redirect (we have `/go/`). |
| **FXEmpire** ([media kit](https://www.fxempire.com/mediakit); [broker hub](https://www.fxempire.com/brokers/cfd)) | Sells **four formats**: **Banners** (priced per thousand views, "across various pages", HTML5/JS/GIF/iframe/JPG); **"Best" tables** (category-specific, flat fee); **recommended-broker tables** (flat fee, not offered to every partner, the content team decides); **Native ads** (priced per thousand views, "within content structure", static image). Also sells in-depth reviews and video reviews. No sizes, audience or CTR figures. | The broker hub page carries "Advertising Disclosure" notes twice and no per-broker "Ad"/"Sponsored" tag on that page. | Strongest signal in the research: **the native/table slots are sold as a separate, flat-fee product next to banners.** That suggests they are worth more per slot, but no performance numbers are given. |
| **ForexBrokers.com** ([how we make money](https://www.forexbrokers.com/how-we-make-money-advertiser-disclosure); [partners](https://www.forexbrokers.com/partners)) | Earns from paid advertising on some pages and from affiliate referrals; partners can pay for **featured placement such as exclusive offers** but "cannot pay to change" ratings, trust scores or recommendations; the editorial team has no access to advertising campaign data. Publishes a list of 32 current partners. | Says it shows "clearly labeled advertising" on some pages; the label text is **not** specified on the pages read. | An *editorial firewall statement* and a *partner list* are standard. "Exclusive offer" is a sellable placement, which maps to Investing Do's bonus banners. |
| **FXStreet** (extra; [advertising](https://about.fxstreet.com/advertising-and-sponsorship)) | Sells display ads, sponsorships, broker listings and lead generation. | **300×250 "top right" sidebar** and **728×90 leaderboard** across the site; rotating homepage / sub-home / internal-page ads; special placements next to the rates, charts and economic calendar tools; geotargeting; mobile; email. Priced per thousand views. No CTR figures. | 300×250 is the standard sidebar size in this niche, so Investing Do's rectangle is conventional. **Geotargeting is a sold feature** — support for the geo-gating in section 7.1. Ads *next to tools* (calendar, charts) fit the market pages. |
| **Investopedia** | **Not checked** (blocked by a bot check). | — | — |

### 3.3 The pattern

Putting those together, comparison sites sell their commercial layer as a small menu:

1. **Display banners** in standard sizes (300×250, 728×90), per-view pricing.
2. **Broker tables / "Best of" lists** where position is part of the commercial deal (flat fee).
3. **Native units** that sit inside the content structure.
4. **Per-broker "Start Trading / Get Started" buttons**, tagged "Ad" where paid.
5. **Exclusive offers** and **in-depth reviews** as premium products.
6. A **disclosure page** plus an **editorial-independence statement**, and an **advertiser/partner list**.

Investing Do has 1 and 4 built (and 6 in the About, "How we rank brokers" and disclosure pages). It lacks 3 (native), a formal partner list, and any way to measure.

### 3.4 What feels native and what feels spammy

The first column is anchored in what the sites above actually do; the "spammy" column is general advertising practice and the author's judgement.

| Feels native and trustworthy | Feels spammy or deceptive |
|---|---|
| The ad *is* a broker card with the same facts (minimum deposit, spread, regulators) as every organic card | A banner shouting a number the broker table contradicts (this is why the Vida bonus banners are left out: banner says "Min. deposit $50", our link needs $2,000–$3,000) |
| A small, plain **"Ad" / "Sponsored"** tag next to the button, where the money link is (DailyForex) | No label, or a label so faint nobody can read it |
| Disclosure **above** the content, not buried in the footer (DailyForex) | Disclosure only on a page nobody visits |
| A short statement that payments do not change ratings, and a partner list (ForexBrokers.com, BrokerChooser) | Claims of independence with partners always ranked first and no explanation |
| One sponsored unit per screen, in the gaps between content blocks | Banners stacked above the first heading, or inside the hero |
| Calm motion (slow rotation, pauses on hover) | Flashing, auto-playing, countdown timers, fake urgency |
| Pop-ups that are small, dismissible, and appear after the visitor has had time to read | A full-screen pop-up on arrival, especially on a phone |
| The page looks the same with ads switched off | Content pushed around when the ad loads (layout shift) |

### 3.5 What Investing Do can copy

| Idea | Seen at | How to do it here | Effort |
|---|---|---|---|
| "Ad" tag next to broker buttons | DailyForex | Add a small "Sponsored" pill to the native card (section 8) and keep the existing "Advertisement" label on banners | Low |
| Disclosure above the page content on broker lists | DailyForex | Put the existing `AFFILIATE_DISCLOSURE` line (or a shorter version) directly above the broker grid on `/brokers` | Low |
| Ranked list with two buttons ("Get Started" + "Read Review") | DailyForex | Already how `BrokerCard` works | Done |
| Native/table slot as its own product | FXEmpire | Section 8 | Medium |
| Partner list page | ForexBrokers.com, BrokerChooser | One page (or a section on the existing disclosure page) listing every broker the site earns from | Low |
| Editorial firewall statement | ForexBrokers.com, DailyForex | One honest paragraph on the About page, written once the facts are true | Low |
| Ads beside tools (calendar, charts, rates) | FXStreet | `markets-wide` already sits under the market pages; consider the economic-calendar page | Low |
| Geotargeting | FXStreet | Section 7.1 and 8.7 | Medium |
| Standard 300×250 sidebar | FXStreet | Already the review rectangle | Done |

### 3.6 The numbers, and how much to trust them

**No site in the research publishes click-through or conversion rates for forex ad placements.** The only figures found are general and old, and none was re-checked after this session's earlier work was condensed. Use them as sanity bounds, never as targets.

| Figure | Source type | Use with care because |
|---|---|---|
| About **0.46%** average display-ad CTR across industries (reported for 2018) | Advertising-agency blog (WordStream) | Cross-industry, search-network context, 8 years old |
| About **0.1%** overall and about **0.35%** for financial-services feed ads (reported for 2022) | Ad-tech vendor report (Bannerflow) | Vendor data; feed ads are not a comparison-site banner |
| **0.4–0.8%** for native programmatic ads (reported for 2015) | Ad-tech vendor (StackAdapt) | Programmatic, not first-party, and 11 years old |
| Forex CPA of **about $300–$800** per funded account in the mid-market (July 2026) | Affiliate-network article (track360) | One article, a range across the market; **your commission may be very different** |
| "Native outperforms banners **3–5×**" | Repeated in vendor marketing | **Could not be supported.** Claims found ranged from about +20% to 10×, almost all from firms that sell native ads. Plan for "some uplift", test it, and do not put a multiplier in a business case. |

---

## 4. A/B testing plan

### 4.1 First, two measurement gaps (they decide whether any test is possible)

1. **The site counts clicks, not impressions.** `/go/<slug>?src=<tag>` writes one row per human click (`broker_id`, `source`, `clicked_at`; bots are filtered out by user-agent). Nothing records how many times a banner was *shown*. A CTR needs both numbers. There is also no web-analytics tool on the site (the privacy page says so). **Fix:** either add a privacy-friendly analytics tool, or a first-party counter (no personal data) that records "placement X was shown N times today" — see Phase 0 in section 9.
2. **The admin screens cannot split clicks by `src` tag.** `/admin` and `/admin/brokers` show clicks per broker only. Until a "clicks by placement" report exists, the numbers must come from a database query. A ready-to-adapt query is in 4.4. (The comment at the top of `banners.ts` that says "/admin/brokers shows which placement works" is therefore wrong today.)

Until both exist, the only thing that can be measured is **clicks per placement** (by query), and "CTR" can be approximated only as clicks per 1,000 page views using the host's page-view numbers.

### 4.2 Metrics

| Metric | Definition | Use |
|---|---|---|
| **CTR** | counted clicks with that tag ÷ times the ad was shown. For strips: *viewable* impressions (scrolled into view). For pop-ups: times it opened. | Compare creatives and positions |
| **Clicks per 1,000 page views** (CPM-style) | clicks with that tag ÷ page views of the page(s) ÷ 1,000 | Compare placements that have different audiences, and the only measure available without impression logs |
| **Funded accounts per 100 clicks** | from each broker's affiliate dashboard (registrations, first deposits) | The real quality measure; lags the click by days or weeks |
| **Revenue per 1,000 page views (RPM)** | funded accounts × commission ÷ page views × 1,000 | The decision metric for money |
| **Guardrail: bounce / pages per session** | from analytics | Catches a pop-up that raises clicks but drives visitors away |

**Decide with RPM; read CTR only to choose between two creatives for the same placement.** A placement with a high CTR and poor-quality clicks can earn less than a quiet one.

### 4.3 What "good" looks like (starting thresholds — not industry benchmarks)

These are **planning assumptions** to be replaced by the site's own first month of data. Reasoning: in-content and intent-matched units usually beat passive margin units; interruptive units usually have a higher CTR but a smaller, more annoyed audience.

| Placement | `src` tag in clicks | Red (fix or remove) | Amber | Green (expand) |
|---|---|---|---|---|
| Native Sponsored card (new) | `native-<where>` | < 0.8% | 0.8–2.5% | > 2.5% |
| Review-page rectangle | `review-<offer>` | < 0.4% | 0.4–1.0% | > 1.0% |
| Pop-up card (desktop) | `pop-<offer>` | < 0.4% | 0.4–1.0% | > 1.0% |
| Exit window (desktop) | `exit-<offer>` | < 0.5% | 0.5–1.5% | > 1.5% |
| Wide strip | `home-`, `home2-`, `brokers-`, `bonus-`, `news-`, `academy-`, `compare-`, `markets-` + offer | < 0.15% | 0.15–0.4% | > 0.4% |
| Phone bottom bar | `bar-<offer>` | < 0.2% | 0.2–0.6% | > 0.6% |
| Side skyscrapers | `side-<offer>` | < 0.05% | 0.05–0.15% | > 0.15% |

### 4.4 Using the `?src=<tag>` tags

**How tags are built today.** `partnerSlide()` in `config/banners.ts` makes `src = <placement tag>-<offer key>`, for example `home-start-30` or `exit-free-demo`. The broker is *not* in the tag; it is the `broker_id` column. The backend lowercases the tag, strips everything except `a–z 0–9 _ -`, and cuts it at **40 characters**.

**Existing tags**

| Tag | Where | Notes |
|---|---|---|
| `home`, `home2` | the two strips on the home page | `home2` is the lower one |
| `brokers`, `bonus`, `news`, `academy`, `compare`, `markets` | the strip on that page (`compare` = `/brokers/compare`, `markets` = stocks / ETFs / futures / currencies / crypto) | |
| `review` | the 300×250 on a partner's own review page | |
| `side` | both skyscrapers | |
| `pop`, `bar`, `exit` | slide-in card, phone bar, exit window | |
| `card`, `bonus`, `review`, `review-side`, `compare` | **text "Open account" buttons** (not banners) | **Careful:** `bonus`, `review` and `compare` are also banner prefixes. Banner tags always end in an offer (`bonus-start-30`); text buttons are exactly `bonus`. Always match tags **exactly**, never with `LIKE 'bonus%'`. |

**Naming rule for tests.** Add a variant suffix after the offer: `home-start-30-a`, `home-start-30-b`. A variant never needs more than ~4 extra characters, so the 40-character limit is safe for every current tag. Use lowercase letters, digits, `-` and `_` only, or the character is silently dropped.

**Reading the clicks (until the admin report exists).** A developer can run this against the PostgreSQL database (the SQLite fallback uses `datetime('now','-7 days')` instead of `now() - interval '7 days'`):

```sql
SELECT b.slug                                  AS broker,
       c.source                                AS placement_tag,
       COUNT(*) FILTER (WHERE c.clicked_at >= now() - interval '7 days')  AS clicks_7d,
       COUNT(*) FILTER (WHERE c.clicked_at >= now() - interval '30 days') AS clicks_30d,
       COUNT(*)                                AS clicks_total
FROM broker_clicks c
JOIN brokers b ON b.id = c.broker_id
GROUP BY b.slug, c.source
ORDER BY clicks_30d DESC;
```

**Two traps that quietly corrupt a test**

1. **Carousel position bias.** Every strip rotates through up to 8 banners (3 rounds, one per broker in turn) and starts on the slide set by `startAt`. The first slide is on screen for most visitors, who leave before the second appears. So *offers are not shown equally often*, and comparing `home-start-30` with `home-platforms` mostly compares first-slide with later-slide exposure. For a fair test, either randomise the start slide per visitor or compare only slides that sit in the same position.
2. **Mixed audiences.** A test run across pages with different traffic (home vs. academy) measures the pages as much as the ads. Compare like with like.

### 4.5 Test duration and sample size

- **Run whole weeks, at least two (14 days).** Forex and CFD traffic swings by weekday and by news days; a half-week can be all Monday.
- **Decide the rule before looking:** the metric, the minimum duration, the minimum sample, and what counts as a win. Do not stop early because one variant looks ahead.
- **Minimum before reading a CTR:** 1,000 impressions **and** 30 clicks per variant. Below that, the result is noise.
- **Needed impressions per variant** to detect a real difference (95% confidence, 80% power, two-sided):

| Baseline CTR → hoped-for CTR | Impressions needed **per variant** |
|---|---|
| 0.3% → 0.6% | ≈ 7,800 |
| 0.5% → 1.0% | ≈ 4,700 |
| 1.0% → 1.5% | ≈ 7,700 |
| 1.0% → 2.0% | ≈ 2,300 |
| 2.0% → 3.0% | ≈ 3,800 |
| 2.0% → 4.0% | ≈ 1,100 |

  The practical meaning: **with a few thousand impressions a month, only roughly doubled CTRs can be detected.** If a test ends without a clear winner, call it a tie and keep the cheaper or safer variant.
- **Revenue decisions lag clicks by weeks.** Funded-account data arrives from the brokers later. Use CTR to pick a creative; use funded accounts to judge a placement, and wait at least 30 days after the test ends before treating the money result as final.
- **One change at a time per page.** Do not change a headline and a colour, or test two placements on the same page, at once.

### 4.6 How to split visitors fairly (small code change)

The system has no experiment tool. The smallest honest version is a per-visitor coin flip kept in the browser, adding the variant to the `src` tag:

```ts
// lib/ab.ts — sketch, not yet in the codebase
const KEY = "ab-v1";
/** Returns "a" or "b", the same for this visitor every time. Falls back to "a" if storage is blocked. */
export function abBucket(test: string): "a" | "b" {
  try {
    const all: Record<string, "a" | "b"> = JSON.parse(window.localStorage.getItem(KEY) ?? "{}");
    if (!all[test]) {
      all[test] = Math.random() < 0.5 ? "a" : "b";
      window.localStorage.setItem(KEY, JSON.stringify(all));
    }
    return all[test];
  } catch {
    return "a";
  }
}
```

Use it only in client components, after mount (calling it during server rendering would make the server and browser HTML differ). It is another use of localStorage, so it belongs in the privacy-page update in 7.8.

### 4.7 Test order, and why

| # | Test | Why this position | Needs | Primary metric | Min. duration |
|---|---|---|---|---|---|
| 0 | **Baseline, no test.** All placements on, 14 days of clean data per tag. | You cannot tell a good result from a bad one without a baseline. | Phase 0 | CTR and clicks/1,000 page views per tag | 14 days |
| 1 | **Native Sponsored card vs. no card** on `/brokers` (50/50 split). | Biggest expected upside on the page where visitors are comparing brokers. | Phase 2 build + `abBucket` | Clicks and funded accounts per 1,000 page views | 21 days |
| 2 | **Native card vs. image banner for the same broker** in the same position. | Answers the "is native really better here" question with your own data. | Phase 2 | CTR, then funded accounts | 21 days |
| 3 | **Colourway on the home strip:** site-native (forest / emerald) vs. broker-brand colours. | Directly tests the "does it need to look like our site" question; images only. | 2 images per offer + `abBucket` | CTR | 14 days |
| 4 | **Headline A vs. B on the 300×250** (fact-led vs. benefit-led, section 5.4). | One creative feeds three placements (review rectangle, card, exit), so a win is reused. | 2 images + `abBucket` | CTR | 14 days |
| 5 | **Pop-up card trigger:** 8 s vs. 20 s vs. scroll-only. | Timing is a config change; watch the guardrail metric. | config + `abBucket` | CTR and bounce rate | 14 days |
| 6 | **Exit window on vs. off** (holdout: half of visitors never see it). | Tests whether it adds clicks or just moves them. | `abBucket` | Total clicks per 1,000 sessions | 21 days |
| 7 | **Side ads on vs. off** (switch weekly, alternate). | Probably the weakest placement; remove it if it adds nothing. | config only | Total clicks per 1,000 page views | 28 days |


---

## 5. Banner design brief

*For the designer. Everything needed to deliver a file that can be dropped into the site is on this page. Developers: the files go in `public/images/banners/<broker-slug>/`, and no code change is needed to replace an existing file.*

### 5.1 The four sizes

Every image is made at **2× resolution** and shown at half that size in CSS pixels, because the site serves the file untouched (no automatic resizing) and 2× keeps the text sharp on phones and laptop screens. **Names use the CSS size, not the file's pixel size.**

| Name in the file | Shown at (CSS px) | **File size in pixels (2×)** | Ratio | Where it appears |
|---|---|---|---|---|
| `…-600x90.webp` | 600 × 90 | **1200 × 180** | 6.7 : 1 | Page strips from 640 px wide upward |
| `…-320x100.webp` | 320 × 100 | **640 × 200** | 3.2 : 1 | Page strips on phones (below 640 px wide) and the phone bottom bar |
| `…-300x250.webp` | 300 × 250 | **600 × 500** | 1.2 : 1 | Review-page rectangle, pop-up card, exit window |
| `…-120x600.webp` | 120 × 600 | **240 × 1200** | 1 : 5 | Side ads on screens at least 1480 px wide and 760 px tall. **Only needed for offers marked `tall: true`.** |

**File name pattern:** `<broker-slug>-<offer-key>-<size>.webp`, all lowercase, hyphens only. Example: `vida-markets-start-30-300x250.webp`. The offer key must match the `key` in `config/banners.ts`.

**One 300×250 serves three placements.** If time is short, make the 300×250 first, then the 600×90 + 320×100 pair, then the 120×600.

### 5.2 Safe zones, bleed and corners

- **Bleed.** The background colour or artwork must run to every edge of the file. No transparent pixels, no baked-in border, shadow or rounded corner. The page clips each banner with a **12 px corner radius** (`rounded-xl`) and adds its own spacing and the word "Advertisement" above it.
- **Safe zone.** Keep logos, text and the button inside this margin from every edge (CSS px; double it in the 2× file). Anything outside may be clipped by the rounded corners.

| Size | Safe margin (CSS px) | Usable area (CSS px) |
|---|---|---|
| 600×90 | 12 | 576 × 66 |
| 320×100 | 12 | 296 × 76 |
| 300×250 | 14 | 272 × 222 |
| 120×600 | 10 | 100 × 580 |

- **The squint test.** Shrink the design to 50%. Can you still read the headline and spot the button? If not, the type is too small or the layout too busy.
- **No animation, no flashing, no blinking.** Files are static; the site rotates banners itself. (The Coalition for Better Ads lists flashing animated ads among unacceptable mobile formats — background knowledge, not re-checked — and they are a trust-killer on a finance site anyway.)

### 5.3 Visual hierarchy, size by size

The eye should land on 1 → 2 → 3 in this order. Sizes below are CSS px (double for the file).

**600×90 (and its 320×100 phone twin)**

```
┌─────────────────────────────────────────────────────────────────────┐
│ ┌────────┐  ① HEADLINE, one line (Manrope 800, 17–18 px)  ┌───────┐ │
│ │ ② LOGO │     support line (Inter 500, 11 px, optional)    │③ CTA  │ │
│ │ ≤ 150  │  disclaimer (Inter 500, 8 px) ───────────────    └───────┘ │
│ └────────┘                                                 28–30 px   │
└─────────────────────────────────────────────────────────────────────┘
 320×100: logo left (≤ 80 px wide) · headline max 2 lines, 14 px · CTA pill 28 px tall · disclaimer bottom, 8 px
```

**300×250**

```
┌──────────────────────────────┐
│ ② LOGO (≤ 28 px tall)        │
│ ① HEADLINE, 2–3 lines        │
│    Manrope 800, 22 px        │
│  ✓ proof point (Inter 13 px) │
│  ✓ proof point               │
│ ┌──────────────────────────┐ │
│ │ ③ CTA, full width, 36 px │ │
│ └──────────────────────────┘ │
│ disclaimer, 2 lines, 8 px    │
└──────────────────────────────┘
```

**120×600**

```
┌────────────┐
│ ② LOGO     │  ≤ 100 px wide
│            │
│ ① HEADLINE │  stacked, ≤ 4 short lines,
│   Start    │  Manrope 800, 18–20 px
│   from     │
│   $30      │
│ support    │  Inter 500, 11 px, 2–3 lines
│ ┌────────┐ │
│ │ ③ CTA  │ │  ≈ 96 × 32 px
│ └────────┘ │
│            │
│ T&Cs apply.│  disclaimer, centred, 3 lines, 8 px
│ Your capital│
│ is at risk.│
└────────────┘
```

**Rules for all sizes:** one headline, one button, one logo. Maximum two proof points. Nothing else. The whole banner is one link, so the button is a visual cue, not a separate target; make it look like a button (solid fill, rounded) anyway. Button text is sentence case, verb first, at most three words: *Open account*, *Try free demo*, *See platforms*.

### 5.4 Headline formula and examples

**Formula: [specific fact or number] + [what it gives the visitor]. Nothing else.**

| Size | Maximum | Ideal |
|---|---|---|
| 600×90 | 6 words | 4 |
| 320×100 | 5 words | 4 |
| 300×250 | 8 words | 5 |
| 120×600 | 4 words, one to two per line | 3 |

A number beats an adjective. A fact the visitor can check beats a promise. Sentence case, no exclamation marks, no capital-letter shouting, no countdowns.

| ✅ Strong | Why it works |
|---|---|
| "Open an account from $[minimum]" | Specific; the visitor can check it against the broker table on `/brokers`. **The number must be the one the broker states on its own site and must match this site's tables.** |
| "MT4 and MT5 platforms" | A plain, verifiable product fact. |
| "Practise free on a demo account" | Low commitment, true, and suits visitors who are still comparing. |
| "No minimum deposit" | Only if the broker's own site says so for accounts opened through our link. |
| "$10,000 practice account, free" | Specific amount, free, no promise of results. |

| ❌ Weak or not allowed | Why |
|---|---|
| "BEST FOREX BROKER 2026!!!" | A superlative nobody can prove; shouting; "best" claims are off-limits (section 7.3). |
| "Guaranteed profits" / "Earn $500 a day" | A promise of outcome. Never. |
| "Trade like a pro" | Vague, and implies skill or results. |
| "Limited time. Act now!" | Fake urgency, unless the offer has a real, printed end date. |
| "Click here" | No benefit stated. |
| "Free money bonus" | "Free money" is misleading and bonuses are restricted in several jurisdictions (7.3). |
| "Don't miss out" | Pressure language for a risky product. |

*All numbers in this table are placeholders to show the pattern. Use only figures taken from the broker's own site, and keep a note of the source page for each claim (each `Banners/<broker>/build.py` already records these).*

### 5.5 Risk disclaimer on every banner

**Site rule (unchanged): every banner carries "T&Cs apply. Your capital is at risk."** Where there is room, add the one-sentence CFD warning. Text is Inter 500, **8 px minimum (16 px in the 2× file)**, contrast at least 4.5 : 1 against its background, never inside the button, never overlapping artwork.

| Size | Text | Placement |
|---|---|---|
| 600×90 | "CFDs carry a high risk of losing money rapidly due to leverage. T&Cs apply. Your capital is at risk." (one line, about 100 characters) | Bottom edge, aligned with the headline's left edge. If it does not fit on one line, cut to the short form only. |
| 320×100 | "T&Cs apply. Your capital is at risk." | Bottom edge, one line. |
| 300×250 | "CFDs are complex instruments and come with a high risk of losing money rapidly due to leverage. T&Cs apply. Your capital is at risk." | Bottom, two lines, under the button. |
| 120×600 | "T&Cs apply. / Your capital / is at risk." | Bottom, centred, three lines. |

The dots under a carousel are drawn *below* the image so they never cover this line. For visitors in the UK, EU or Australia the wording must be replaced by the regulator's wording — but those visitors should not see these banners at all (section 7).

### 5.6 Colours and fonts

**Site colours (from the design tokens in the code)**

| Name | Hex | Use in a banner |
|---|---|---|
| Forest | `#132720` | Main dark background; text on light backgrounds |
| Emerald | `#26c48c` | Button fill, check marks, small accents |
| Emerald dark | `#0c6b4c` | Text links on light backgrounds |
| Pale sage | `#e2e9dd` | Light background |
| Sage deep | `#d1dcd0` | Dividers on light backgrounds |
| Off-white (the site's "white") | `#f2ecde` | Text on dark backgrounds. The site's whites became this warm cream on 3 Nov 2026; pure `#ffffff` text in a banner is a little harsher than the page around it, but the banners already delivered are unchanged and fine |
| Ink | `#0b1511` | Near-black text |
| Muted | `#52615b` | Disclaimer text on light backgrounds |
| Line | `#d8dccd` | Hairlines |
| Gold | `#e6b84a` | **Reserved** for the site's own "Featured partner" / "Sponsored" tag. Do not use in banners. |

**Fonts:** headlines **Manrope** (weights 700–800); everything else **Inter** (400–600; disclaimers 500). Both are free Google Fonts with an open licence, so they can be embedded in images.

**Contrast, checked 3 Nov 2026 (WCAG ratio; 4.5 : 1 or more is needed for small text)**

| Text on background | Ratio | OK? |
|---|---|---|
| White on forest | 15.7 | ✅ |
| Forest on emerald (button text) | 7.0 | ✅ |
| Ink on emerald | 8.3 | ✅ |
| Forest on pale sage | 13.1 | ✅ |
| Muted on white | 6.5 | ✅ (disclaimer on light) |
| Muted on pale sage | 5.5 | ✅ |
| Emerald dark on white | 5.9 | ✅ |
| **White on emerald** | **2.2** | ❌ never put white text on an emerald button |
| **Emerald on white** | **2.2** | ❌ never use emerald as text on a light background |
| `#c9d6d1` on forest (suggested disclaimer colour on dark) | 10.5 | ✅ |

**Broker colours versus site colours.** The delivered banners put each broker's brand colours inside the site's typography, corner treatment and disclaimer style. That is deliberate: brokers usually require their own colours in approved creatives. A blanket "only use green" rule (the earlier version of this guide) would clash with that. Whether the site-native look (forest / emerald) *performs* better than the broker look is an open question, and it is test 3 in section 4.7. Hard limits either way: no neon, no clashing red-on-green pairs, no stock photography, no gradient that makes the disclaimer unreadable.

### 5.7 File requirements

| Requirement | Value |
|---|---|
| Format | **WebP**, static, no animation, no transparency |
| Colour | sRGB |
| Pixel size | exactly the 2× sizes in 5.1 |
| File weight | **target ≤ 35 kB** for 600×90 and 320×100, **≤ 45 kB** for 300×250 and 120×600; **hard limit 100 kB**. (The 27 delivered files weigh 12–30 kB.) |
| Quality | Lossy at quality 88–92 for artwork with gradients or photos; try **lossless** too for flat colour and text only, and keep whichever file is smaller |
| Delivery | One folder per broker: `public/images/banners/<broker-slug>/` |

Compression examples (either tool is fine):

```
cwebp -q 90 -m 6 -sharp_yuv input.png -o vida-markets-start-30-300x250.webp
cwebp -lossless -z 9 input.png -o vida-markets-start-30-300x250.webp   # compare sizes, keep the smaller
# Python / Pillow:  image.save("out.webp", "WEBP", quality=90, method=6)
```

### 5.8 Alt text

Set in `config/banners.ts` as `offers[].alt`, for example `start from a $30 deposit`. The component turns it into "*Broker name*: start from a $30 deposit. Apply for an account. T&Cs apply. Your capital is at risk." Keep `alt` to a short phrase naming the offer, with no keyword stuffing, and make sure it says what the banner says.

### 5.9 Hand-off checklist (one per file)

- [ ] Correct 2× pixel size; name follows the pattern; offer key matches the config
- [ ] Background runs to every edge; nothing important outside the safe margin
- [ ] One logo (the broker's own, never redrawn), one headline, one button, at most two proof points
- [ ] Headline within the word limit; every number comes from the broker's own site; no banned phrase (7.3)
- [ ] Disclaimer present, at least 8 px, contrast at least 4.5 : 1, not inside the button
- [ ] Fonts Manrope + Inter; colours from the table above (or the broker's approved palette)
- [ ] Passes the squint test at 50%
- [ ] File weight within the limits; static WebP
- [ ] Source page for each claim recorded next to the file
- [ ] **The broker has approved the creative in writing** (their compliance team, not just their affiliate manager)

---

## 6. Placements ranked, and the revenue model

### 6.1 The formula

```
Monthly revenue per placement
    =  viewed impressions  ×  CTR  ×  click-to-funded-account rate  ×  payout per funded account
```

The owner's shorthand "traffic × CTR × commission" is the same thing; the missing middle term (**how many clicks turn into a *funded* account**) is the one that moves the answer most. Brokers pay on funded accounts, not on clicks.

| Input | Where to get the real number | What to use until then |
|---|---|---|
| Viewed impressions | The host's analytics, or the Phase 0 impression counter | Page views × share of pages with the placement × share who scroll to it |
| CTR | Clicks with the placement's tag ÷ impressions (section 4) | The "Amber" bands in 4.3 |
| Click → funded account | Each broker's affiliate dashboard (registrations, first deposits) after the first ~100 clicks per broker | 2% (placeholder) |
| Payout per funded account | **The affiliate agreement with each broker** | $300 (placeholder, the low end of the one published mid-market range of $300–$800) |

### 6.2 A worked example (illustration only — every input is an assumption)

Assume **50,000 page views a month** (not Investing Do's real figure, which is unknown), 2% of clicks becoming funded accounts, and $300 per funded account.

| Placement | Viewed impressions | CTR | Clicks | Funded accounts | Revenue |
|---|---|---|---|---|---|
| Native Sponsored card (not built yet) | 7,000 | 2.0% | 140 | 2.8 | $840 |
| Wide strips (all pages) | 15,000 | 0.30% | 45 | 0.9 | $270 |
| Pop-up card (desktop) | 5,000 | 1.0% | 50 | 1.0 | $300 |
| Phone bottom bar | 6,000 | 0.5% | 30 | 0.6 | $180 |
| Review-page rectangle | 2,500 | 1.0% | 25 | 0.5 | $150 |
| Exit window | 2,000 | 1.0% | 20 | 0.4 | $120 |
| Side ads | 5,000 | 0.15% | 7.5 | 0.15 | $45 |
| **Total** | | | **317.5** | **6.35** | **≈ $1,905** |
| *Total without the native card* | | | | | *≈ $1,065* |

**How wrong could this be?** Very.

| Scenario | CTR | Click → funded | Payout | Monthly total |
|---|---|---|---|---|
| Pessimistic | half | 1% | $300 | ≈ $480 |
| Central (table above) | as above | 2% | $300 | ≈ $1,900 |
| Optimistic | 1.5× | 3% | $600 | ≈ $8,600 |

An 18-fold spread between pessimistic and optimistic. The totals also add placements together as though a visitor never sees two of them; in reality they overlap, so the real total is lower than the sum. **Use this table to see which levers matter, not to forecast income.** Replace the assumptions with real numbers after the first month of clean data.

### 6.3 The six existing placements, ranked (plus the native card)

Ranking logic: **visitor intent** (are they ready to act on a broker?), then **visibility**, then **annoyance and compliance risk**, then **effort**. CTR ranges are **planning assumptions** (see 3.6).

| Rank | Placement | Slots and tags | Who sees it | Planning CTR | Why this rank | Main risk |
|---|---|---|---|---|---|---|
| **New (build it)** | **Native Sponsored card** | `native-brokers`, `native-home` | Everyone on `/brokers` and the home page | 1–3% | Looks like the content the visitor came for; sold as a separate product by FXEmpire. See section 8. | Must be clearly labelled; untested here |
| **1** | **Rectangle on a partner's review page** (scoped) | `review-rectangle` → tag `review-<offer>` | Readers of Vida Markets, PrimeXBT or Xellion reviews | 0.5–1.5% | The visitor is already reading about *that* broker; the offer matches the page; zero annoyance. | Small volume (three pages) |
| **2** | **Wide strips between sections** | `brokers-wide`, `compare-wide`, `bonuses-wide`, `home-wide`, `home-mid`, `markets-wide`, `news-wide`, `academy-wide` | Almost every page | 0.2–0.6% | The volume engine: eight page types, no interruption. Order of value inside this group follows intent: **brokers → compare → bonuses → home → markets → news → academy**. | Banner blindness; position bias in the carousel (4.4) |
| **3** | **Pop-up card** (bottom-left slide-in, ≥640 px wide) | `pop-<offer>` | Visitors who stay 8 s or scroll 40%; once per 6 h | 0.5–1.5% | Appears when the visitor is engaged; usually the best CTR of the interruptive formats. | Annoyance; watch bounce rate |
| **4** | **Exit window** (desktop with a mouse) | `exit-<offer>` | Visitors leaving after at least 15 s; once per 24 h | 0.5–2% | Small audience, but it catches people who are about to leave anyway. | Annoyance; full-screen dark backdrop |
| **5** | **Phone bottom bar** (<640 px) | `bar-<offer>` | Phone visitors after 6 s or 30% scroll; once per 6 h | 0.3–0.8% | Phones may be the majority of traffic, so volume could be big. | Accidental taps; screen space (kept small, about 133 px) |
| **6** | **Side skyscrapers** (≥1480 × 760 px screens) | `side-<offer>` | Large-monitor visitors only | 0.05–0.2% | Costs the layout nothing, but few see it and people ignore tall margin ads. Since 3 Nov they appear only beside light stretches (four on the home page, plus the list sections of `/brokers`, `/bonuses` and `/news`), so they no longer cross dark banners. | Low payoff; remove if a test shows no lift |

**Where in the page is just as important as which format.** Never place ads in the hero, above the first heading, or inside lesson pages (the system already keeps them off lessons, legal pages and `/admin`); never put a competitor's ad on a broker's own review page (the scoped system already enforces this).

### 6.4 Quick wins versus code changes

| Change | Kind | Rough effort | What it does |
|---|---|---|---|
| Replace a weak headline by re-rendering the same file name | **Images only** | Hours | New creative live as soon as the file is copied |
| Add a second headline version (`-b`) for each main offer | Images + one config line per offer | About a day | Makes test 4 possible |
| Make a 120×600 for an offer that lacks one, and set `tall: true` | Images + one config line | Half a day | More variety in the skyscrapers |
| Change pop-up delays, scroll triggers, rotation speed, start slide | **Config only** (`POPUP_ADS`, `intervalMs`, `startAt`) | Minutes | Tune without new files |
| Switch a weak strip off (for example `news-wide`) | **Config only** | Minutes | Less clutter on pages that earn little |
| Update the privacy page | Content | About an hour | Removes a compliance gap (7.8) |
| Impression counter + "clicks by placement" admin report | **Code** (backend and frontend) | Two to three days | Makes every number in this guide checkable |
| Geo-gate sponsored placements | **Code** + data | Two to three days | Closes the biggest legal exposure |
| Native Sponsored card | **Code** | Two to three days | Largest expected upside |
| `abBucket` test splitter | **Code** (small) | Half a day | Allows fair A/B tests |

*Effort figures are rough estimates for an experienced developer on this codebase; they are not quotes.*


---

## 7. Compliance and legal checklist

> **Read this first.** This section collects what the research found and turns it into a checklist. It is **not legal advice**, and some of the regulator wording below is quoted from widely published sources and **has not been checked against the official rule text** (the FCA Handbook PDF could not be read). Take the checklist and the list of questions in 7.10 to a lawyer or compliance adviser who knows the markets you target, and have each broker's compliance team confirm the exact words on its own creatives.

### 7.1 The first question: who sees these ads?

Regulation attaches to *the audience*, not to the banner. The research dossier (`broker-info.md`, compiled from each broker's own site and regulatory registers) records this about the three active partners:

| Partner | Regulation recorded | Countries its own site excludes | Other facts recorded |
|---|---|---|---|
| **Vida Markets** | One South African entity holds an FSCA licence (discretionary financial services). The retail entities named (Anguilla, St Vincent & the Grenadines) are stated as **non-regulated**. | United States, North Korea and sanctioned jurisdictions only (so the UK, EU and Australia are *not* excluded) | **Belgium's FSMA and Spain's CNMV have published investor warnings about Vida Markets soliciting clients without a local licence.** Trustpilot about 2.5 / 5; WikiFX 3.41 / 10. |
| **PrimeXBT** | FSCA-authorised financial services provider (South Africa) | US, Canada, **UK and EU ("restricted from public marketing and solicitation")**, and others | Accepts Pakistan |
| **Xellion** | Investment-adviser licence in Mauritius (an *advisory* licence, not a retail brokerage one); client retail accounts are onboarded under an **unregulated** Saint Lucia company | **EU**, US, Canada, **Australia**, Japan and sanctioned countries (the UK is not named) | Accepts Pakistan |

What follows from that:

1. **None of the three is recorded as authorised by the FCA (UK), ASIC (Australia) or CySEC / an EU regulator.** The "standard" retail-CFD risk warnings in 7.2 are written for authorised firms; an unauthorised offshore firm cannot supply the approved text or the required percentage.
2. **Two of the three (PrimeXBT, Xellion) tell UK and/or EU people not to open accounts; Xellion also excludes Australia.** Showing their ads to those audiences contradicts the brokers' own terms.
3. **Vida Markets has regulator warnings against it in two EU countries.** That is a reason to be extra careful about showing Vida to EU visitors, and a reason for the Vida review page to state those warnings plainly (the `red_flags` field exists for this). Promotional claims next to an unflagged risk are the easiest way to look misleading.
4. **All three accept Pakistan**, which is presumably where much of the target audience is. Local rules apply: the Securities and Exchange Commission of Pakistan has issued public warnings about unauthorised online trading platforms (one dated 9 April 2025 turned up in earlier research). **Take local legal advice before promoting offshore brokers to Pakistani residents.**

**Recommended default (owner and lawyer to confirm): hide every sponsored placement — banners, pop-ups, native card — from visitors in the UK, the EU / EEA and Australia, and from the United States, Canada and any country a particular partner excludes. Keep the editorial reviews and comparison tables visible everywhere.** Section 8.7 sketches how. Geotargeting is an ordinary product feature on comparison sites (FXStreet sells it).

### 7.2 Risk-warning wording by regulator (to verify)

The rules below are for **authorised** firms' marketing. They matter here in two ways: (a) if a licensed partner is ever added and shown in that jurisdiction, its creatives must carry this wording; (b) they show what regulators consider the minimum.

| Regulator | Rule (as widely published — **verify**) | Standard wording (long form) |
|---|---|---|
| **UK — FCA** | Retail CFD marketing restrictions in the FCA Handbook (COBS 22.5), including a firm-specific loss percentage that is kept current (at least annually) | "[XX]% of retail investor accounts lose money when trading CFDs with this provider. You should consider whether you understand how CFDs work and whether you can afford to take the high risk of losing your money." |
| **EU — ESMA, applied by national regulators (for example CySEC)** | ESMA's 2018 CFD product-intervention measures, now in national rules | "CFDs are complex instruments and come with a high risk of losing money rapidly due to leverage. [XX]% of retail investor accounts lose money when trading CFDs with this provider. You should consider whether you understand how CFDs work and whether you can afford to take the high risk of losing your money." |
| **Australia — ASIC** | ASIC's CFD product-intervention order (in force since 29 March 2021; current legal status to be confirmed) restricts leverage, requires negative-balance protection, **bans giving retail clients benefits or inducements to trade (including bonuses)**, and prescribes a risk warning | The exact prescribed text was **not retrieved**. Obtain it from ASIC's instrument or from a licensed firm's approved creative. |

The first sentence of the EU wording is the same as the first sentence of the site's own `RISK_WARNING` constant (`lib/site-config.ts`), which is why it appears under the broker lists. The percentage in the second sentence is **specific to the provider and must come from the provider** — the site can never invent it.

**Where the warning goes, by banner size, for any regulated audience:**

| Banner | Can it carry the long form? | What to do |
|---|---|---|
| 300×250 | Yes: 4–5 lines at 8 px along the bottom (about 272 px wide). Make the bottom 40 px a plain warning panel. | Use only the licensed broker's approved creative. |
| 600×90 | Barely: only as a single line at 8 px, and only if the broker's compliance team accepts a shortened wording | Prefer a text link beside the banner |
| 320×100, 120×600 | **No.** There is no room for the long wording at a readable size. | **Do not show these sizes to regulated audiences.** Use the 300×250 or a text link to the full warning. |

Do not shorten a regulator-prescribed warning unless the broker's compliance team confirms in writing that the regulator allows the short form.

### 7.3 What a banner, pop-up or native card must never say

| Never say | Why |
|---|---|
| "Guaranteed", "risk-free", "sure profit", "easy money", "passive income", income figures ("earn $X a day") | Promises of outcome; misleading and prohibited in every regime reviewed |
| "Best broker", "#1", "top-rated", "safest", "most trusted" | Superlatives nobody can prove. On this site, rankings belong to the editorial pages with their published method, never to a paid banner. |
| **"Regulated", "licensed", "secure", "trusted"** without the regulator, the entity and the licence number | The recorded facts show why: Vida's FSCA licence belongs to a different entity from the retail ones; Xellion's licence is advisory and clients are onboarded elsewhere. "Regulated" on a banner would mislead. |
| "Free money", "bonus", deposit match, no-deposit bonus | Inducement rules (ASIC bans them; several EU regimes restrict them; FCA/ESMA treat them as high-risk); and the numbers often conflict with the broker table (the Vida bonus banners are left out for exactly this reason) |
| Countdown timers, "only 3 left", "limited time" with no real end date | False urgency |
| Past-performance claims, customer testimonials about profits | Misleading, and testimonials can be invented |
| "Negative balance protection", "segregated funds", "compensation scheme" | Only if the broker states it for the entity that contracts with the client |
| A comparison ("lowest spreads") without a dated, public source | Unsubstantiated comparative claim |
| A regulator's name or logo implying endorsement | Misleading |
| Anything aimed at under-18s | Not allowed |

And the owner's standing rules: only claims the broker makes on its own website; never redraw a logo; the disclaimer on every banner.

### 7.4 The site is itself a "financial promoter"

- **UK.** Communicating a financial promotion to UK consumers generally requires the promoter to be authorised or the promotion to be approved by an authorised firm (FSMA section 21). A website that carries paid promotions for an unauthorised overseas CFD firm, aimed at UK visitors, is the textbook risk. The geo-gate in 7.1 is the practical protection; a lawyer should confirm what else is needed.
- **EU.** National regulators have acted against unlicensed solicitation (the Belgian and Spanish warnings above are examples).
- **Australia.** ASIC's regime, including the ban on inducements, applies to promotion aimed at Australians.
- **Anywhere.** Check the local rules of each country the site targets, including Pakistan.

### 7.5 `rel="noopener sponsored nofollow"`: what it does, and how it is enforced

| Value | Job |
|---|---|
| `sponsored` | Tells search engines the link is an advertisement or paid placement. Google's own page on qualifying outbound links says to mark "advertisements or paid placements" with it. |
| `nofollow` | The older, generic "don't count this link" value; Google says several values can be combined in one `rel`. Kept alongside `sponsored` as a fallback for other crawlers. |
| `noopener` | Security: stops a page opened with `target="_blank"` from controlling the tab that opened it. |

**Why it matters for SEO.** Affiliate links are paid links. Google asks sites to qualify them, and treating unqualified paid links as manipulation of rankings is part of its link-spam policies (background knowledge; the Google page retrieved states the rule but not the penalty). An unmarked affiliate link is a risk to the rankings of the whole site, not just the page it sits on. Several affiliate programmes also require it.

**How it is enforced today (verified in the code on 3 Nov 2026)**

- One constant, `BROKER_LINK_REL = "noopener sponsored nofollow"` in `lib/broker-links.ts`, is the only place the value is written.
- It is applied in three components that make affiliate links: `apply-button.tsx` (every text "Open account" button, including the new native card), `ad-carousel.tsx` (every banner slide, side ad and pop-up) and `banner-slot.tsx` (single-image slots).
- Every `/go/…` URL is built by `getRegisterUrl(slug, source)`. A search found **no hard-coded `/go/` URL** outside that helper (apart from comments).
- The `/go` route answers with `X-Robots-Tag: noindex, nofollow` and `Cache-Control: no-store`, and `robots.txt` disallows `/go/`. Search engines therefore neither crawl nor cache the redirect.
- Non-affiliate external links (a broker's own website, "Offer terms", news items) use `noopener nofollow` without `sponsored`, which is correct because no commission is earned on them.

**How to keep it enforced.** Add this to the code-review checklist, and run it before every release; the only results should be non-affiliate links (news, WhatsApp, social, a broker's own site, "Offer terms"):

```
grep -rn 'target="_blank"' frontend/src | grep -v BROKER_LINK_REL
```

Rule for new components: **anything that links to `/go/` must import `BROKER_LINK_REL`** (or use `ApplyButton`). A small test that fails if a `/go/` link lacks `sponsored` would make this automatic.

### 7.6 Are the pop-ups compatible with Google's guidance on intrusive interstitials?

**What Google says** (its 2016 announcement, read on 3 Nov 2026): pages can rank lower when content is not easily accessible after a user taps a **mobile** search result — for example a pop-up covering the main content right after arriving from search or while scrolling; a standalone interstitial the user must dismiss; or a layout where the top of the page looks like an interstitial and the real content sits below the fold. Not penalised: legal dialogs (cookies, age checks), login dialogs for non-public content, and **banners that use a reasonable amount of screen space and are easy to dismiss**. It is one ranking signal among hundreds and it is **mobile-only**.

| Pop-up | When it appears | What it covers | Verdict |
|---|---|---|---|
| **Slide-in card** | Screens ≥ 640 px wide, after 8 s or 40% scroll, once per 6 h | A 324 px card in a bottom corner; content stays usable | **Low risk.** Small, late, dismissible; not a full-screen element. |
| **Phone bottom bar** | Phones, after 6 s or 30% scroll, once per 6 h | A strip about 133 px tall (roughly a fifth of a 667 px-high phone screen) | **Low to moderate.** It fits the "banner using a reasonable amount of screen space and easy to dismiss" category and never appears on arrival, but keep it small and keep the close button reachable. Re-check on very small phones. |
| **Exit window** | Desktop with a mouse and screens ≥ 1024 px, after 15 s on the page, when the pointer leaves through the top; once per 24 h | Full-screen dialog with a dark backdrop | **Low for the Google signal** (mobile-only, never on arrival, never on touch). **Highest annoyance** for visitors; it is test 6 in section 4.7. |

Other points: nothing opens on arrival; nothing blocks a lesson, legal, sign-in or admin page; the page does not shift when a pop-up opens (they are fixed-position); there are no flashing or auto-playing elements. The Coalition for Better Ads standards (which Chrome's built-in ad filter follows) list pop-ups on arrival, auto-play video with sound, countdown pre-roll ads and very large sticky ads among unacceptable formats — from background knowledge, not re-checked — and none of the three pop-ups here is of those kinds. The side ads are not pop-ups: they are small (120×600) units in the empty margins, never over the content, and they appear only on screens at least 1480 px wide; whether that counts as a "large sticky ad" in the Coalition's list is background knowledge and was not re-checked, but the list's concern is ads that take a big share of the screen, which these do not. Google AdSense and third-party ad networks are **not** used and must not be added without the owner's approval.

### 7.7 Labelling the ads

- **Banners and pop-ups** already carry the word "Advertisement" (small, muted text). Raise it to at least 11–12 px so it is obvious; the muted colour already passes contrast (6.5 : 1 on white).
- **Native card (section 8):** a visible "Sponsored" tag plus a one-line "Paid placement: we may earn a commission" note, placed next to the button.
- **Consider renaming the existing "Featured partner" tag** on organic cards. "Featured" can read as an editorial pick; "Sponsored partner" or "Paid partner" says what it is. The UK advertising code and the US FTC both expect paid relationships to be clear to a normal reader (background knowledge; check with a lawyer). The decision is the owner's.
- Keep the AFFILIATE_DISCLOSURE sentence near broker lists, and consider a short version **above** the grid on `/brokers` (as DailyForex does).

### 7.8 Privacy: one gap that needs fixing now

The pop-ups store the time they were last shown in the browser's **localStorage** under the key `popup-ads-v1`, so a visitor is not nagged. The current privacy page says the site uses local storage "**only** for the academy progress", so that statement is no longer true. In the EU and UK, storing anything on a visitor's device for a purpose that is not strictly necessary — and frequency capping is not — generally needs consent under the e-privacy rules (check with a lawyer); the geo-gate in 7.1 removes those visitors from the pop-ups, but the page must still be accurate for everyone.

Suggested replacement sentence for the "Cookies and storage" section of the privacy page:

> "We also use your browser's local storage to remember that you closed an advertisement, so we do not show it again straight away. It holds only a time stamp. When you click an advertisement or an Apply button we count the click (which page it was on and which broker) without storing anything that identifies you."

If an impression counter or analytics tool is added (Phase 0), or the `abBucket` splitter (4.6), update the page again to say so.

### 7.9 Pre-launch checklist for any new or changed ad

- [ ] The broker has approved the creative in writing (its compliance team)
- [ ] Every claim is from the broker's own site; the source page is recorded
- [ ] Numbers on the banner match the numbers in this site's broker table and bonus page
- [ ] No banned phrase (7.3); no "regulated / licensed / safe" without regulator and entity
- [ ] Disclaimer present at the right size and contrast (5.5)
- [ ] The link goes through `getRegisterUrl()` and carries `BROKER_LINK_REL`
- [ ] Not shown to UK / EU / Australia / excluded countries (7.1)
- [ ] Not shown on a competitor's review page, a lesson page, or any legal / admin page
- [ ] "Advertisement" or "Sponsored" label is visible
- [ ] Privacy page matches what the ad system stores
- [ ] No third-party ad network or script added
- [ ] No referral link appears in any file, comment, chat or screenshot

### 7.10 Questions to take to a lawyer

1. Which countries may the site lawfully show sponsored placements to, given these three partners?
2. Does promoting these partners to residents of Pakistan, the UAE and other target markets need any licence or approval locally?
3. Is the "Featured partner" label sufficient disclosure, or should it be "Sponsored"?
4. Is a consent banner required for the pop-up frequency cap (localStorage) in the markets served?
5. What must the Vida Markets review say about the FSMA and CNMV warnings, and may the site run paid placements for a firm under such warnings at all?
6. If a licensed partner is added later, who supplies and approves the risk warning wording and the loss percentage?

---

## 8. The native "Sponsored card"

### 8.1 What "native" means, and why it can beat a banner

A **native** ad takes the form and position of the content around it. On a comparison site that means a **broker card** — logo, name, the key numbers, a button — that is paid for, clearly labelled, and sits where broker cards already sit. A **banner** is a rectangle that looks like an advertisement and is treated as one.

Reasons it tends to work better (reasoning, not measured here):

1. **Banner blindness.** Visitors learn to skip rectangles of familiar ad sizes and positions. A card in the list is part of what they came to do.
2. **It answers the question the visitor is asking.** On `/brokers` people are comparing brokers; a card with deposit, spread and regulators is useful in itself.
3. **It works on phones**, where banners are tiny.
4. **Comparison sites treat it as a separate product.** FXEmpire's media kit lists "Native ads" and flat-fee recommended-broker tables as formats of their own, next to banners (section 3).

**How much better?** The popular claim that native beats banners "3–5×" **could not be supported**; published claims run from about +20% to 10×, almost all from vendors that sell native advertising. Plan for *some* uplift, put no multiplier in a business case, and let test 1 and test 2 (section 4.7) answer it.

### 8.2 Native done honestly (the rules this card follows)

- **Labelled in text, not just colour:** "Sponsored" tag, "Advertisement" caption, and a "Paid placement" line next to the button.
- **Same facts as an organic card:** minimum deposit, leverage, spread and regulators, taken from the same database fields, so it informs instead of persuading.
- **Never alters the ranking.** It sits in its own slot above the ranked list; organic order is untouched.
- **No invented endorsements:** no "Editor's choice", "Top pick" or "Best for beginners" on a paid slot.
- **No competitor on a broker's own review page.** The native card is **not** placed on review pages at all (the owner's rule: never show a competitor's ad on a broker's own review page).
- Shown only to audiences cleared in 7.1.

### 8.3 Design

Reuse what exists. The site already styles a partner card with a gold border (`border-gold/60`) and a gold "Featured partner" pill. The sponsored card is a **wide, horizontal variant** of `BrokerCard`:

```
┌─ gold border ─────────────────────────────────────────────────────────────────┐
│  [ SPONSORED ]  ADVERTISEMENT                                                   │
│                                                                                 │
│  [logo]  Broker name         ┌───────────┬───────────┬───────────┐   [OPEN ACCOUNT ↗]│
│          ★ 4.2 / 5           │Min deposit│Max lever. │EUR/USD    │   [Read review]   │
│                              │   $50     │  1:500    │ 0.8 pips  │                   │
│                              └───────────┴───────────┴───────────┘                   │
│  regulator pills                                                                │
│  Paid placement: we may earn a commission if you open an account. CFDs are …    │
└─────────────────────────────────────────────────────────────────────────────────┘
```

On phones the three blocks stack. Keep the card's height close to an organic card's so it does not dominate the page. *(Figures in the diagram are placeholders.)*

### 8.4 Extending `is_partner` (what exists, and the two options)

**What exists today.** `is_partner` is a database column on `brokers` (backend model, API schema, serializer), toggled in the admin form as **"Featured partner"**. It makes partner brokers sort first (`is_partner desc, sort_order, name`) and shows the gold border and "Featured partner" pill in `BrokerCard`. The About page and the "How we rank brokers" panel disclose that partners are listed first.

**Option A — no backend change (recommended for Phase 2).** The card's rotation pool is simply `brokers.filter(b => b.is_partner && b.apply_available)`, which the home and directory pages already receive. Turning the "Featured partner" switch on in the admin puts a broker into the rotation; turning it off removes it. No new banner images are required for the native card. The catch: the switch now means "partner **and** paid slot", so only switch it on for a broker with a signed deal.

**Option B — add fields (Phase 3).** When more control is needed, add two optional columns to `brokers`, with matching schema, serializer and admin-form fields:

| New field | Meaning |
|---|---|
| `sponsored_weight` (integer, default 0) | 0 = not in the sponsored rotation; 1, 2, 3 = relative share of the slot |
| `ad_blocked_countries` (list of country codes) | where this broker's sponsored placements must not show (feeds the geo-gate in 8.7) |

### 8.5 Where on the page

| Page | Position | Format | Notes |
|---|---|---|---|
| **`/brokers`** (directory) | Directly above the broker grid, under the filters | Full-width card, tag `native-brokers` | Hide it while filters are active unless the sponsored broker also matches them; otherwise a "Regulator: FCA" filter could show a card that does not match. |
| **Home page** | Inside the "Compare brokers side by side" section (the pale-sage band) | Full-width card, tag `native-home` | With the card live, consider switching `home-wide` off on this page so two ad units don't touch (a test, not a rule). |
| **`/bonuses`** | Later: a "Sponsored" bonus row in the list | Variant of the bonus row | Phase 3; bonus wording needs extra compliance care (7.3). |
| Review pages, lessons, legal, admin | **Never** | — | Competitor rule and focus rule. |

### 8.6 Code sketch

*These are sketches for a developer, written against the real files (`broker-card.tsx`, `apply-button.tsx`, `broker-directory.tsx`, `lib/site-config.ts`, `config/banners.ts`). On 3 Nov 2026 the two new files (and the `abBucket` helper in 4.6) were **type-checked and linted against the real codebase, and the card was rendered once on a throw-away test page with sample data** at desktop and 375 px phone width: the card, its `/go/<slug>?src=native-brokers` link and its `noopener sponsored nofollow` attribute came out as intended, with no hydration warnings. They have **not** been run against live broker data, wired into `/brokers` or the home page, or tested for rotation over time. They use classes that already exist in the codebase, so no Tailwind configuration is needed.*

**1. New file `frontend/src/config/sponsored.ts`** — switches and the rotation rule, in one place (like `config/banners.ts`):

```ts
import type { Broker } from "@/lib/api";

export const SPONSORED_CARD = {
  /** Master switch. Off = the card never renders. */
  on: true,
  /** Hours one partner keeps the slot before the next takes over. */
  rotateHours: 6,
  /** Where it may appear. Clicks arrive as src=native-brokers / native-home (variants add -a / -b). */
  placements: { brokers: true, home: true },
} as const;

export type SponsoredPlacement = keyof typeof SPONSORED_CARD.placements;

/** Partners that may be shown: marked as partners, with a working Apply link, in a stable order. Nothing is hard-coded. */
export function sponsoredPool(brokers: Broker[]): Broker[] {
  return brokers.filter((b) => b.is_partner && b.apply_available).sort((a, b) => a.slug.localeCompare(b.slug));
}

/** The current rotation slot: the same number for every visitor within the same few hours. */
export function currentSlot(now = Date.now()): number {
  return Math.floor(now / (SPONSORED_CARD.rotateHours * 3_600_000));
}
```

**2. New file `frontend/src/components/sponsored-broker-card.tsx`:**

```tsx
"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import type { Broker } from "@/lib/api";
import { SPONSORED_CARD, currentSlot, sponsoredPool, type SponsoredPlacement } from "@/config/sponsored";
import { formatPips, formatUsd, leverageHeadline } from "@/lib/broker-format";
import { RISK_WARNING } from "@/lib/site-config";
import { cn } from "@/lib/utils";
import { ApplyButton } from "./apply-button";
import { BrokerLogo } from "./broker-logo";
import { Stars } from "./broker-card";

const noSubscription = () => () => {};

export function SponsoredBrokerCard({ brokers, placement, className }: { brokers: Broker[]; placement: SponsoredPlacement; className?: string }) {
  const pool = sponsoredPool(brokers);
  // Pages are cached, so the server cannot know which time slot the visitor is in. The server draws an empty box of the
  // right height (slot -1); the browser then draws the real card. No layout jump and no server/browser mismatch.
  const slot = useSyncExternalStore(noSubscription, () => currentSlot(), () => -1);
  if (!SPONSORED_CARD.on || !SPONSORED_CARD.placements[placement] || pool.length === 0) return null;
  if (slot < 0) return <div aria-hidden="true" className={cn("min-h-[11rem]", className)} />;

  const b = pool[slot % pool.length];
  const facts = [
    ["Min. deposit", formatUsd(b.min_deposit_usd)],
    ["Max. leverage", leverageHeadline(b.max_leverage)],
    ["EUR/USD spread", formatPips(b.spread_eurusd_pips)],
  ];
  return (
    <article aria-label={`Sponsored: ${b.name}`} className={cn("rounded-2xl border border-gold/60 bg-white p-5 shadow-soft sm:p-6", className)}>
      <div className="flex flex-wrap items-center gap-2">
        <span className="rounded-full border border-gold/60 bg-gold/15 px-2.5 py-1 text-[0.65rem] font-bold uppercase tracking-wider text-[#8a6a14]">Sponsored</span>
        <span className="text-[0.65rem] font-bold uppercase tracking-widest text-muted">Advertisement</span>
      </div>

      <div className="mt-4 grid items-center gap-5 md:grid-cols-[auto_1fr_auto]">
        <div className="flex items-center gap-4">
          <BrokerLogo name={b.name} slug={b.slug} src={b.logo_path || undefined} />
          <div>
            <h3 className="font-display text-xl font-bold leading-tight">
              <Link href={`/brokers/${b.slug}`} className="hover:text-emerald-dark">{b.name}</Link>
            </h3>
            {b.rating !== null && <Stars rating={b.rating} className="mt-1" />}
          </div>
        </div>

        <dl className="grid grid-cols-3 gap-3 rounded-xl bg-sage p-4 text-center">
          {facts.map(([label, value]) => (
            <div key={label}>
              <dt className="text-[0.65rem] font-bold uppercase tracking-wider text-muted">{label}</dt>
              <dd className="mt-1 text-sm font-bold text-ink">{value}</dd>
            </div>
          ))}
        </dl>

        <div className="flex flex-wrap gap-3 md:flex-col">
          {/* ApplyButton builds /go/<slug>?src=native-<placement> with getRegisterUrl() and sets rel via BROKER_LINK_REL. */}
          <ApplyButton slug={b.slug} name={b.name} source={`native-${placement}`} />
          <Link href={`/brokers/${b.slug}`} className="rounded-full border border-line px-5 py-3 text-center text-[0.8rem] font-bold uppercase tracking-wide text-ink transition-colors hover:border-emerald hover:text-emerald-dark">
            Read review
          </Link>
        </div>
      </div>

      {b.regulators.length > 0 && (
        <ul className="mt-4 flex flex-wrap gap-2" aria-label="Regulators">
          {b.regulators.slice(0, 4).map((r) => (
            <li key={r} className="rounded-full border border-line px-3 py-1 text-xs text-muted">{r}</li>
          ))}
        </ul>
      )}
      <p className="mt-4 text-[0.7rem] leading-snug text-muted">Paid placement: we may earn a commission if you open an account. {RISK_WARNING}</p>
    </article>
  );
}
```

**3. Insert it in `broker-directory.tsx`**, where the grid is drawn (this component already receives `brokers` and knows `filtersActive`):

```tsx
) : (
  <>
    {!filtersActive && <SponsoredBrokerCard brokers={brokers} placement="brokers" className="mt-8" />}
    <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      {shown.map((b, i) => (
        <BrokerCard key={b.slug} broker={b} rank={sort === "recommended" && !filtersActive ? i + 1 : undefined} />
      ))}
    </div>
  </>
)}
```

**4. Insert it on the home page** (`app/page.tsx`, server component) inside the "Compare brokers side by side" section, using the `brokers` array the page already loads:

```tsx
<SponsoredBrokerCard brokers={brokers} placement="home" className="mt-10" />
```

**5. Tests worth writing:** the pool excludes brokers without `apply_available`; rotation visits every pool member over a full cycle; no output when the pool is empty or the switch is off; the rendered link equals `getRegisterUrl(slug, "native-brokers")` and carries `sponsored`.

### 8.7 Rotating Vida Markets, PrimeXBT and Xellion without hard-coding

- **The pool comes from the database** through the API the pages already call. A new partner appears when the admin sets "Featured partner" and the broker has a saved referral link (`apply_available`); no code change, no slug in the card.
- **Rotation is by time slot** (`rotateHours`), not by random draw per page view, because (a) pages are cached for up to an hour, so a server-side random pick would be frozen for everyone, and (b) a client-side random pick would differ from the server HTML. A time slot gives every visitor in the same window the same partner and shares impressions evenly over a day.
- **Fair shares and weights.** With three partners and `rotateHours: 6`, each partner holds the slot for one 6-hour slot in every three, so each gets an equal third of the time over a few days. To weight them later (Option B), repeat each broker in the pool `sponsored_weight` times before indexing.
- **Geo-gate (7.1).** Filter the pool by the visitor's country before picking. Countries need a trusted source: the hosting layer usually adds a country header (for example Cloudflare's `CF-IPCountry` or Vercel's `x-vercel-ip-country`) — which one depends on where the site is hosted, **and that is not yet decided**. `src/proxy.ts` is where a header could be read and a cookie set. When the country is unknown the safe default is to show no sponsored card; the owner and lawyer should confirm that default because it costs revenue.
- **Verify rotation** by setting `rotateHours` to a very small value in development and watching the featured broker change; click tags should read `native-brokers` / `native-home`.

### 8.8 How to compare it fairly with image banners (test 2)

Same page, same position, same weeks, 50 / 50 by visitor (`abBucket("native-vs-banner")`): group A sees the native card and no strip in that spot, group B sees the strip for the same rotation of partners and no card. Tags: `native-brokers-a` and `brokers-<offer>-b` (clicks on the strip arrive as `brokers-<offer>`; add `-b` to its variant if the strip is also split). Judge on **funded accounts per 1,000 page views** after 30 days; use CTR only as an early signal. Also compare the guardrail (bounce / pages per session).

### 8.9 Accessibility and performance

The card is an `<article>` with `aria-label="Sponsored: …"`; the "Sponsored" tag is real text (not an image or colour alone); the button is the existing `ApplyButton` (visible focus ring, descriptive `aria-label`); the placeholder keeps the page from jumping; it loads no extra image beyond the broker logo the directory already shows. Contrast of the muted caption on white is 6.5 : 1.

---

## 9. Phased implementation roadmap

Four phases. Each has a **goal**, **steps**, and a **how to verify** line, so a different person (or AI agent) can pick up any phase. Effort figures are rough.

### 9.1 Phase 0 — Foundations (do before anything new goes live; about a week of developer time)

**Goal:** be able to measure, and close the compliance gaps that already exist.

| Step | What | Where | Verify |
|---|---|---|---|
| 0.1 | **Impression counter.** Record, without personal data, how many times each placement was shown. Strips and native card: when at least half the ad is visible for one second. Pop-ups: when they open. Count by day and placement tag, ignore bots. Use `navigator.sendBeacon` to a small backend route. | `ad-carousel.tsx` (or a small wrapper), `popup-ads.tsx`, a new backend route and table | After a few visits, the table has one row per placement per day and the counts are plausible. |
| 0.2 | **"Clicks by placement" report in the admin.** Group `broker_clicks` by `source` (and broker) for 7 and 30 days, and show impressions and CTR beside it. The SQL in 4.4 is the core. | `backend/app/api/routes/admin_brokers.py` (it already groups clicks by broker) and `frontend/src/app/admin/page.tsx` | The totals equal the existing per-broker totals; tags like `home-start-30` appear. |
| 0.3 | **Privacy page.** Replace the "only for the academy progress" sentence (7.8). | `frontend/src/app/privacy/page.tsx` | The page matches what the site stores. |
| 0.4 | **Geo decision and gate.** The owner and a lawyer confirm the countries (7.1); a developer reads the visitor's country and hides sponsored placements for the excluded ones. Needs the hosting decision (which country header exists). | `frontend/src/proxy.ts`, `config/banners.ts` (`adContext`), `config/sponsored.ts` | From a test location in an excluded country, no banner, pop-up or sponsored card appears. |
| 0.5 | **Written creative approvals and deal terms** from each partner: approved creatives, payout, cookie window, who reports funded accounts and how often. | Email / agreement | A saved confirmation per broker. |
| 0.6 | Correct the comment at the top of `banners.ts` ("/admin/brokers shows which placement works") until 0.2 is done. | `config/banners.ts` | Comment matches reality. |

### 9.2 Phase 1 — Quick wins (images and config only; about two weeks, including the 14-day baseline)

**Goal:** better creatives and a clean baseline, with no new ad components. (The small `abBucket` helper in 4.6 is the only code, needed for fair tests.)

1. **Collect the baseline.** With Phase 0 in place and nothing changed, let the system run 14 days (test 0, 4.7). Record CTR and clicks per 1,000 page views for each tag.
2. **Make headline-B versions of the three main offers** (section 5.4):

   | Broker | Main offer key | Files to make (2× pixel sizes in 5.1) |
   |---|---|---|
   | Vida Markets | `start-30` | `vida-markets-start-30-b-600x90.webp`, `…-320x100.webp`, `…-300x250.webp`, `…-120x600.webp` |
   | PrimeXBT | `no-minimum` | `primexbt-no-minimum-b-…` (same four sizes) |
   | Xellion | `start-50` | `xellion-start-50-b-…` (same four sizes) |

   Then add one offer line per broker in `PARTNER_BANNERS` (`{ key: "start-30-b", alt: "…", tall: true }`). That is 12 images and 3 config lines. Because strips show only the first banner for most visitors (4.4), run these as a split by visitor with the `abBucket` helper (4.6) rather than as extra carousel slides.
3. **Fill the skyscraper gaps.** Only the three `tall: true` offers have a 120×600 today. Make a 120×600 for the second offer of each broker (the `free-demo` offers, and Xellion's `platforms`) and set `tall: true`, so the side ads have six to eight faces instead of three.
4. **Config tuning**, one change at a time and only after the baseline: `afterSeconds` and `scrollPercent` for the card and bar, `startAt` on strips so the first slide changes weekly, `intervalMs`, and switching off any strip that stays "Red" (for example `news-wide`).
5. **Verify each change (checklist below).**

**How to verify Phase 1 work**

- Widths to test: 375, 768, 1280 and 1600 px (the side ads appear only from 1480 px wide and 760 px tall, and only on `/`, `/brokers`, `/bonuses` and `/news`; check that at 1600 px they start below the dark banner or logo ribbon and stop above each dark section).
- Every ad image loads (no broken-image icon; in the browser's Network tab the `images/banners/…` files return 200).
- Hover a banner: the link shown by the browser is `/go/<broker>?src=<tag>-<offer>` and never a raw broker address. **Do not paste or share any redirect target.**
- Text on 320×100 and 300×250 is readable at actual size; the disclaimer line is readable.
- The page does not jump when the ad loads.
- Pop-ups: to see them again, clear the `popup-ads-v1` entry in the browser's Application → Local Storage, then wait 8 s (card), 6 s (phone bar) or move the pointer out of the top of the window after 15 s (exit window).
- Clicks: one real click increments that broker's "Today" count on `/admin`. A test click is a real click on the broker's affiliate link; keep test clicks to a minimum and note them so they can be subtracted.

### 9.3 Phase 2 — Native Sponsored card (about two to three weeks)

**Goal:** add the format most likely to outperform banners, and prove it against them.

| Step | What | File(s) |
|---|---|---|
| 2.1 | Create the config and the component from the sketch in 8.6 | new: `config/sponsored.ts`, `components/sponsored-broker-card.tsx` |
| 2.2 | Insert on `/brokers`, above the grid | modify `components/broker-directory.tsx` |
| 2.3 | Insert on the home page, inside "Compare brokers side by side" | modify `app/page.tsx` |
| 2.4 | Respect the geo-gate (0.4) and the pool rules (8.7) | `config/sponsored.ts`, `proxy.ts` |
| 2.5 | Write the tests in 8.6 point 5 | test folder |
| 2.6 | Update the guide `WEBSITE_GUIDE.md` section 13 and Appendix A here | docs |
| 2.7 | Run tests 1 and 2 (4.7): 50 / 50 split, at least 21 days | `lib/ab.ts` |

**Success criteria (decide before looking):** the native arm earns more funded accounts per 1,000 page views than the control, with at least 30 clicks per arm; bounce rate does not rise by more than a few percentage points. If the native card does not beat the strip, keep the cheaper one.

### 9.4 Phase 3 — Optimise (monthly, ongoing)

**Goal:** turn the data into decisions.

1. **Read the numbers monthly** from the 0.2 report: per tag, 30-day clicks, impressions, CTR and Red / Amber / Green (4.3). For money, ask each broker for funded accounts by tag if their dashboard supports sub-IDs — if not, use the monthly totals per broker and the click mix as a proxy.
2. **Decision rules**

| Situation | Action |
|---|---|
| A placement is **Green** for two months running | Expand it: more pages, more offers, a second headline test |
| **Amber** | Improve the creative first (headline, then colourway), then re-test |
| **Red** after a creative change | Move it (different page or position), then switch it off. A weak placement costs trust. |
| A pop-up raises clicks **and** bounce rate | Lengthen the delay, narrow the pages it shows on, or switch it off |
| A partner's clicks are high but funded accounts are low | Ask the broker why; compare against the other partners; consider reducing its share |
| A partner's terms change (minimum deposit, offers) | Update or remove the creative the same day (7.3: numbers must match the site) |

3. **Quarterly:** re-read the compliance checklist (7.9) and the regulators' pages; re-confirm the geo-gate and partner creatives; check the Vida warnings are still shown on its review page.

### 9.5 When to add another partner (GTC FX, BisMarkets)

Add a partner only when **all** of these are true:

- A written affiliate agreement exists: payout, cookie window, reporting access, payment terms
- The broker's compliance team has approved the creatives and agreed the countries allowed
- The licence check is honest: which entity contracts with the client, what regulates it, and does the site's wording match? (From `broker-info.md`: GTC FX operates through several regulated and offshore entities and excludes Australia for offshore accounts; BisMarkets is recorded as **unregulated**, with a WikiFX score of about 2 / 10 — the weakest case for a paid placement.)
- Independent reputation was checked, including regulator warnings
- The review page is complete and shows the red flags
- The broker has `apply_available` (a referral link saved in the database)

Then, in order: (1) set up the broker entry and its referral link in the database using the existing batch tools (`import-brokers.bat`, `set-referral-links.bat`) — never print the link; (2) put the images in `public/images/banners/<slug>/`; (3) add the broker to `PARTNER_BANNERS`; (4) switch on "Featured partner" in the admin; (5) verify as in 9.2; (6) update the disclosure and partner list.

---

## Appendix A: How the ad system is wired today (developer reference)

All switches are in `frontend/src/config/banners.ts` (strips, side ads, pop-ups). The site works without ads.

| Switch | Effect |
|---|---|
| `PARTNER_BANNERS_ON` | All partner ads at once |
| `PARTNER_BANNERS[slug].on` | One broker |
| `SIDE_ADS_ON` | The two skyscrapers (they exist only inside `SideAdZone`) |
| `POPUP_ADS.on` and `.card/.bar/.exit.on` | All pop-ups, or one kind |
| `BANNER_SLOTS[name].enabled` | One strip or the review rectangle |
| `EXCLUSIVE_PAGES` | Make a broker's review page exclusive to its own ads |

**Slots**

| Slot | Page | Tag in clicks |
|---|---|---|
| `home-wide` (below the logo ribbon), `home-mid` (below "Compare brokers") | `/` | `home`, `home2` |
| `brokers-wide` | `/brokers` | `brokers` |
| `bonuses-wide` | `/bonuses` | `bonus` |
| `news-wide` | `/news` | `news` |
| `academy-wide` | `/academy` (the index, not lessons) | `academy` |
| `compare-wide` | `/brokers/compare` | `compare` |
| `markets-wide` | `/stocks`, `/etfs`, `/futures`, `/currencies`, `/crypto` | `markets` |
| `review-rectangle` (scoped to the page's own broker) | `/brokers/<partner>` | `review` |
| `news-rectangle` | not placed; off | — |
| Side ads | wide screens only, inside `SideAdZone`: four light stretches of `/` and the list sections of `/brokers`, `/bonuses`, `/news`; none elsewhere, none beside dark bands | `side` |
| Pop-up card / bar / exit | allowed pages | `pop` / `bar` / `exit` |

**Pop-up settings now:** card after 8 s or 40% scroll, hidden for 6 h after showing; bar after 6 s or 30% scroll, 6 h; exit after 15 s on the page, 24 h.

**Where ads never appear** (`adContext` in `banners.ts`): `/admin`, `/login`, `/signup`, `/privacy`, `/terms`, `/disclosure`, `/contact`, `/agent`, `/about`, `/go`, lesson pages (`/academy/<lesson>`, `/learn/<lesson>`), and the review page of any broker that is not a partner. A partner's review page shows only that partner's ads. Side ads are narrower still: they show only inside a `SideAdZone` (today four light stretches of the home page and the list sections of `/brokers`, `/bonuses` and `/news`) and never beside the home page's dark sections, nor on the dark market pages, compare, the academy or review pages. To add one to another page, wrap a single light section in `<SideAdZone>` (import from `@/components/side-ads`); never wrap a dark or full-bleed section, and do not put `overflow: hidden` on a parent, because that stops the sticky behaviour.

**Click path:** banner or button → `/go/<slug>?src=<tag>` → backend `go.py` checks the broker is active, ignores bots, writes one `broker_clicks` row (`broker_id`, `source`, `clicked_at`), then redirects (302, `no-store`, `noindex, nofollow`) to the saved referral link, or to the broker's own site if none is saved.

**Image paths:** `public/images/banners/<broker-slug>/<broker-slug>-<offer>-<size>.webp` (sizes `600x90`, `320x100`, `300x250`, `120x600`).

**Banner image checklist per broker (as built):**

| Broker | Offers (key) | Sizes present |
|---|---|---|
| Vida Markets | `start-30` (tall), `platforms`, `free-demo` | 600×90, 320×100, 300×250 for each; 120×600 for `start-30` |
| PrimeXBT | `no-minimum` (tall), `free-demo` | 600×90, 320×100, 300×250 for each; 120×600 for `no-minimum` |
| Xellion | `start-50` (tall), `platforms`, `free-demo` | 600×90, 320×100, 300×250 for each; 120×600 for `start-50` |

**Left out on purpose** (do not add without checking): Vida's "20% credit bonus" banners (their "minimum deposit $50" conflicts with the $2,000–$3,000 needed through our link), PrimeXBT's "welcome bonus up to $500" banners (the site lists PrimeXBT's Rewards Center instead), and PU Prime (not a broker on this site).

**To turn things on and off** — examples:

```ts
export const PARTNER_BANNERS_ON = false;        // every partner ad
"vida-markets": { name: "Vida Markets", on: false, offers: [ /* … */ ] },   // one broker: inside PARTNER_BANNERS
export const SIDE_ADS_ON = false;                // side ads only
export const POPUP_ADS = { on: false, /* … */ }; // all pop-ups
```

---

## Appendix B: What looks wrong, and how to fix it

| Symptom | Likely cause | Fix |
|---|---|---|
| Banner floats on a page with no background behind it | Strip rendered without a band | Pass `band="bg-sage"` (or `bg-white`) to `<BannerSlot>` |
| "Advertisement" label hard to read on a dark page | Light-tone label on dark | Pass `tone="dark"` |
| Text on the phone banner is tiny | The 320×100 file is missing, so the 600×90 is scaled down | Provide the 320×100 (and check the file name) |
| Broken-image icon | File missing, wrong name or wrong folder | Name must be `<slug>-<offer>-<size>.webp` in `public/images/banners/<slug>/`; offer key must match the config |
| The banner looks soft on a phone | File saved at 1× | Re-export at 2× (5.1) |
| Rounded corners look doubled or clipped | Corners baked into the image | Re-export with full-bleed square corners; the page rounds them |
| Pop-up never shows in testing | The "shown" time is still stored | Delete the `popup-ads-v1` entry from Local Storage |
| Side ads not visible | Screen too small, or the page has no `SideAdZone` | They need at least 1480 px wide and 760 px tall, and only the home page, `/brokers`, `/bonuses` and `/news` have a zone; a zone under 720 px tall shows none |
| A competitor's ad appears on a broker's own review page | Scope or exclusive-page setting | The `review-rectangle` slot is scoped; check `EXCLUSIVE_PAGES` and `adContext` |
| Banner feels "loud" or out of place | Off-palette colours, shouting copy | Section 5; test the site-native colourway (test 3) |
| A banner says one thing and the broker table another | Numbers drifted | Update or remove the banner the same day (7.3) |

---

## Appendix C: What could not be found (for the next person or AI agent)

**Verification gaps**

1. **Investopedia** — blocked by a bot check; nothing is claimed about its placements or disclosures.
2. **How placements look on the five competitor sites.** Only page text was available. Pixel positions, real banner sizes in use, pop-up behaviour and screenshots were not verified. A person with a browser could capture the home, a broker list and a review page of each site and fill in a "where is the ad, what is it called, what label does it carry" table.
3. **BrokerChooser and ForexBrokers.com ad labels** — both say they label advertising, but the label text and positions were not stated on the pages read.
4. **Official regulator text.** The FCA Handbook PDF returned no text. The FCA, ESMA and ASIC wording in 7.2 is the widely published form, **not** checked against the rule texts, and ASIC's exact prescribed warning was not retrieved. The status of ASIC's order (made permanent or still time-limited) needs confirming.
5. **Google's penalty for unqualified paid links** — Google's page on qualifying links was read and states the rule, but not the consequence; the consequence in 7.5 is background knowledge. The July 2021 Google blog post on link tagging could not be read.
6. **Coalition for Better Ads criteria** (7.6) — background knowledge, not re-checked this session.

**Missing numbers**

7. **Real Investing Do traffic**: page views by page type, device split, country split, share on screens ≥1480 px. Nothing in the code records them.
8. **Each partner's payout terms and click-to-funded-account rates.** The $300–$800 range is one affiliate-network article's mid-market range.
9. **Any published finance-specific CTR for comparison-site banners, pop-ups or native cards.** The general figures in 3.6 are old and vendor-sourced and were not re-checked after the earlier session was condensed. The "3–5× native" claim could not be supported.
10. **Impression data** — the site records none yet.

**Decisions needed from the owner**

11. Which countries may see sponsored placements (7.1) and what to show when the country is unknown.
12. Where the site is hosted (decides how the country is read).
13. Whether to rename "Featured partner" to "Sponsored partner".
14. Open items from earlier work: add PU Prime as a broker? redo the Vida and PrimeXBT bonus banners using partner terms? (Both still unanswered.)

---

## Appendix D: Sources

**Read on 3 Nov 2026** (page text, via a summarising fetch tool):

- BrokerChooser: [advertiser disclosure](https://www.brokerchooser.com/advertiser-disclosure)
- DailyForex: [how we make money](https://www.dailyforex.com/how-we-make-money) and a [review page](https://se.dailyforex.com/forex-brokers/true-forex-funds-review)
- FXEmpire: [media kit](https://www.fxempire.com/mediakit) and [broker hub](https://www.fxempire.com/brokers/cfd)
- ForexBrokers.com: [how we make money](https://www.forexbrokers.com/how-we-make-money-advertiser-disclosure) and [partners](https://www.forexbrokers.com/partners)
- FXStreet: [advertising and sponsorship](https://about.fxstreet.com/advertising-and-sponsorship)
- Google Search Central: [Qualify your outbound links](https://developers.google.cn/search/docs/crawling-indexing/qualify-outbound-links?authuser=2) and [Helping users easily access content on mobile](https://developers.google.cn/search/blog/2016/08/helping-users-easily-access-content-on?authuser=1) (read via Google's China-region mirror, as returned by search)
- This project's own files: `frontend/src/config/banners.ts`, `components/ad-carousel.tsx`, `banner-slot.tsx`, `popup-ads.tsx`, `side-ads.tsx`, `broker-card.tsx`, `apply-button.tsx`, `broker-directory.tsx`, `lib/broker-links.ts`, `lib/site-config.ts`, `app/privacy/page.tsx`, `app/robots.ts`, `backend/app/api/routes/go.py`, `backend/app/services/broker_links.py`, `backend/app/models/broker.py`, and `broker-info.md`

**Earlier in the project** (summarised from the earlier session, not re-read today): general CTR figures (WordStream, Bannerflow, StackAdapt) and the forex CPA article (track360); the Pakistan SECP warning of 9 April 2025.

**Background knowledge, flagged where used:** FCA / ESMA / ASIC rule names and warning wording; Coalition for Better Ads standards; UK advertising-code and US FTC disclosure principles; Google's treatment of unqualified paid links.

---

*Guide v2.0 — 3 November 2026. Matches `config/banners.ts` and the ad components as of the 3 Nov 2026 build. When the ad system changes, update Appendix A first.*
