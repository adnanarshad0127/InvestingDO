import { TradingViewWidget } from "@/components/tradingview-widget";
import { OFF_WHITE } from "@/config/surface";

const CDN = "https://s3.tradingview.com/external-embedding";

/*
  The widgets run inside TradingView's own iframe, so colours must be real hex values, not CSS variables.
  "dark" matches the dark market pages: its background is the --color-mkt-panel hex (#0f1f19), so a widget has no
  visible edge inside its panel. "light" is for the pages that still use white cards (/analysis); its background is the site's off-white (config/surface.ts).
*/
const DARK = { colorTheme: "dark", theme: "dark", backgroundColor: "#0f1f19", isTransparent: false, locale: "en" } as const;
const LIGHT = { colorTheme: "light", theme: "light", backgroundColor: OFF_WHITE, isTransparent: false, locale: "en" } as const;
type Tone = "dark" | "light";
const themeFor = (tone: Tone) => (tone === "dark" ? DARK : LIGHT);

const CURRENCIES = ["EUR", "USD", "JPY", "GBP", "CHF", "AUD", "CAD", "NZD"];
const BOX = "rounded-xl";
/**
 * Every heat map sits in a full-width box that is never shorter than 500px, so the tiles stay big enough to read.
 * The height is fixed as well: a TradingView widget stretches over its box and would collapse without one.
 */
const HEATMAP_BOX = `${BOX} w-full min-h-[500px] h-[520px] sm:h-[600px] lg:h-[640px]`;
/** One month. TradingView calls this colour setting "Perf.1M"; the default, "change", is only today's move. */
const ONE_MONTH = "Perf.1M";

/**
 * Candlestick chart with indicators and a symbol search.
 * The fixed-height box is what keeps it tall: the widget fills it. (With `autosize` the widget replaces any height we
 * set on its own container with "100%", which collapses to a few hundred pixels inside a box with no fixed height.)
 */
export function TvChart({ symbol = "FX:EURUSD", tone = "light", compact = false }: { symbol?: string; tone?: Tone; compact?: boolean }) {
  return (
    <TradingViewWidget
      scriptSrc={`${CDN}/embed-widget-advanced-chart.js`}
      config={{
        ...themeFor(tone),
        symbol,
        interval: "D",
        timezone: "Etc/UTC",
        style: "1",
        allow_symbol_change: true,
        hide_side_toolbar: false,
        withdateranges: true,
        autosize: true,
        gridColor: tone === "dark" ? "rgba(255, 255, 255, 0.06)" : "rgba(46, 46, 46, 0.06)",
        support_host: "https://www.tradingview.com",
      }}
      className={`${BOX} ${compact ? "h-[420px] sm:h-[500px]" : "h-[460px] sm:h-[560px] lg:h-[640px]"}`}
    />
  );
}

/** Three tabs, one for each kind of instrument, to compare a stock, an ETF and a currency pair over the same month (used by the academy). */
export function TvInstrumentCompare() {
  return (
    <TradingViewWidget
      scriptSrc={`${CDN}/embed-widget-symbol-overview.js`}
      config={{
        ...DARK,
        symbols: [
          ["Apple (stock)", "NASDAQ:AAPL|1M"],
          ["S&P 500 ETF (SPY)", "AMEX:SPY|1M"],
          ["EUR/USD (forex)", "FX:EURUSD|1M"],
        ],
        chartOnly: false,
        width: "100%",
        height: "100%",
        autosize: true,
        chartType: "area",
        lineWidth: 2,
        lineType: 0,
        showVolume: false,
        showMA: false,
        hideDateRanges: false,
        hideMarketStatus: false,
        hideSymbolLogo: false,
        scalePosition: "right",
        scaleMode: "Normal",
        fontSize: "10",
        noTimeScale: false,
        valuesTracking: "1",
        changeMode: "price-and-percent",
        dateRanges: ["1d|1", "1m|30", "3m|60", "12m|1D", "60m|1W", "all|1M"],
      }}
      className={`${BOX} h-[400px] sm:h-[440px]`}
    />
  );
}

