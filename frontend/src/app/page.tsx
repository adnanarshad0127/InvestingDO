import { Activity, CalendarClock, Clock3, DollarSign, Infinity as InfinityIcon, LayoutGrid, Palette, Ruler, Scale } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { JsonLd } from "@/components/json-ld";
import { NewsList } from "@/components/news-list";
import { ButtonLink } from "@/components/button-link";
import { BrokerRibbon } from "@/components/broker-ribbon";
import { HubImage } from "@/components/hub-image";
import { MarketTickerBar } from "@/components/market/market-ticker";
import { MarketPanel } from "@/components/market/market-ui";
import { TvStockHeatmap } from "@/components/market/tv-panels";
import { activeChannels } from "@/config/channels";
import { HOME_IMAGES, type HomeImage } from "@/config/home-images";
import { getBrokersSafe, getNewsSafe } from "@/lib/api";
import { pageMetadata, siteGraph } from "@/lib/seo";
import { RISK_WARNING, SITE_DESCRIPTION, SITE_NAME, SITE_TAGLINE } from "@/lib/site-config";
import { HeroSlider } from "@/components/hero-slider";
import { ServiceCards } from "@/components/service-cards";
import { StatsBento } from "@/components/stats-bento";
import { AboutSplit } from "@/components/about-split";
import { ProcessFlow } from "@/components/process-flow";
import { ComparePanel } from "@/components/compare-panel";
import { Accent } from "@/components/fx-text";
import { SectionHeading } from "@/components/section-heading";
import { Reveal } from "@/components/reveal";
import { MarketSection } from "@/components/market-section";
import { AssetAccordion } from "@/components/asset-accordion";
import { ReasonsCarousel } from "@/components/reasons-carousel";
import { ArticleCards } from "@/components/article-cards";
import { BannerSlot } from "@/components/banner-slot";
import { SideAdZone } from "@/components/side-ads";

export const dynamic = "force-dynamic";

export const metadata = pageMetadata({ title: `${SITE_NAME}: ${SITE_TAGLINE}`, description: SITE_DESCRIPTION, path: "/" });

/*
  The homepage, top to bottom. Every original section is here; the broker ribbon and the three market hubs were added.

    header (from the layout)
    1. HeroSlider                  the premium slider, which carries the page's one <h1>
    2. BrokerRibbon                "The brokers we review and compare": a moving row of broker logos      (new)
    3. ServiceCards, StatsBento, AboutSplit, ProcessFlow, then "Compare brokers side by side"
    4. A. Currencies hub           copy -> picture -> strip of the major pairs             (new)
       B. Stocks & sectors hub     copy -> picture -> S&P 500 sector heat map (last month) -> strip of indices and blue chips   (new)
       C. Crypto hub               copy -> picture -> strip of the biggest coins     (new)
    5. MarketSection ("Live markets"), AssetAccordion, ReasonsCarousel, ArticleCards, then "Latest headlines"
    footer (from the layout)

  Each strip sits directly under the picture or chart above it. The prices come from TradingView's free ticker tape;
  the pictures come from src/config/home-images.ts. To move the three hubs, cut everything from the "A." comment to the end
  of the "C." section and paste it between any two of the original sections.
*/

type Point = { icon: LucideIcon; title: string; text: string };

