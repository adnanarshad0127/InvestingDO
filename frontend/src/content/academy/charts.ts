import type { Chapter } from "./types";

export const charts: Chapter = {
  id: "charts",
  title: "Reading charts",
  summary: "Candlesticks, trends and the handful of indicators worth knowing.",
  description: "How to read candlesticks and timeframes, spot trends, support and resistance, and use moving averages and the RSI without over-trusting them.",
  lessons: [
    {
      id: "candlesticks",
      title: "Candlesticks and timeframes",
      blocks: [
        { t: "p", text: "A candlestick summarises price over a period of time (a minute, an hour, a day) with four numbers: the open, high, low and close. The thick part is the body, between the open and the close. The thin lines are the wicks (or shadows), which reach to the high and the low." },
        {
          t: "table",
          head: ["What you see", "What it tells you"],
          rows: [
            ["Long body, short wicks", "Price moved steadily in one direction; the close was near the extreme"],
            ["Small body, long wicks", "Price travelled far but came back; buyers and sellers were in a tug of war"],
            ["Very small body (a doji)", "Open and close were nearly equal; indecision"],
            ["Long wick on one side", "Price was pushed that way and rejected"],
          ],
        },
        { t: "p", text: "Charts usually show a rising candle in green (or hollow) and a falling candle in red (or filled), but you can change the colours." },
        { t: "h", text: "Timeframes" },
        { t: "p", text: "A timeframe is how long each candle lasts: M1 is one minute, H1 one hour, D1 one day, and so on. The same market looks different on each. Shorter timeframes show more detail and more noise. Longer ones show the bigger picture. A common habit is to look at a longer timeframe first for the direction and then a shorter one for the entry." },
        { t: "callout", tone: "note", title: "Patterns are not predictions", text: "A candle shape describes what has already happened. It can suggest what traders are feeling, but there is no pattern that works every time." },
      ],
    },
    {
      id: "trends-levels",
      title: "Trends, support and resistance",
      blocks: [
        { t: "ul", items: ["An uptrend is a series of higher highs and higher lows.", "A downtrend is a series of lower highs and lower lows.", "A range is price moving sideways between two levels."] },
        { t: "p", text: "Support is a price area where falling prices have repeatedly stopped and turned up, as buyers stepped in. Resistance is the opposite: an area where rising prices have repeatedly stopped and turned down. Think of them as zones rather than exact lines." },
        { t: "ul", items: ["The more often a level has held, the more traders watch it.", "When price breaks through a level, it often becomes the opposite: broken resistance can turn into support, and broken support into resistance.", "A trendline joins a series of lows in an uptrend, or highs in a downtrend. When price closes clearly beyond it, the trend may be changing."] },
        { t: "callout", tone: "tip", title: "Practise on history", text: "Open a chart, scroll back, and mark the swing highs and lows by eye. Then ask what happened each time price came back to those areas. You will see that levels sometimes hold and sometimes break, which is exactly why risk is managed with a stop-loss." },
      ],
    },
    {
      id: "moving-averages",
      title: "Moving averages",
      blocks: [
        { t: "p", text: "A moving average smooths price by averaging the last N closing prices. The simple moving average (SMA) gives every price the same weight: add up the last N closes and divide by N. The exponential moving average (EMA) gives more weight to recent prices, so it reacts faster." },
        { t: "p", text: "Common settings are 20, 50 and 200 periods. There is nothing magical about these numbers. They are popular, so many traders look at them at the same time." },
        { t: "ul", items: ["Price above a rising moving average suggests an uptrend; below a falling one suggests a downtrend.", "A crossover (a faster average crossing a slower one) is often used as a trend signal.", "Moving averages lag, since they are made from past prices. They are slow to react at turning points.", "In a sideways market, price crosses the average back and forth and produces many false signals."] },
        { t: "callout", tone: "note", title: "A worked example", text: "If the last five closes of a pair are 1.1000, 1.1010, 1.1020, 1.1030 and 1.1040, the 5-period SMA is their sum (5.5100) divided by 5, which is 1.1020." },
      ],
    },
    {
      id: "rsi",
      title: "RSI and momentum",
      blocks: [
        { t: "p", text: "Momentum indicators measure how strongly price is moving. The Relative Strength Index (RSI) compares the average size of recent up moves with recent down moves, typically over 14 periods, and shows the result on a scale from 0 to 100." },
        { t: "ul", items: ["Above 70 is traditionally called overbought, meaning price has risen quickly.", "Below 30 is traditionally called oversold, meaning price has fallen quickly.", "Around 50 means up and down moves have been about equal."] },
        { t: "callout", tone: "risk", title: "Overbought does not mean 'sell'", text: "In a strong trend, RSI can stay above 70 or below 30 for a long time while price keeps going. Treat the readings as a prompt to look closer, not as a signal on their own." },
        { t: "p", text: "Traders also look for divergence: price makes a new high while RSI makes a lower high, which suggests the move is losing strength. Like every indicator, it is a clue, not a promise." },
        { t: "h", text: "Keep it simple" },
        { t: "p", text: "Indicators are calculated from price, so they describe the past in a different way. Using many of them at once usually adds confusion, not certainty. Most people do better by choosing one or two they understand well, and combining them with price levels and sound risk management, which the next chapter covers." },
      ],
    },
  ],
  quiz: [
    {
      prompt: "A candle has a small body and very long wicks on both sides. What does this suggest?",
      options: ["Price moved steadily upward", "Price travelled far in both directions but ended near where it began", "The market was closed", "A guaranteed reversal"],
      answer: 1,
      explanation: "Long wicks with a small body show price moved a long way and was rejected, which signals indecision. It is not a guaranteed reversal.",
    },
    {
      prompt: "What defines an uptrend?",
      options: ["Any green candle", "Higher highs and higher lows", "A price above 1.0000", "Three green candles in a row"],
      answer: 1,
      explanation: "An uptrend is a sequence of higher highs and higher lows. A single candle does not make a trend.",
    },
    {
      prompt: "The last four closes are 10, 12, 14 and 16. What is the 4-period simple moving average?",
      options: ["12", "13", "14", "16"],
      answer: 1,
      explanation: "(10 + 12 + 14 + 16) / 4 = 52 / 4 = 13.",
    },
    {
      prompt: "Why do moving averages produce many false signals in a sideways market?",
      options: ["They stop calculating", "Price keeps crossing back and forth over the average", "They only work on weekends", "They are based on future prices"],
      answer: 1,
      explanation: "In a range there is no trend for the average to follow, so price crosses it repeatedly without any follow-through.",
    },
    {
      prompt: "The RSI is at 78 and price is in a strong uptrend. What is the best reading?",
      options: ["It must fall right now", "It is overbought, but strong trends can stay that way for a long time", "The indicator is broken", "You should double your position"],
      answer: 1,
      explanation: "Overbought readings are a prompt to look closer, not an automatic sell signal. Strong trends can keep the RSI high for a long time.",
    },
  ],
};