/** Several pairs as tabs, each an area chart with its price and change on top and a date-range row below: a trend on arrival. */
export function TvPairOverview({ tone = "dark" }: { tone?: Tone }) {
  return (
    <TradingViewWidget
      scriptSrc={`${CDN}/embed-widget-symbol-overview.js`}
      config={{
        ...themeFor(tone),
        symbols: [
          ["EUR/USD", "FX:EURUSD|1M"],
          ["GBP/USD", "FX:GBPUSD|1M"],
          ["USD/JPY", "FX:USDJPY|1M"],
          ["AUD/USD", "FX:AUDUSD|1M"],
          ["USD/CAD", "FX:USDCAD|1M"],
          ["USD/CHF", "FX:USDCHF|1M"],
        ],
        chartOnly: false,
        width: "100%",
        height: "100%",
        autosize: true,
        chartType: "area",
        lineWidth: 2,
        lineType: 0,
        showVolume: false,
        showMA: false,
        hideDateRanges: false,
        hideMarketStatus: false,
        hideSymbolLogo: false,
        scalePosition: "right",
        scaleMode: "Normal",
        fontSize: "10",
        noTimeScale: false,
        valuesTracking: "1",
        changeMode: "price-and-percent",
        dateRanges: ["1d|1", "1m|30", "3m|60", "12m|1D", "60m|1W", "all|1M"],
      }}
      className={`${BOX} h-[420px] sm:h-[480px]`}
    />
  );
}

/** Eight currencies against each other. Needs about 700px of width, so give it a full-width panel. */
export function TvCrossRates({ tone = "dark" }: { tone?: Tone }) {
  return (
    <TradingViewWidget
      scriptSrc={`${CDN}/embed-widget-forex-cross-rates.js`}
      config={{ ...themeFor(tone), width: "100%", height: 460, currencies: CURRENCIES }}
      className={`${BOX} h-[460px]`}
    />
  );
}

/** Currency strength as a coloured grid. Needs about 700px of width, so give it a full-width panel. */
export function TvHeatMap({ tone = "dark" }: { tone?: Tone }) {
  return (
    <TradingViewWidget
      scriptSrc={`${CDN}/embed-widget-forex-heat-map.js`}
      config={{ ...themeFor(tone), width: "100%", height: 460, currencies: CURRENCIES }}
      className={`${BOX} h-[460px]`}
    />
  );
}

/** The S&P 500 as tiles grouped by sector: tile size is company size, colour is the last month's % change. */
export function TvStockHeatmap() {
  return (
    <TradingViewWidget
      scriptSrc={`${CDN}/embed-widget-stock-heatmap.js`}
      config={{
        ...DARK,
        exchanges: [],
        dataSource: "SPX500",
        grouping: "sector",
        blockSize: "market_cap_basic",
        blockColor: ONE_MONTH,
        symbolUrl: "",
        hasTopBar: false,
        isDataSetEnabled: false,
        isZoomEnabled: true,
        hasSymbolTooltip: true,
        isMonoSize: false,
        width: "100%",
        height: "100%",
      }}
      className={HEATMAP_BOX}
    />
  );
}

/** US-listed ETFs as tiles grouped by asset class: tile size is trading volume, colour is the last month's % change. */
export function TvEtfHeatmap() {
  return (
    <TradingViewWidget
      scriptSrc={`${CDN}/embed-widget-etf-heatmap.js`}
      config={{
        ...DARK,
        dataSource: "AllUSEtf",
        grouping: "asset_class",
        blockSize: "volume",
        blockColor: ONE_MONTH,
        symbolUrl: "",
        hasTopBar: false,
        isDataSetEnabled: false,
        isZoomEnabled: true,
        hasSymbolTooltip: true,
        isMonoSize: false,
        width: "100%",
        height: "100%",
      }}
      className={HEATMAP_BOX}
    />
  );
}