/** Three short "how to read it" cards under a section's introduction. */
function PointList({ points }: { points: Point[] }) {
  return (
    <ul className="mt-8 grid gap-3" data-fx="stagger">
      {points.map(({ icon: Icon, title, text }) => (
        <li key={title} className="flex gap-4 rounded-2xl border border-white/10 bg-white/[0.04] p-4">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-emerald/15 text-emerald">
            <Icon className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h3 className="font-display text-base font-bold text-white">{title}</h3>
            <p className="mt-1 text-sm leading-relaxed text-white/70">{text}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}

/**
 * A tall picture frame. The frame sets the size (a 4:5 portrait on phones, as tall as the text beside it on wide screens)
 * and the picture is cropped to fill it, so every picture lines up whatever its own shape.
 */
function PictureFrame({ image, caption, detail, sizes, priority }: { image: HomeImage; caption: string; detail: string; sizes: string; priority?: boolean }) {
  return (
    <div className="relative isolate aspect-[4/5] w-full overflow-hidden rounded-3xl border border-white/10 bg-mkt-panel shadow-[0_30px_70px_-30px_rgb(0_0_0/0.75)] lg:aspect-auto lg:h-full lg:min-h-[520px]">
      <HubImage image={image} sizes={sizes} priority={priority} />
      <div className="absolute inset-0 bg-gradient-to-t from-forest/95 via-forest/10 to-transparent" aria-hidden="true" />
      <div className="glass absolute inset-x-4 bottom-4 rounded-2xl px-4 py-3 sm:inset-x-5 sm:bottom-5">
        <p className="font-display text-sm font-bold text-white">{caption}</p>
        <p className="text-xs text-white/70">{detail}</p>
      </div>
    </div>
  );
}

function Actions({ children }: { children: ReactNode }) {
  return <div className="mt-8 flex flex-wrap gap-3">{children}</div>;
}

const PICTURE_SIZES = "(min-width: 1024px) 560px, (min-width: 640px) 90vw, 100vw";

export default async function HomePage() {
  const [{ brokers }, news] = await Promise.all([getBrokersSafe(), getNewsSafe("all", 3)]);
  const sameAs = activeChannels()
    .filter((c) => c.key !== "whatsapp")
    .map((c) => c.href);

  return (
    <>
      <JsonLd data={siteGraph(sameAs)} />

      {/* Original sections, unchanged. */}
      <HeroSlider />
      {/* New: the broker logo strip, directly under the hero (it used to sit above it). */}
      <BrokerRibbon brokers={brokers.map(({ slug, name, logo_path, rating, is_sample }) => ({ slug, name, logo_path, rating, is_sample }))} />
      {/* Advertising. Side ads sit only beside light stretches (SideAdZone), never beside the dark hero, logo strip or market hubs. */}
      {/* Zone 1 (light): the strip under the broker logos (slot "home-wide"), services, stats, about. */}
      <SideAdZone startAt={0}>
        <BannerSlot name="home-wide" band="bg-sage" />
        <ServiceCards />
        <StatsBento />
        <AboutSplit />
      </SideAdZone>
      <ProcessFlow />
      {/* Zone 2 (light): the broker comparison and the second strip. */}
      <SideAdZone startAt={1}>
      <section className="bg-sage py-24" aria-labelledby="compare-heading">
        <div className="mx-auto max-w-[1170px] px-5">
          <Reveal>
            <SectionHeading align="left" eyebrow="Compare brokers" title={<span id="compare-heading">Compare brokers <Accent>side by side</Accent></span>} className="mb-12" />
          </Reveal>
          <Reveal delay={0.1}>
            <ComparePanel brokers={brokers} />
          </Reveal>
        </div>
      </section>

      {/* Advertising: a second strip, between the broker comparison and the market hubs (slot "home-mid"). */}
      <BannerSlot name="home-mid" band="bg-white" />
      </SideAdZone>

      {/* New. A. Currencies hub: introduction, picture, then the four major pairs directly beneath the picture. */}
      <section id="currencies" aria-labelledby="currencies-heading" className="forest-gradient dot-grid relative scroll-mt-4 overflow-hidden py-20 sm:py-24">
        <div className="pointer-events-none absolute -left-32 top-10 h-96 w-96 rounded-full bg-emerald/10 blur-3xl" aria-hidden="true" />
        <div className="relative mx-auto max-w-[1170px] px-5">
          <div className="grid items-stretch gap-10 lg:grid-cols-12 lg:gap-14">
            <Reveal className="flex flex-col justify-center lg:col-span-6">
              <SectionHeading
                align="left"
                tone="dark"
                eyebrow="Currencies hub"
                title={<span id="currencies-heading">Forex never sleeps. <Accent>Start with the dollar.</Accent></span>}
                lede="Currencies trade around the clock from Monday to Friday, handed from Sydney to Tokyo, London and New York. Most of the volume sits in a handful of major pairs, and the US dollar is on one side of all four below."
              />
              <PointList
                points={[
                  { icon: DollarSign, title: "Read the dollar first", text: "When the dollar firms, EUR/USD, GBP/USD and AUD/USD usually slip and USD/JPY usually rises. One move, four pairs." },
                  { icon: CalendarClock, title: "Know what moves prices", text: "Interest-rate decisions, inflation reports and jobs numbers are when pairs jump. Check the calendar before you trade." },
                  { icon: Clock3, title: "Trade when it is busy", text: "The London and New York overlap is typically the most active part of the day, when spreads are usually tightest." },
                ]}
              />
              <Actions>
                <ButtonLink href="/currencies">Live currency rates</ButtonLink>
                <ButtonLink href="/brokers" variant="ghost-dark">
                  Compare forex brokers
                </ButtonLink>
              </Actions>
            </Reveal>
            <Reveal delay={0.1} className="h-full lg:col-span-6">
              <PictureFrame image={HOME_IMAGES.currencies} caption="Forex Markets" detail="Open 24 hours, Monday to Friday" sizes={PICTURE_SIZES} priority />
            </Reveal>
          </div>
          <div className="mt-5">
            <MarketTickerBar kind="homeCurrencies" label="Major pairs" />
          </div>
        </div>
      </section>

      {/* New. B. Stocks & sector hub: introduction, picture, the sector heat map, then the indices and blue chips beneath it. */}
      <section id="stocks" aria-labelledby="stocks-heading" className="relative scroll-mt-4 overflow-hidden bg-mkt py-20 sm:py-24">
        <div className="pointer-events-none absolute -right-32 top-40 h-96 w-96 rounded-full bg-deep/30 blur-3xl" aria-hidden="true" />
        <div className="relative mx-auto max-w-[1170px] px-5">
          <div className="grid items-stretch gap-10 lg:grid-cols-12 lg:gap-14">
            <Reveal className="flex flex-col justify-center lg:col-span-7">
              <SectionHeading
                align="left"
                tone="dark"
                eyebrow="Stocks & sectors hub"
                title={<span id="stocks-heading">See which sectors are <Accent>carrying the market</Accent></span>}
                lede="Instead of a long table, one map: every company in the S&P 500, grouped by sector and sized by market value. The colour shows the last month's move, so leaders and laggards stand out at a glance."
              />
              <PointList
                points={[
                  { icon: Ruler, title: "Size is market value", text: "Bigger tiles are bigger companies, so how much weight a sector carries is easy to see." },
                  { icon: Palette, title: "Colour is the one-month move", text: "Green is up and red is down over the past month. The deeper the colour, the bigger the move." },
                  { icon: LayoutGrid, title: "Zoom in", text: "Click a sector to zoom in on it, and hover over a tile for that company's price and change." },
                ]}
              />
              <Actions>
                <ButtonLink href="/stocks">Open the stocks page</ButtonLink>
                <ButtonLink href="/academy" variant="ghost-dark">
                  Learn to read the market
                </ButtonLink>
              </Actions>
            </Reveal>
            <Reveal delay={0.1} className="h-full lg:order-first lg:col-span-5">
              <PictureFrame image={HOME_IMAGES.stocks} caption="Stocks & sectors" detail="The S&P 500, sector by sector" sizes={PICTURE_SIZES} />
            </Reveal>
          </div>

          <div className="mt-10">
            <MarketPanel
              title="S&P 500 sector heat map: the last month"
              note="Each tile is a company, grouped by sector: bigger tiles are bigger companies, and the colour is the % change over the past month (green up, red down). Provided by TradingView."
            >
              <TvStockHeatmap />
            </MarketPanel>
          </div>
          <div className="mt-5">
            <MarketTickerBar kind="homeStocks" label="Indices & blue chips" />
          </div>
        </div>
      </section>

      {/* New. C. Crypto hub: introduction, picture, then Bitcoin, Ethereum and Solana directly beneath the picture. */}
      <section id="crypto" aria-labelledby="crypto-heading" className="forest-gradient dot-grid relative scroll-mt-4 overflow-hidden py-20 sm:py-24">
        <div className="pointer-events-none absolute -right-32 top-10 h-96 w-96 rounded-full bg-emerald/10 blur-3xl" aria-hidden="true" />
        <div className="relative mx-auto max-w-[1170px] px-5">
          <div className="grid items-stretch gap-10 lg:grid-cols-12 lg:gap-14">
            <Reveal className="flex flex-col justify-center lg:col-span-6">
              <SectionHeading
                align="left"
                tone="dark"
                eyebrow="Crypto hub"
                title={<span id="crypto-heading">Crypto <Accent>never closes</Accent></span>}
                lede="Digital assets trade 24 hours a day, seven days a week, on exchanges around the world, so prices can move while stock markets are shut. Bitcoin and Ethereum are the market's reference points, and most other coins tend to follow their lead, often with bigger swings."
              />
              <PointList
                points={[
                  { icon: InfinityIcon, title: "Always open", text: "There is no closing bell and no weekend break, so set your alerts and stops before you step away." },
                  { icon: Activity, title: "Bigger swings", text: "Prices usually move much more than the major currencies do, so smaller positions are the safer way to start." },
                  { icon: Scale, title: "Rules differ", text: "How crypto is regulated and taxed depends on the country, so check yours before you trade." },
                ]}
              />
              <Actions>
                <ButtonLink href="/crypto">Heat map and top coins</ButtonLink>
                <ButtonLink href="/bonuses" variant="ghost-dark">
                  See broker bonuses
                </ButtonLink>
              </Actions>
            </Reveal>
            <Reveal delay={0.1} className="h-full lg:col-span-6">
              <PictureFrame image={HOME_IMAGES.crypto} caption="Crypto Assets" detail="Trades 24 hours a day, 7 days a week" sizes={PICTURE_SIZES} />
            </Reveal>
          </div>
          <div className="mt-5">
            <MarketTickerBar kind="homeCrypto" label="Top coins" />
          </div>

          <p className="mt-10 max-w-3xl text-xs leading-relaxed text-white/60">
            Live prices and charts are provided by TradingView and some may be delayed. Everything on this page is for education, not financial advice. {RISK_WARNING}
          </p>
        </div>
      </section>

      {/* Original sections, unchanged. */}
      {/* Zone 3 (light): the live-markets section between the crypto hub and the dark asset cards. */}
      <SideAdZone startAt={0}>
        <MarketSection />
      </SideAdZone>
      <AssetAccordion />
      <ReasonsCarousel />
      {/* Zone 4 (light): articles and the latest headlines. */}
      <SideAdZone startAt={1}>
      <ArticleCards />
      {news.length > 0 && (
        <section className="bg-sage py-24" aria-labelledby="news-heading">
          <div className="mx-auto max-w-[1170px] px-5">
            <Reveal>
              <SectionHeading eyebrow="Market news" title={<span id="news-heading">Latest <Accent>headlines</Accent></span>} lede="Headlines from the publishers, linked to their original pages." />
            </Reveal>
            <div className="mt-14">
              <NewsList items={news} />
            </div>
            <div className="mt-10 text-center">
              <ButtonLink href="/news" variant="dark">
                More news
              </ButtonLink>
            </div>
          </div>
        </section>
      )}
      </SideAdZone>
    </>
  );
}
