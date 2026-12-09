import type { Chapter } from "./types";

export const basics: Chapter = {
  id: "basics",
  title: "Forex and CFD basics",
  summary: "What you are actually trading, and the words everyone assumes you know.",
  description: "What the forex market is, how currency pairs, pips and lots work, what a CFD is, and how leverage and margin cut both ways.",
  lessons: [
    {
      id: "what-is-forex",
      title: "What the forex market is and who trades it",
      blocks: [
        { t: "p", text: "Foreign exchange, or forex, is the exchange of one currency for another. Every time a company pays a supplier abroad, a tourist changes money, or a fund buys foreign bonds, a currency is bought and another is sold." },
        { t: "p", text: "There is no single exchange building. Banks, brokers and trading venues are linked electronically, and prices are quoted by many firms at once. That is why forex is described as decentralised, and why it can trade around the clock on weekdays: as one financial centre closes, the next one opens." },
        { t: "h", text: "Who takes part" },
        {
          t: "table",
          head: ["Participant", "Why they trade currencies"],
          rows: [
            ["Central banks", "To manage reserves and, sometimes, to influence their currency"],
            ["Commercial banks", "To serve clients and to trade for themselves; they make up most of the volume"],
            ["Companies", "To pay and get paid in other currencies, and to hedge that risk"],
            ["Investment funds", "To buy foreign assets or to take a view on a currency"],
            ["Retail traders", "To speculate on price moves, usually through a broker and often with leverage"],
          ],
        },
        { t: "p", text: "Retail traders are a small part of the market. The prices they see are driven mostly by much larger players, which is a good reason to stay humble about how much any single trader can read into a move." },
        { t: "callout", tone: "note", title: "Open 24 hours, five days", text: "Forex is open from the start of the Asian session on Sunday evening (New York time) until the New York close on Friday. It does not trade at weekends, and prices can jump when it reopens." },
      ],
    },
    {
      id: "pairs-bid-ask",
      title: "Currency pairs, bid and ask",
      blocks: [
        { t: "p", text: "Currencies are always traded in pairs, because you are always exchanging one for another. In EUR/USD, the first currency (EUR) is the base and the second (USD) is the quote. The price tells you how much of the quote currency one unit of the base costs." },
        { t: "callout", tone: "tip", title: "Example", text: "If EUR/USD is 1.1000, one euro costs 1.1000 US dollars. Buying EUR/USD means buying euros and selling dollars at the same time. You profit if the euro rises against the dollar, and lose if it falls." },
        { t: "h", text: "Bid, ask and the spread" },
        { t: "p", text: "Every pair has two prices. The bid is the price at which you can sell the base currency. The ask (or offer) is the price at which you can buy it. The ask is always a little higher, and the gap between them is the spread, which is the main cost of most trades." },
        {
          t: "table",
          caption: "Illustrative numbers, not a live quote",
          head: ["", "Price", "What it means"],
          rows: [
            ["Bid", "1.09990", "You sell EUR/USD here"],
            ["Ask", "1.10010", "You buy EUR/USD here"],
            ["Spread", "0.00020", "That is 2 pips, paid on every round trip"],
          ],
        },
        { t: "p", text: "Because you buy at the ask and sell at the bid, a trade starts slightly in the red by the size of the spread. The market has to move that far in your favour before you break even." },
        { t: "h", text: "Majors, minors and exotics" },
        {
          t: "ul",
          items: [
            "Majors pair the US dollar with another large currency (EUR/USD, GBP/USD, USD/JPY, USD/CHF, AUD/USD, USD/CAD, NZD/USD). They trade most heavily and usually have the lowest spreads.",
            "Minors (or crosses) pair two major currencies without the dollar, such as EUR/GBP or EUR/JPY.",
            "Exotics pair a major with the currency of a smaller economy. Spreads are wider and prices can move sharply.",
          ],
        },
      ],
    },
    {
      id: "pips-lots",
      title: "Pips, lots and position size",
      blocks: [
        { t: "p", text: "A pip is the standard unit for describing a price move. For most pairs it is the fourth decimal place (0.0001). For pairs that include the Japanese yen it is the second decimal place (0.01). Many brokers quote one more digit, a fraction of a pip, so you may see 1.10012 where the pip is the last 1 of 1.1001." },
        { t: "p", text: "A lot is the size of a trade, counted in units of the base currency." },
        {
          t: "table",
          head: ["Lot size", "Units of base currency", "Approx. value of 1 pip on EUR/USD"],
          rows: [
            ["Standard lot (1.00)", "100,000", "10 USD"],
            ["Mini lot (0.10)", "10,000", "1 USD"],
            ["Micro lot (0.01)", "1,000", "0.10 USD"],
          ],
        },
        { t: "p", text: "The pip values above hold when the quote currency is the US dollar, as in EUR/USD or GBP/USD. For other pairs the value is in the quote currency and has to be converted to your account currency, which your trading platform does for you." },
        { t: "callout", tone: "tip", title: "Why this matters", text: "Your profit or loss is the number of pips moved multiplied by the value of a pip for your position size. A 30 pip move is worth about 3 USD on a micro lot, 30 USD on a mini lot and 300 USD on a standard lot. Choosing size is the most important decision you make on every trade." },
        { t: "calc", kind: "pip-value" },
      ],
    },
    {
      id: "what-is-a-cfd",
      title: "What a CFD is, and what it is not",
      blocks: [
        { t: "p", text: "A contract for difference (CFD) is an agreement between you and a broker to exchange the difference between the price of something when you open the trade and when you close it. You never own the currency, share, index or barrel of oil. You only hold a contract whose value follows its price." },
        { t: "ul", items: ["You can go long (profit if the price rises) or short (profit if it falls).", "You only put up part of the position's value as margin, which is what makes leverage possible.", "Your counterparty is normally the broker, so its reliability and regulation matter.", "Costs usually include the spread, sometimes a commission, and a financing charge (a swap) for positions held overnight."] },
        { t: "callout", tone: "risk", title: "What a CFD is not", text: "A CFD is not an investment in the asset. Because of leverage you can lose more quickly than the price itself moves, and in some countries more than your deposit. Most brokers must publish the share of their retail clients who lose money, and for most of them it is a majority." },
        { t: "p", text: "In many countries CFDs are restricted or banned for retail clients, so check that you are allowed to trade them where you live before you open an account." },
      ],
    },
    {
      id: "leverage-margin",
      title: "Leverage and margin, explained slowly",
      blocks: [
        { t: "p", text: "Leverage lets you control a position worth more than the money you put up. The money you put up is called margin. With leverage of 30:1, a position worth 10,000 requires margin of 10,000 / 30, which is about 333." },
        {
          t: "table",
          caption: "Margin needed for a 10,000 position",
          head: ["Leverage", "Margin required", "A 1% price move changes your result by"],
          rows: [
            ["10:1", "1,000", "100, which is 10% of the margin"],
            ["30:1", "333", "100, which is 30% of the margin"],
            ["100:1", "100", "100, which is 100% of the margin"],
            ["500:1", "20", "100, which is 500% of the margin"],
          ],
        },
        { t: "p", text: "The profit or loss on the position is the same at every level of leverage. What changes is how large that move is compared with the money in your account. Higher leverage does not make you richer, it makes the same market move cost you a bigger share of your balance." },
        { t: "h", text: "Margin call and stop-out" },
        { t: "p", text: "If a losing trade eats into your account, your free margin shrinks. Brokers warn you at a set level (a margin call) and close positions automatically at a lower one (a stop-out) to stop your balance going negative. The exact levels differ by broker, so read them before you trade." },
        { t: "callout", tone: "note", title: "Limits differ by country", text: "Regulators set maximum leverage for retail clients. For major currency pairs, the EU, the UK and Australia currently cap it at 30:1 and the US at 50:1. Brokers in other places may offer much more. A higher limit is not a feature, it is extra risk, so check the current rules for your country." },
        { t: "calc", kind: "leverage" },
      ],
    },
  ],
  quiz: [
    {
      prompt: "In the pair GBP/USD at 1.2500, what does the number tell you?",
      options: ["One US dollar costs 1.2500 pounds", "One pound costs 1.2500 US dollars", "The spread is 1.25 pips", "The pair is up 1.25% today"],
      answer: 1,
      explanation: "The price is how much of the quote currency (USD) one unit of the base currency (GBP) costs.",
    },
    {
      prompt: "You buy at the ask and sell at the bid. What does that mean for a new trade?",
      options: ["It starts with a small loss equal to the spread", "It starts exactly at break-even", "It starts with a small profit", "The spread only matters on losing trades"],
      answer: 0,
      explanation: "The ask is higher than the bid, so the price must move by the spread in your favour before you break even.",
    },
    {
      prompt: "About how much is one pip worth on a mini lot (10,000 units) of EUR/USD?",
      options: ["0.10 USD", "1 USD", "10 USD", "100 USD"],
      answer: 1,
      explanation: "A standard lot is about 10 USD per pip, so a mini lot, one tenth the size, is about 1 USD.",
    },
    {
      prompt: "What do you own when you open a CFD on a share?",
      options: ["The share itself", "A fraction of the company", "A contract with the broker that follows the share price", "A voting right in the company"],
      answer: 2,
      explanation: "A CFD is a contract for the price difference. You never own the underlying asset.",
    },
    {
      prompt: "You open the same 10,000 position with 10:1 and then with 100:1 leverage. A 1% price move happens. What changes?",
      options: ["The profit or loss on the position", "The margin you had to put up", "Nothing at all", "The size of the pip"],
      answer: 1,
      explanation: "The position's profit or loss is the same. Higher leverage only means you tie up less margin, so the same loss is a much bigger share of your account.",
    },
  ],
};