/** The biggest crypto coins as tiles: tile size is market cap, colour is the last month's % change. */
export function TvCryptoHeatmap() {
  return (
    <TradingViewWidget
      scriptSrc={`${CDN}/embed-widget-crypto-coins-heatmap.js`}
      config={{
        ...DARK,
        dataSource: "Crypto",
        blockSize: "market_cap_calc",
        blockColor: ONE_MONTH,
        symbolUrl: "",
        hasTopBar: false,
        isDataSetEnabled: false,
        isZoomEnabled: true,
        hasSymbolTooltip: true,
        isMonoSize: false,
        width: "100%",
        height: "100%",
      }}
      className={HEATMAP_BOX}
    />
  );
}

/** The crypto market table: coins ranked by market cap (the widget's own order), with price, 24-hour volume and change. */
export function TvCryptoScreener() {
  return (
    <TradingViewWidget
      scriptSrc={`${CDN}/embed-widget-screener.js`}
      config={{
        ...DARK,
        width: "100%",
        height: "100%",
        screener_type: "crypto_mkt",
        market: "crypto",
        defaultColumn: "overview",
        displayCurrency: "USD",
        enableScrolling: true,
      }}
      className={`${BOX} w-full min-h-[500px] h-[620px] sm:h-[680px]`}
    />
  );
}

/**
 * Which scrolling strip to show. Each market page gets only its own kind of price: no stocks on /currencies, no coins on /stocks.
 * The "home…" kinds are the shorter strips on the homepage: only the headline names for that market.
 */
export type TickerKind = keyof typeof TICKERS;

/**
 * TradingView's free ticker tape. It scrolls by itself at a fixed speed (the widget has no speed setting).
 * `eager` loads it at once (strips under a page header); pass `eager={false}` for a strip further down the page,
 * which then loads shortly before it scrolls into view.
 */
export function TvTickerTape({ kind, eager = true }: { kind: TickerKind; eager?: boolean }) {
  return (
    <TradingViewWidget
      scriptSrc={`${CDN}/embed-widget-ticker-tape.js`}
      config={TICKERS[kind]}
      height={58}
      eager={eager}
      skeletonClassName="bg-white/5"
    />
  );
}

// Constants outside the component, so a widget's settings string never changes and it never reloads.
const TAPE = {
  showSymbolLogo: false,
  colorTheme: "dark",
  isTransparent: true,
  displayMode: "regular", // one line, 58px tall; "adaptive" and "compact" stack the name over the price and are 84px
  locale: "en",
} as const;

