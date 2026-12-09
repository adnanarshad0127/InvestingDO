import type { Chapter } from "./types";

export const markets: Chapter = {
  id: "markets",
  title: "How markets move",
  summary: "The forces behind price changes, and how to follow them.",
  description: "What drives currency and index prices: interest rates, economic releases, trading sessions and news, and how to follow them.",
  lessons: [
    {
      id: "supply-demand-rates",
      title: "Supply, demand and interest rates",
      blocks: [
        { t: "p", text: "An exchange rate is a price, and like any price it moves when more people want to buy than sell, or the other way round. What makes people want a currency? Mostly the things that make an economy attractive to hold money in." },
        {
          t: "table",
          head: ["Driver", "Why it moves a currency"],
          rows: [
            ["Interest rates", "Higher rates can attract savers and investors looking for a better return, which tends to support the currency"],
            ["Inflation", "Persistent high inflation erodes a currency's value, but it also makes central banks more likely to raise rates"],
            ["Economic growth", "A strong economy attracts investment and often leads to higher rates"],
            ["Trade and capital flows", "Buying a country's exports or its assets means buying its currency"],
            ["Risk sentiment", "In fearful markets money often moves into currencies seen as safe, such as the US dollar, the Swiss franc and the Japanese yen"],
          ],
        },
        { t: "p", text: "Central banks set the policy interest rate for their currency, and their statements matter as much as their decisions. Markets trade on expectations. If a rise in rates was fully expected, the currency may not move when it happens, and may even fall if the central bank sounds less firm than hoped." },
        { t: "callout", tone: "note", title: "Prices move on surprises", text: "The question markets ask is not 'is this good news?' but 'is this better or worse than what was already priced in?'." },
      ],
    },
    {
      id: "economic-calendar",
      title: "Reading an economic calendar",
      blocks: [
        { t: "p", text: "An economic calendar lists the data releases and central bank events due each day, with the time, the country, and three numbers: the previous result, the forecast (what analysts expect) and the actual figure once it is published. Most calendars also rate the expected impact as low, medium or high." },
        {
          t: "table",
          caption: "Releases traders commonly watch",
          head: ["Release", "What it measures", "Why it matters"],
          rows: [
            ["Central bank rate decision", "The policy interest rate", "Directly affects the return on holding the currency"],
            ["Inflation (CPI)", "How fast consumer prices are rising", "Shapes expectations for future rate moves"],
            ["Employment report", "Jobs created and the unemployment rate. In the US this is the Non-Farm Payrolls report", "A guide to the health of the economy; a frequent source of sharp moves"],
            ["GDP", "Total economic output", "Shows whether the economy is growing or shrinking"],
            ["PMI surveys", "Business sentiment, from managers' surveys", "Early signal, published before most hard data"],
            ["Retail sales", "Consumer spending", "Spending drives a large share of many economies"],
          ],
        },
        { t: "h", text: "How to read one" },
        { t: "ol", items: ["Look for the high-impact events for the currencies you trade, and note the time. Check which time zone the calendar is using.", "Compare forecast with previous. A big gap means the market expects a large change.", "After the release, compare actual with forecast. The size and direction of the surprise is what moves the price.", "Remember that the first reaction can reverse within minutes as traders read the details."] },
        { t: "callout", tone: "tip", title: "Make it a habit", text: "Even if you never trade the news, check the calendar before you place a trade. Opening a position a few minutes before a major release is a gamble with wider spreads." },
      ],
    },
    {
      id: "sessions",
      title: "Trading sessions and volatility",
      blocks: [
        { t: "p", text: "Forex follows the sun around the world through four main trading sessions. Activity, and therefore volatility, is not even across the day." },
        {
          t: "table",
          caption: "Approximate hours in UTC during northern-hemisphere summer time. London and New York shift by an hour in winter.",
          head: ["Session", "Approx. hours (UTC)", "Typical character"],
          rows: [
            ["Sydney", "21:00 to 06:00", "Quieter; AUD and NZD pairs are the most active"],
            ["Tokyo", "00:00 to 09:00", "Moderate; JPY pairs are the most active"],
            ["London", "07:00 to 16:00", "Very active; the largest share of volume"],
            ["New York", "12:00 to 21:00", "Very active, especially when US data is released"],
          ],
        },
        { t: "p", text: "The hours when two sessions overlap, above all London and New York, usually bring the highest volume and the tightest spreads on the main pairs. Late in the New York day and around the daily rollover, liquidity is thin and spreads often widen." },
        { t: "callout", tone: "risk", title: "Weekend gaps", text: "Forex closes on Friday and reopens on Sunday. If big news arrives in between, the price can open far from Friday's close, and a stop-loss order will be filled at the first available price, not at the level you set." },
      ],
    },
    {
      id: "news-prices",
      title: "How news moves prices",
      blocks: [
        { t: "p", text: "Scheduled events, such as rate decisions and employment reports, have known times, so you can plan around them. Unscheduled news, such as political shocks or a surprise statement, arrives with no warning." },
        { t: "p", text: "At the moment of a major release, liquidity providers pull back their prices. The effects you may see are:" },
        { t: "ul", items: ["Spreads widen, sometimes by several times their normal size.", "Slippage: your order is filled at a worse price than the one you clicked.", "Sharp spikes in both directions within seconds.", "A price that settles, or reverses, once traders read the detail."] },
        { t: "h", text: "Related markets move together" },
        { t: "p", text: "Currency pairs share currencies, so they are connected. EUR/USD and USD/CHF often move in opposite directions: the dollar is the quote currency in one and the base in the other, and the euro and the Swiss franc have tended to move together. Gold is often priced against the dollar, and stock indices react to risk sentiment. Two trades that look different can be the same bet on the US dollar, so count them as one when you think about risk." },
        { t: "callout", tone: "tip", title: "A sensible way to start", text: "Many beginners avoid trading during high-impact releases until they have practised on a demo account. You can still use the news: it tells you why a market is moving and when it is likely to stay quiet." },
      ],
    },
  ],
  quiz: [
    {
      prompt: "A central bank raises rates, exactly as markets expected. What is the most likely effect on its currency?",
      options: ["A large rise, because rates went up", "Little or no move, because the rise was already priced in", "A guaranteed fall", "The exchange rate is fixed for the day"],
      answer: 1,
      explanation: "Prices move on surprises relative to expectations. A fully expected move is usually already in the price.",
    },
    {
      prompt: "On an economic calendar, what does the 'forecast' figure show?",
      options: ["The result of the last release", "What analysts expect the new result to be", "The central bank's target", "The price the market will reach"],
      answer: 1,
      explanation: "The forecast is the consensus expectation. The surprise is the difference between actual and forecast.",
    },
    {
      prompt: "Which hours usually bring the highest activity on the main currency pairs?",
      options: ["The Sydney session alone", "Weekend trading", "The overlap of the London and New York sessions", "Just after the Friday close"],
      answer: 2,
      explanation: "When the two largest sessions overlap, volume is highest and spreads on the main pairs are usually at their tightest.",
    },
    {
      prompt: "What can happen to your order during a major news release?",
      options: ["The spread can widen and you can be filled at a worse price (slippage)", "Your order is always filled at the price you clicked", "Spreads are fixed by regulation", "The platform guarantees a refund of slippage"],
      answer: 0,
      explanation: "Liquidity thins out around big releases, so spreads widen and fills can be worse than the displayed price.",
    },
    {
      prompt: "You hold a long EUR/USD trade and a long GBP/USD trade. What is the risk?",
      options: ["There is none, they are different pairs", "Both are largely a bet that the US dollar falls, so they can lose together", "They cancel each other out", "The broker will close one of them"],
      answer: 1,
      explanation: "Both pairs have the US dollar as the quote currency, so they are often exposed to the same move. Treat them as one larger position when you think about risk.",
    },
  ],
};
