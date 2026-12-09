import type { Chapter } from "./types";

export const brokersChapter: Chapter = {
  id: "brokers",
  title: "Choosing a broker",
  summary: "What matters when you are choosing where to open an account.",
  description: "How to judge a broker: regulation, true trading costs, platforms and execution, deposits and withdrawals, and how to read a bonus offer.",
  lessons: [
    {
      id: "regulation",
      title: "Regulation and client-money protection",
      blocks: [
        { t: "p", text: "A broker holds your money and is usually the other side of your trade, so who supervises it matters more than any feature. A regulated broker must meet rules on capital, honest advertising, complaint handling and keeping client money apart from its own." },
        { t: "h", text: "What to check" },
        {
          t: "table",
          head: ["Check", "Why it matters"],
          rows: [
            ["Which company you contract with", "Many brokers have several entities in different countries, and the one that holds your account may not be the one with the strongest regulator"],
            ["The licence number on the regulator's own register", "Look the firm up on the regulator's website. Do not rely on a badge on the broker's page"],
            ["Segregated client funds", "Your money is held separately from the company's"],
            ["Negative balance protection", "Your losses cannot exceed your deposit. Required for retail clients in some countries but not all"],
            ["Compensation scheme", "Some countries have one if a broker fails. Limits are set by the scheme, so check the current figure"],
          ],
        },
        { t: "callout", tone: "risk", title: "Warning signs", text: "No licence, or only a registration in a country with little oversight. Guaranteed returns. Pressure to deposit quickly. Being asked to send money to a person or a personal account. Social-media 'mentors' who control your account. If you see any of these, do not deposit." },
        { t: "p", text: "Regulators differ in strictness and in the protections they offer. A licence reduces the risk. It does not remove it." },
      ],
    },
    {
      id: "costs",
      title: "Spreads, commissions and overnight fees",
      blocks: [
        { t: "p", text: "The headline spread is only one part of what a trade costs. Add them up:" },
        { t: "ul", items: ["The spread: the gap between the bid and the ask.", "Commission: a fixed fee per lot, charged on some account types, usually in exchange for a much lower spread.", "Swap (overnight financing): charged or paid for positions held past the daily rollover time. It can be a cost on either side of a trade.", "Non-trading fees: deposits, withdrawals, currency conversion and inactivity."] },
        { t: "h", text: "Comparing two account types" },
        { t: "p", text: "Say one account has an EUR/USD spread of 1.2 pips and no commission. Another has a spread of 0.1 pips and a commission of 7 USD per standard lot, round trip. At about 10 USD a pip, that commission equals 0.7 pips, so the second account costs about 0.8 pips in total." },
        {
          t: "table",
          caption: "Illustrative numbers only; always use the broker's current figures",
          head: ["", "Standard account", "Raw account"],
          rows: [
            ["Spread (EUR/USD)", "1.2 pips", "0.1 pips"],
            ["Commission per lot, round trip", "0", "7 USD (= 0.7 pips)"],
            ["Total cost per standard lot", "about 12 USD", "about 8 USD"],
          ],
        },
        { t: "callout", tone: "note", title: "Use average, not best-case, spreads", text: "Quoted spreads are often the lowest seen in quiet conditions. Look for typical spreads, and remember they widen around news and at the daily rollover." },
        { t: "p", text: "On our broker pages, costs are shown side by side so that you can compare them on the same terms." },
      ],
    },
    {
      id: "platforms-execution",
      title: "Platforms and order execution",
      blocks: [
        { t: "p", text: "Most brokers offer one or more of the widely used platforms (MetaTrader 4 or 5, cTrader) or their own web and mobile app. Pick one you find easy to read and to use under pressure. Check that it has the order types and chart tools you need." },
        { t: "h", text: "Execution quality" },
        { t: "ul", items: ["Speed and slippage: how close the fill is to the price you clicked, in quiet and busy markets.", "Requotes and rejections: orders that are refused or re-priced.", "How the broker handles your order: some pass orders to liquidity providers (often called STP or ECN), others take the other side of the trade (market maker). The labels are used loosely in marketing, so look for the broker's own order execution policy."] },
        { t: "callout", tone: "tip", title: "Try before you pay", text: "Open a demo account first. It will show you the platform, the spreads and how orders are filled. Remember that a demo has no real emotions or slippage, so it proves less than it seems to." },
      ],
    },
    {
      id: "deposits-withdrawals",
      title: "Deposits, withdrawals and verification",
      blocks: [
        { t: "p", text: "Regulated brokers must verify who you are (KYC) before you can withdraw. Expect to upload photo ID and a proof of address. Doing this early avoids delays later." },
        {
          t: "ul",
          items: [
            "Methods: cards, bank transfer and e-wallets are common. Check which are available in your country, and the fees on each.",
            "Withdrawal rules: many brokers return money to the same method you deposited with.",
            "Processing time: ask how long it takes and whether there are limits or minimums.",
            "Currency: if your account currency differs from your bank's, you may pay conversion fees both ways.",
          ],
        },
        { t: "callout", tone: "tip", title: "Test the exit early", text: "Before you commit larger money, deposit a small amount and make a small withdrawal. How the broker handles it tells you a lot." },
      ],
    },
    {
      id: "bonuses",
      title: "How to read a bonus offer",
      blocks: [
        { t: "p", text: "Brokers use bonuses to attract new clients: a deposit match, a no-deposit credit, cashback or lot rebates. A bonus is only worth having if you understand the terms attached to it." },
        {
          t: "table",
          caption: "Questions to answer before you accept",
          head: ["Question", "Why it matters"],
          rows: [
            ["Who is eligible, and in which countries?", "Offers are often restricted by country or by the broker entity"],
            ["Is the bonus credit or real money?", "Credit often cannot be withdrawn, only traded with"],
            ["What volume must you trade?", "Many bonuses require a number of lots before the bonus or profits are released"],
            ["Can you withdraw profits made with the bonus?", "And is the bonus removed if you withdraw any of your own money?"],
            ["When does the offer expire?", "Both the sign-up window and the time to meet the conditions"],
            ["Does accepting it change your account?", "Some bonuses lock you into a specific account type, leverage or spreads"],
          ],
        },
        { t: "callout", tone: "note", title: "Regulation limits bonuses", text: "Brokers regulated in the EU and the UK generally cannot offer trading bonuses to retail clients, so most bonuses come from brokers regulated elsewhere. That is not automatically a bad sign, but weigh a bonus against regulation and trading costs, not instead of them." },
        { t: "p", text: "A good bonus on a poor broker is still a poor deal. Choose the broker first, and treat any bonus as a small extra." },
      ],
    },
  ],
  quiz: [
    {
      prompt: "What is the most reliable way to check a broker's licence?",
      options: ["Trust the badge on its homepage", "Search for the firm on the regulator's own website", "Ask the broker's sales team", "Check how many followers it has on social media"],
      answer: 1,
      explanation: "Badges and claims on a broker's site can be copied or false. The regulator's own register is the source to check.",
    },
    {
      prompt: "Account A: 1.2 pip spread, no commission. Account B: 0.1 pip spread plus 7 USD commission per standard lot (about 0.7 pips). Which is cheaper per trade?",
      options: ["A, by about 0.4 pips", "B, by about 0.4 pips", "They cost exactly the same", "It is impossible to tell"],
      answer: 1,
      explanation: "A costs 1.2 pips. B costs 0.1 + 0.7 = 0.8 pips. Always add commission to the spread.",
    },
    {
      prompt: "Why open a demo account before depositing?",
      options: ["To win real money", "To see the platform, spreads and order fills without risking money", "Brokers require it by law", "A demo always matches live execution"],
      answer: 1,
      explanation: "A demo lets you test the platform risk-free. It does not copy the emotions or the slippage of live trading.",
    },
    {
      prompt: "A stranger on social media offers to trade your account for guaranteed monthly returns. What should you do?",
      options: ["Accept if the returns look good", "Send a small amount first", "Refuse, because these are classic warning signs of a scam", "Ask for a photo ID"],
      answer: 2,
      explanation: "Guaranteed returns and third parties controlling your account are classic scam patterns. Do not deposit.",
    },
    {
      prompt: "Which term in a deposit bonus should you check first?",
      options: ["The colour of the banner", "The trading volume required before the bonus or profits can be withdrawn", "The number of other users", "The font in the terms"],
      answer: 1,
      explanation: "Volume requirements and withdrawal rules decide whether the bonus is worth anything to you.",
    },
  ],
};
