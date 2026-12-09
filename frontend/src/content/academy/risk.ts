import type { Chapter } from "./types";

export const risk: Chapter = {
  id: "risk",
  title: "Risk management",
  summary: "How to stay in the game long enough to learn.",
  description: "Position sizing, stop-loss and take-profit orders, risk-to-reward, drawdown maths and trading journals, with calculators you can use.",
  lessons: [
    {
      id: "fixed-percentage",
      title: "Risking a fixed percentage per trade",
      blocks: [
        { t: "p", text: "Most traders who last decide in advance how much of their account they are willing to lose on any one trade. A common teaching guideline is 1% to 2%. It is not a rule that makes trading safe. It is a way to make sure that a run of losses cannot end your account." },
        { t: "p", text: "The approach turns the question 'how big should my trade be?' into arithmetic:" },
        { t: "ol", items: ["Decide the amount you risk: account balance multiplied by your risk percentage.", "Decide where your stop-loss goes, based on the chart, and measure the distance in pips.", "Divide the amount at risk by the distance multiplied by the value of a pip. The result is your position size."] },
        { t: "callout", tone: "tip", title: "Worked example", text: "Account 5,000 USD, risk 1% = 50 USD. Stop-loss is 25 pips away on EUR/USD, where one standard lot is worth about 10 USD a pip. Position size = 50 / (25 x 10) = 0.20 lots. If the stop is hit you lose about 50 USD, which is 1% of the account." },
        { t: "p", text: "Notice that a wider stop means a smaller position. The stop goes where the trade idea is proven wrong, and the size adjusts to fit your risk, not the other way round." },
        { t: "calc", kind: "position-size" },
      ],
    },
    {
      id: "stops-targets",
      title: "Stop-loss and take-profit orders",
      blocks: [
        { t: "p", text: "A stop-loss is an order that closes a trade automatically when price reaches a level against you. A take-profit closes it at a level in your favour. Both are placed when you open the trade, so the decision is made calmly, before emotions get involved." },
        {
          t: "table",
          head: ["Order", "What it does"],
          rows: [
            ["Market order", "Buys or sells immediately at the best available price"],
            ["Limit order", "Buys below or sells above the current price, only at your price or better"],
            ["Stop order", "Becomes a market order once price reaches your level; used to enter breakouts or to exit a losing trade"],
            ["Trailing stop", "A stop that follows price at a set distance as the trade moves in your favour"],
          ],
        },
        { t: "h", text: "Where does a stop go?" },
        { t: "p", text: "A good stop is placed at a level that, if reached, shows your idea was wrong: beyond a recent swing low for a long trade, for example. Placing it at a random, tight distance just because it limits the loss makes it likely to be hit by ordinary noise." },
        { t: "callout", tone: "risk", title: "A stop-loss is not a guarantee", text: "In fast markets, or when the market gaps, a normal stop is filled at the next available price, which can be worse than your level. Some brokers offer guaranteed stops, usually for an extra cost. Never assume your loss is capped at exactly the amount you planned." },
      ],
    },
    {
      id: "risk-reward",
      title: "Risk-to-reward ratios",
      blocks: [
        { t: "p", text: "The risk-to-reward ratio compares how much you stand to lose with how much you stand to gain. If you risk 25 pips to make 50, the ratio is 1:2, which means you aim to make twice what you risk." },
        { t: "p", text: "The ratio decides how often you must win to break even. If you risk 1 to make 2, you break even when you win a third of your trades. If you risk 2 to make 1, you need to win two out of three." },
        {
          t: "table",
          caption: "Win rate needed to break even, before spreads and commissions",
          head: ["Risk : reward", "Break-even win rate"],
          rows: [
            ["2 : 1 (risk 2 to make 1)", "66.7%"],
            ["1 : 1", "50%"],
            ["1 : 1.5", "40%"],
            ["1 : 2", "33.3%"],
            ["1 : 3", "25%"],
          ],
        },
        { t: "callout", tone: "note", title: "Costs move the line", text: "The spread and any commission are paid on every trade, win or lose, so the real break-even win rate is a little higher than the table shows. A high ratio also does not help if the target is too far away to be reached often." },
        { t: "calc", kind: "risk-reward" },
      ],
    },
    {
      id: "drawdown",
      title: "Drawdown and why losing streaks happen",
      blocks: [
        { t: "p", text: "Drawdown is the fall from a peak in your account to a later low. A 10% drawdown on a 10,000 account takes it to 9,000. The deeper the hole, the harder the climb out, because the gain you need is measured against a smaller balance." },
        {
          t: "table",
          head: ["Loss from peak", "Gain needed to get back"],
          rows: [
            ["10%", "11.1%"],
            ["20%", "25%"],
            ["30%", "42.9%"],
            ["50%", "100%"],
            ["75%", "300%"],
          ],
        },
        { t: "p", text: "That is the strongest argument for small, fixed risk per trade: it keeps drawdowns shallow enough to recover from." },
        { t: "h", text: "Losing streaks are normal" },
        { t: "p", text: "Even a strategy that wins half its trades will have long losing runs, because losses cluster by chance. Over 100 trades with a 50% win rate, the chance of at least one run of five losses in a row is about 81%, and of at least eight about 17%. If you only win 40% of the time, a run of five or more over 100 trades is still close to 46% likely." },
        { t: "callout", tone: "tip", title: "Plan for the streak", text: "If you risk 1% per trade, a run of ten losses costs roughly 10% of the account. If you risk 10%, the same run would take most of it. Decide your risk assuming the bad streak will arrive." },
      ],
    },
    {
      id: "journal",
      title: "Keeping a trading journal",
      blocks: [
        { t: "p", text: "A journal is the cheapest way to improve. Write down every trade, including the ones you took on impulse, so that you can see what you actually do, as opposed to what you believe you do." },
        {
          t: "table",
          caption: "A simple template",
          head: ["Field", "What to write"],
          rows: [
            ["Date, pair, direction", "What you traded and when"],
            ["Reason for entry", "The setup, in one or two sentences, written before you click"],
            ["Entry, stop, target", "The plan, including the position size and the amount at risk"],
            ["Result", "Profit or loss in money and in multiples of what you risked"],
            ["What happened", "Did you follow your plan? If not, why?"],
            ["Feeling", "Calm, rushed, bored, angry. Emotions explain a lot of mistakes"],
          ],
        },
        { t: "p", text: "Review the journal once a week. Look for patterns: trades taken after a loss, trades during news, a particular time of day, or a pair that always costs you. Change one thing at a time, and test the change on a demo account first." },
      ],
    },
  ],
  quiz: [
    {
      prompt: "Your account is 10,000, you risk 1% per trade and your stop is 40 pips away. One pip on your pair is worth 10 per standard lot. What size is the trade?",
      options: ["0.10 lots", "0.25 lots", "0.50 lots", "1.00 lot"],
      answer: 1,
      explanation: "Risk = 100. Size = 100 / (40 x 10) = 0.25 lots.",
    },
    {
      prompt: "You need to widen your stop-loss because the chart calls for it. What should you do with your position size?",
      options: ["Keep it the same", "Make it smaller so the money at risk stays the same", "Make it bigger to compensate", "Remove the stop"],
      answer: 1,
      explanation: "The amount at risk is fixed, so a wider stop means a smaller position.",
    },
    {
      prompt: "You risk 1 to make 3 on every trade. What win rate do you need to break even, ignoring costs?",
      options: ["25%", "33%", "50%", "75%"],
      answer: 0,
      explanation: "Break-even win rate = risk / (risk + reward) = 1 / 4 = 25%.",
    },
    {
      prompt: "Your account is down 50% from its peak. What gain do you need to get back to the peak?",
      options: ["50%", "75%", "100%", "150%"],
      answer: 2,
      explanation: "From 5,000 back to 10,000 is a 100% gain. Losses are harder to recover from than they look.",
    },
    {
      prompt: "Why might a normal stop-loss order be filled at a worse price than you set?",
      options: ["Brokers add a penalty", "Fast markets and gaps can skip your level, so it is filled at the next available price", "Stops only work on demo accounts", "It cannot, the price is guaranteed"],
      answer: 1,
      explanation: "A normal stop becomes a market order when triggered. If price jumps past your level, you get the next available price.",
    },
  ],
};