const TICKERS = {
  // Fiat currency pairs only.
  currencies: {
    ...TAPE,
    symbols: [
      { proName: "FX:EURUSD", title: "EUR/USD" },
      { proName: "FX:GBPUSD", title: "GBP/USD" },
      { proName: "FX:USDJPY", title: "USD/JPY" },
      { proName: "FX:AUDUSD", title: "AUD/USD" },
      { proName: "FX:USDCAD", title: "USD/CAD" },
      { proName: "FX:USDCHF", title: "USD/CHF" },
      { proName: "FX:NZDUSD", title: "NZD/USD" },
      { proName: "FX:EURGBP", title: "EUR/GBP" },
      { proName: "FX:EURJPY", title: "EUR/JPY" },
      { proName: "FX:GBPJPY", title: "GBP/JPY" },
    ],
  },
  // The three big US indices, then heavily traded companies from different sectors.
  stocks: {
    ...TAPE,
    symbols: [
      { proName: "FOREXCOM:SPXUSD", title: "S&P 500" },
      { proName: "FOREXCOM:NSXUSD", title: "Nasdaq 100" },
      { proName: "FOREXCOM:DJI", title: "Dow Jones" },
      { proName: "NASDAQ:AAPL", title: "Apple" },
      { proName: "NASDAQ:MSFT", title: "Microsoft" },
      { proName: "NASDAQ:NVDA", title: "Nvidia" },
      { proName: "NASDAQ:AMZN", title: "Amazon" },
      { proName: "NASDAQ:TSLA", title: "Tesla" },
      { proName: "NYSE:JPM", title: "JPMorgan" },
      { proName: "NYSE:XOM", title: "Exxon Mobil" },
      { proName: "NYSE:UNH", title: "UnitedHealth" },
    ],
  },
  // The biggest coins, priced in US dollars.
  crypto: {
    ...TAPE,
    symbols: [
      { proName: "BITSTAMP:BTCUSD", title: "Bitcoin" },
      { proName: "BITSTAMP:ETHUSD", title: "Ethereum" },
      { proName: "COINBASE:SOLUSD", title: "Solana" },
      { proName: "BITSTAMP:XRPUSD", title: "XRP" },
      { proName: "COINBASE:DOGEUSD", title: "Dogecoin" },
      { proName: "COINBASE:ADAUSD", title: "Cardano" },
      { proName: "COINBASE:AVAXUSD", title: "Avalanche" },
      { proName: "BITSTAMP:LTCUSD", title: "Litecoin" },
      { proName: "COINBASE:LINKUSD", title: "Chainlink" },
    ],
  },

  // Homepage strips ---------------------------------------------------------------------------------------------
  // The seven major pairs. TradingView's tape only scrolls when its items are wider than the strip, so the list must be
  // long enough to overflow the box on every screen (four pairs fitted on a wide one and the strip stood still).
  homeCurrencies: {
    ...TAPE,
    symbols: [
      { proName: "FX:EURUSD", title: "EUR/USD" },
      { proName: "FX:GBPUSD", title: "GBP/USD" },
      { proName: "FX:USDJPY", title: "USD/JPY" },
      { proName: "FX:AUDUSD", title: "AUD/USD" },
      { proName: "FX:USDCAD", title: "USD/CAD" },
      { proName: "FX:USDCHF", title: "USD/CHF" },
      { proName: "FX:NZDUSD", title: "NZD/USD" },
    ],
  },
  // Two headline US indices, then heavily traded blue chips.
  homeStocks: {
    ...TAPE,
    symbols: [
      { proName: "FOREXCOM:SPXUSD", title: "S&P 500" },
      { proName: "FOREXCOM:NSXUSD", title: "Nasdaq 100" },
      { proName: "NASDAQ:AAPL", title: "Apple" },
      { proName: "NASDAQ:MSFT", title: "Microsoft" },
      { proName: "NASDAQ:NVDA", title: "Nvidia" },
      { proName: "NASDAQ:AMZN", title: "Amazon" },
      { proName: "NASDAQ:TSLA", title: "Tesla" },
      { proName: "NYSE:JPM", title: "JPMorgan" },
      { proName: "NYSE:XOM", title: "Exxon Mobil" },
    ],
  },
  // The six biggest coins (long enough to overflow the strip, so the tape scrolls; three coins fitted and stood still).
  homeCrypto: {
    ...TAPE,
    symbols: [
      { proName: "BITSTAMP:BTCUSD", title: "Bitcoin" },
      { proName: "BITSTAMP:ETHUSD", title: "Ethereum" },
      { proName: "COINBASE:SOLUSD", title: "Solana" },
      { proName: "BITSTAMP:XRPUSD", title: "XRP" },
      { proName: "COINBASE:DOGEUSD", title: "Dogecoin" },
      { proName: "COINBASE:ADAUSD", title: "Cardano" },
    ],
  },
} as const;

export function TvCalendar({ height = 560 }: { height?: number }) {
  return (
    <TradingViewWidget
      scriptSrc={`${CDN}/embed-widget-events.js`}
      config={{ ...LIGHT, width: "100%", height, importanceFilter: "0,1", countryFilter: "us,eu,gb,jp,ch,au,ca,nz" }}
      className={BOX}
      height={height}
    />
  );
}

/** Light card with a title, for the pages that still use white cards. The dark pages use MarketPanel. */
export function Panel({ title, note, children }: { title: string; note?: string; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl border border-line bg-white p-3 shadow-soft sm:p-4">
      <div className="px-3 pb-3 pt-2">
        <h2 className="font-display text-lg font-bold">{title}</h2>
        {note && <p className="mt-0.5 text-xs text-muted">{note}</p>}
      </div>
      {children}
    </section>
  );
}
