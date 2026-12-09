"""Real brokers and offers, loaded with import-brokers.bat (python -m app.scripts.import_brokers).

WHERE THIS COMES FROM
    Public broker review pages, read in October 2026 (fxadvisorpro.vercel.app and
    broker-info-website.vercel.app). Only facts were taken: regulators, minimum deposit, leverage,
    spreads, fees, platforms, deposit methods. The wording is original.

ADDED 2 NOVEMBER 2026 (Vida Markets, BisMarkets, Xellion, GTC FX)
    Read from each broker's OWN website (accounts, trading conditions, fees, FAQ, legal pages), with review sites
    (Traders Union, FastBull, WikiFX, Investing.com, Trustpilot) used only for what the broker's pages do not say
    and always named as such in the red flags. Where a broker's own pages contradict each other the figure says so.

WHAT IS DELIBERATELY LEFT OUT
    * Ratings and scores. They are those sites' own opinions, not yours. Rating stays empty until
      you score a broker yourself in /admin/brokers.
    * Their referral ("Apply") links and logos. Those belong to them. Add your own link in
      /admin/brokers; until you do, an Apply click goes to the broker's own website.
    * Partner flags: nobody is marked as your partner until you say so.

PLEASE CHECK BEFORE YOU PROMOTE
    The figures were not checked against the brokers' own sites or the regulators' registers, and the
    sources disagree with each other in places (for example leverage). Treat every number as "reported"
    until you have confirmed it, then set the reviewed date in the admin screen.

CONVENTION
    spread_eurusd_pips is the STANDARD (no-commission) account's typical EUR/USD spread, so the table
    compares like with like. Raw/ECN account spreads are described in the commission text instead.
"""
from __future__ import annotations

from datetime import date

CHECK = "Check with broker"
NONE_REPORTED = "None reported"
NEW_DATA_NOTE = (
    "Figures were read from the broker's own website and review pages on 2 November 2026 and have not been checked "
    "against the regulators' registers. Confirm them before you rely on them."
)
DATA_NOTE = (
    "Figures come from public review pages (August to October 2026) and have not been checked against "
    "the broker's own site or the regulators' registers. Confirm them before you rely on them."
)


def _faq(name: str, platforms: str, check: str) -> list[dict]:
    """Extra Q&As. The review page already writes minimum deposit, regulation, leverage and spread
    answers from the broker's fields, so these two cover what that template does not."""
    return [
        {"question": f"Which trading platforms does {name} support?", "answer": platforms},
        {
            "question": f"What should I check before opening an account with {name}?",
            "answer": check,
        },
    ]


BROKERS: list[dict] = [
    {
        "slug": "acy-securities",
        "name": "ACY Securities",
        "website_url": "https://www.acy.com",
        "sort_order": 10,
        "tagline": "Australian broker with Basic, Standard and ProZero accounts, MT4 and MT5, and a 10% credit bonus (terms apply).",
        "headquarters": "Australia",
        "regulators": ["ASIC (Australia)", "FSCA (South Africa)"],
        "min_deposit_usd": 50,
        "max_leverage": "Up to 1:500 (1:30 for ASIC clients)",
        "spread_eurusd_pips": 1.0,
        "commission": "Basic and Standard: none. ProZero: $3 per lot per side (spreads from 0.0 pips)",
        "deposit_fee": "None stated by the broker",
        "withdrawal_fee": "Five free per month, then $25 each (reported)",
        "inactivity_fee": NONE_REPORTED,
        "withdrawal_speed": "Described as slow, no timeframe given",
        "welcome_bonus": "10% credit up to $5,000 (min. deposit $200, until 31 Dec 2026)",
        "platforms": ["MT4", "MT5", "LogixTrader", "ACY Trading Platform"],
        "instruments": ["Forex", "Commodities", "Indices", "Shares", "ETFs", "Crypto CFDs"],
        "deposit_methods": ["Bank wire", "Card", "Skrill", "Neteller", "USDT", "PayID (Australia only)"],
        "summary": (
            "ACY Securities is an Australian broker with three account tiers (Basic from $50, Standard from $100, "
            "ProZero from $200), ECN-style pricing and more than 2,200 markets. ProZero quotes EUR/USD from 0.0 pips and "
            "charges $3 per lot per side. Clients are served by different company entities depending on where they live, "
            "so the protection you get depends on the entity behind your account. " + DATA_NOTE
        ),
        "verdict": (
            "May suit traders who want raw-spread pricing and a long list of markets. Withdrawal speed and overnight "
            "swap costs are the points reviewers raise most, so check both before you fund an account."
        ),
        "pros": [
            "ProZero spreads from 0.0 pips",
            "Three account tiers, the lowest from $50",
            "2,200+ markets across forex, indices, shares and crypto CFDs",
            "About 30 ms average execution reported",
            "Capitalise.ai integration for rule-based automation",
        ],
        "cons": [
            "Withdrawals described as slow, with repeated document requests reported",
            "High overnight swap costs reported",
            "Slippage reported around news releases",
            "Withdrawal fee after the first five each month (reported)",
        ],
        "red_flags": [
            "Reported on regulator warning lists (France AMF, Spain CNMV, Malaysia SC, Ukraine NSSMC) for offering services across borders without authorisation. Check each regulator's own list.",
            "Clients of the offshore ACY Capital entity may not get the retail protections that ASIC rules give. Check which entity your account is with.",
        ],
        "faq": _faq(
            "ACY Securities",
            "MT4, MT5, LogixTrader and ACY's own trading platform.",
            "Which company entity your account is with. Clients of the offshore entity may not get the retail protections that ASIC rules give, and some European regulators list ACY on warning lists. Also compare the bonus terms before you accept it.",
        ),
    },
    {
        "slug": "avatrade",
        "name": "AvaTrade",
        "website_url": "https://www.avatrade.com",
        "sort_order": 20,
        "tagline": "Market-maker broker known for fixed spreads, a long list of regulators and a copy-trading community.",
        "founded_year": 2006,
        "regulators": [
            "CBI (Ireland)",
            "ASIC (Australia)",
            "FSCA (South Africa)",
            "FFAJ (Japan)",
            "FSRA (UAE)",
            "BVIFSC (British Virgin Islands)",
        ],
        "min_deposit_usd": 100,
        "max_leverage": "Up to 1:400",
        "spread_eurusd_pips": 0.9,
        "commission": "None. The cost is built into the fixed spread",
        "deposit_fee": CHECK,
        "withdrawal_fee": CHECK,
        "inactivity_fee": "$50 per quarter after 3 months idle; $100 yearly fee after 12 months (reported)",
        "withdrawal_speed": CHECK,
        "welcome_bonus": "Refer a friend (up to $250) and VIP interest; no welcome bonus listed",
        "platforms": ["MT4", "MT5", "AvaTradeGO", "WebTrader", "AvaOptions"],
        "instruments": ["Forex"],
        "deposit_methods": ["Bank transfer", "Visa", "Mastercard", "WebMoney", "Skrill", "Neteller"],
        "summary": (
            "AvaTrade, founded in 2006, executes trades through a dealing desk and quotes fixed spreads (about 0.9 pips on "
            "EUR/USD in normal conditions) with no separate commission. It is licensed in several jurisdictions, though it "
            "does not hold FCA or CySEC authorisation. It also offers a copy-trading community called AvaSocial. " + DATA_NOTE
        ),
        "verdict": (
            "May suit traders who prefer predictable fixed spreads over raw pricing. The inactivity fee is high, so it is "
            "a poor fit if you trade rarely."
        ),
        "pros": [
            "Fixed spreads make costs predictable in normal markets",
            "Licences from several regulators, including Ireland and Australia",
            "Copy trading through AvaSocial",
            "Five platforms including a proprietary app",
        ],
        "cons": [
            "$50 per quarter inactivity fee plus a yearly admin fee",
            "Fixed spreads can widen in volatile markets or around data releases",
            "No FCA or CySEC licence",
        ],
        "red_flags": [
            "A third-party review site reports investor alerts from Canadian provincial regulators about offering derivatives to Canadian residents without local registration. Check those regulators' own warning lists.",
        ],
        "faq": _faq(
            "AvaTrade",
            "MT4, MT5, AvaTradeGO, WebTrader and AvaOptions.",
            "The inactivity fee ($50 per quarter after three months idle, plus a yearly fee after twelve) and whether your country's regulator has issued an alert about the broker.",
        ),
    },
    {
        "slug": "blackbull-markets",
        "name": "BlackBull Markets",
        "website_url": "https://blackbull.com",
        "sort_order": 30,
        "tagline": "New Zealand ECN broker with raw-style Prime accounts and four platforms, including cTrader and TradingView.",
        "headquarters": "Auckland, New Zealand",
        "regulators": ["FMA (New Zealand)", "FSA (Seychelles, offshore)"],
        "min_deposit_usd": 0,
        "max_leverage": "Up to 1:500",
        "spread_eurusd_pips": 0.8,
        "commission": "Prime: $6 per lot round trip (spreads from 0.1 pips). Standard: not stated",
        "deposit_fee": CHECK,
        "withdrawal_fee": "Flat $5 per withdrawal (reported)",
        "inactivity_fee": NONE_REPORTED,
        "withdrawal_speed": CHECK,
        "welcome_bonus": "Free TradingView plan for 1/5/10 lots a month; refer a friend up to $250",
        "platforms": ["MT4", "MT5", "cTrader", "TradingView"],
        "instruments": ["Forex"],
        "deposit_methods": ["Bank wire", "Visa", "Mastercard", "Skrill", "Neteller", "Crypto"],
        "summary": (
            "BlackBull Markets is a New Zealand broker with true-ECN execution and two account types: Prime (EUR/USD from "
            "about 0.1 pips plus a $6 round-trip commission) and Standard (from about 0.8 pips). Islamic accounts are "
            "available on request. Clients outside New Zealand are typically served by the Seychelles entity. " + DATA_NOTE
        ),
        "verdict": (
            "May suit active traders who want raw spreads and cTrader or TradingView. The flat $5 withdrawal fee weighs "
            "on small accounts, and there is no FCA or ASIC licence."
        ),
        "pros": [
            "True ECN execution with no dealing desk",
            "Prime spreads from 0.1 pips",
            "Platforms include cTrader and TradingView",
            "Live webchat support",
        ],
        "cons": [
            "Flat $5 fee on every withdrawal, which weighs on small accounts",
            "No FCA or ASIC licence",
            "Offshore (FSA) clients may lack a compensation fund and leverage caps",
        ],
        "red_flags": [],
        "faq": _faq(
            "BlackBull Markets",
            "MT4, MT5, cTrader and TradingView.",
            "The flat $5 withdrawal fee, and whether you would be on the New Zealand (FMA) entity or the Seychelles one, which offers fewer protections.",
        ),
    },
    {
        "slug": "blueberry-markets",
        "name": "Blueberry Markets",
        "website_url": "https://blueberrymarkets.com",
        "sort_order": 40,
        "tagline": "Australian-founded ECN-style broker with Direct and Standard accounts on MT4 and MT5, praised mainly for support.",
        "headquarters": "Australia",
        "regulators": ["ASIC (Australia)", "VFSC (Vanuatu, offshore)", "SCB (Bahamas, offshore)"],
        "min_deposit_usd": 100,
        "max_leverage": "Up to 1:500",
        "spread_eurusd_pips": 1.0,
        "commission": "Direct: $7 per lot round trip (spreads from 0.0 pips). Standard: not stated",
        "deposit_fee": CHECK,
        "withdrawal_fee": "No punitive markup reported",
        "inactivity_fee": NONE_REPORTED,
        "withdrawal_speed": "Described as rapid in reviews, no timeframe given",
        "welcome_bonus": "20% trade credit up to $2,000; first trade covered up to $300",
        "platforms": ["MT4", "MT5"],
        "instruments": ["Forex"],
        "deposit_methods": ["Bank wire", "Card", "Crypto", "Regional e-wallets"],
        "summary": (
            "Blueberry Markets is an Australian-founded broker offering a Direct account (EUR/USD from 0.0 pips plus $7 per "
            "lot round trip) and a Standard account (about 1.0 pip). Execution is ECN/STP style. Islamic accounts are "
            "available in some regions. " + DATA_NOTE
        ),
        "verdict": (
            "May suit traders who value responsive support and are happy with MT4 or MT5. If you need cTrader or "
            "TradingView, look elsewhere."
        ),
        "pros": [
            "Spreads from 0.0 pips on the Direct account",
            "Customer support is the most-praised feature in reviews",
            "No hidden inactivity or punitive withdrawal fees reported",
        ],
        "cons": [
            "No cTrader or TradingView",
            "Spreads can widen in the Asian session",
            "Offshore (VFSC) clients have limited statutory protection",
        ],
        "red_flags": [],
        "faq": _faq(
            "Blueberry Markets",
            "MT4 and MT5. cTrader and TradingView are not offered.",
            "Which entity covers your account (ASIC or an offshore one) and the spread widening reported in the Asian session.",
        ),
    },
    {
        "slug": "exness",
        "name": "Exness",
        "website_url": "https://www.exness.com",
        "sort_order": 50,
        "tagline": "Large multi-regulated broker with very low minimum deposits, automated withdrawals and four account types.",
        "regulators": [
            "FCA (United Kingdom)",
            "CySEC (Cyprus)",
            "FSCA (South Africa)",
            "FSC (Mauritius)",
            "FSA (Seychelles)",
        ],
        "min_deposit_usd": 10,
        "max_leverage": "Unlimited on some offshore accounts (conditions)",
        "spread_eurusd_pips": 1.0,
        "commission": "Standard and Cent: none. Zero: from $0.20 per side. Raw: from $3.50 per lot per side",
        "deposit_fee": "Mostly absorbed by the broker (reported)",
        "withdrawal_fee": "Mostly absorbed by the broker (reported)",
        "inactivity_fee": NONE_REPORTED,
        "withdrawal_speed": "Automated and often near-instant, including weekends (reported)",
        "welcome_bonus": "None listed",
        "platforms": ["MT4", "MT5", "Exness Trade app"],
        "instruments": ["Forex"],
        "deposit_methods": ["Bank transfer", "Card", "Perfect Money", "Neteller", "Skrill", "USDT (TRC20/ERC20)"],
        "summary": (
            "Exness offers Standard and Cent accounts with market-maker execution, and Zero and Raw accounts with ECN-style "
            "routing. Standard EUR/USD spreads start around 1.0 pip; Zero and Raw start from 0.0 pips with a commission. "
            "Minimum deposits run from about $1 to $10 depending on the account. Very high leverage is offered only on "
            "qualifying offshore accounts. " + DATA_NOTE
        ),
        "verdict": (
            "May suit traders who want a tiny starting deposit and fast withdrawals. Treat the very high leverage with "
            "caution, because it raises the risk of rapid stop-outs."
        ),
        "pros": [
            "Minimum deposit from about $1 to $10 depending on account",
            "Automated withdrawals, including at weekends",
            "Local and crypto funding options",
            "Four account types to choose from",
        ],
        "cons": [
            "Stop-out can be aggressive on over-leveraged accounts",
            "Spreads widen around major news",
            "Slippage during low-liquidity rollover periods",
        ],
        "red_flags": [
            "Conservative regulators have criticised very high leverage because it raises the risk of fast liquidation. Unlimited leverage applies only to qualifying offshore accounts.",
        ],
        "faq": _faq(
            "Exness",
            "MT4, MT5 and the Exness Trade mobile app.",
            "Which entity and leverage cap apply in your country, and the account type you choose, because minimum deposits, spreads and commissions differ between Standard, Cent, Zero and Raw.",
        ),
    },
    {
        "slug": "fxtm",
        "name": "FXTM",
        "website_url": "https://www.forextime.com",
        "sort_order": 60,
        "tagline": "UK- and Cyprus-regulated broker with low-entry accounts and many webinars; client feedback on cost is mixed.",
        "founded_year": 2011,
        "regulators": ["FCA (United Kingdom)", "CySEC (Cyprus)", "FSCA (South Africa)", "FSC (Mauritius)"],
        "min_deposit_usd": 10,
        "max_leverage": "Up to 1:2000",
        "spread_eurusd_pips": 1.5,
        "commission": "Advantage: about $4 to $7 per lot round trip (varies). Other accounts: not stated",
        "deposit_fee": CHECK,
        "withdrawal_fee": "Percentage fee on some e-wallet withdrawals (rate not stated)",
        "inactivity_fee": "$10 per month after a dormancy period",
        "withdrawal_speed": CHECK,
        "welcome_bonus": "Deposit bonus up to $500 cash; welcome credit up to $500 (new clients)",
        "platforms": ["MT4", "MT5", "FXTM app"],
        "instruments": ["Forex"],
        "deposit_methods": ["Skrill", "Neteller", "Crypto", "Bank wire"],
        "summary": (
            "FXTM, launched in 2011, offers Advantage (EUR/USD from 0.0 pips plus commission), Micro and Advantage Plus "
            "accounts (from about 1.5 pips). Minimum deposits start around $10. It holds FCA and CySEC licences alongside "
            "offshore ones, and Islamic accounts are offered. " + DATA_NOTE
        ),
        "verdict": (
            "May suit beginners who value webinars and a small starting deposit. Compare the withdrawal and inactivity "
            "fees with other brokers first."
        ),
        "pros": [
            "Low entry through Micro accounts",
            "Regular educational webinars",
            "Localised customer support",
            "Islamic accounts offered",
        ],
        "cons": [
            "Percentage fee on some e-wallet withdrawals",
            "$10 monthly inactivity fee",
            "Limited range of instruments reported",
            "Some clients report wide standard spreads and persistent sales calls from account managers",
        ],
        "red_flags": [
            "Trustpilot score reported at about 2.7 out of 5 from 1,000+ reviews. Read recent reviews before you deposit.",
        ],
        "faq": _faq(
            "FXTM",
            "MT4, MT5 and the FXTM app.",
            "The percentage fee on some e-wallet withdrawals and the $10 monthly inactivity fee, and read recent client reviews.",
        ),
    },
    {
        "slug": "ic-markets",
        "name": "IC Markets",
        "website_url": "https://www.icmarkets.com",
        "sort_order": 70,
        "tagline": "Large ECN broker with raw spreads from 0.02 pips, four platforms and no inactivity fee reported.",
        "regulators": ["ASIC (Australia)", "CySEC (Cyprus)", "FSA (Seychelles, offshore)", "SCB (Bahamas, offshore)"],
        "min_deposit_usd": 200,
        "max_leverage": "Varies by entity; check broker",
        "spread_eurusd_pips": 0.82,
        "commission": "Raw: $3.50 per lot per side ($7 round trip), spreads around 0.02 pips. Standard: none",
        "deposit_fee": CHECK,
        "withdrawal_fee": "No broker markup reported",
        "inactivity_fee": NONE_REPORTED,
        "withdrawal_speed": "Compliance checks about 24 working hours (reported)",
        "welcome_bonus": "100% on the first deposit, 50% after, up to $25,000 (IC Markets Global)",
        "platforms": ["MT4", "MT5", "cTrader", "TradingView"],
        "instruments": ["Forex"],
        "deposit_methods": ["Bank wire", "Card", "Skrill", "Neteller", "Crypto"],
        "summary": (
            "IC Markets offers Raw Spread (EUR/USD around 0.02 pips plus $3.50 per lot per side) and Standard (around "
            "0.82 pips, no commission) accounts with ECN/STP execution and liquidity from about 25 providers. Offshore "
            "clients are contracted through the Seychelles entity. Leverage figures differ between sources and depend on "
            "the entity, so confirm the limit that applies to you. " + DATA_NOTE
        ),
        "verdict": (
            "May suit cost-sensitive active traders. Expect strict identity checks, and note that offshore clients rely on "
            "the broker's own negative-balance protection."
        ),
        "pros": [
            "Raw account averages about 0.02 pips on EUR/USD",
            "Four platforms: MT4, MT5, cTrader and TradingView",
            "Low-latency data-centre connectivity",
            "Swap-free accounts for eligible clients",
            "No non-trading fees reported",
        ],
        "cons": [
            "Strict KYC with slow document checks reported",
            "No clients from the US, Canada or Japan",
            "Offshore clients rely on internal negative-balance protection rather than an investor compensation scheme",
        ],
        "red_flags": [],
        "faq": _faq(
            "IC Markets",
            "MT4, MT5, cTrader and TradingView.",
            "Which entity you are contracted with, because leverage and protections differ between the regulated and offshore entities, and expect strict identity checks.",
        ),
    },
    {
        "slug": "mh-markets",
        "name": "MH Markets",
        "website_url": "https://mhmarkets.com",
        "sort_order": 80,
        "tagline": "Mauritius-licensed broker with Standard, Prime and ECN accounts from $50; reviewers raise withdrawal complaints.",
        "headquarters": "Port Louis, Mauritius (registered office)",
        "regulators": ["FSC (Mauritius, offshore)"],
        "min_deposit_usd": 50,
        "max_leverage": "Up to 1:2000 (sources differ)",
        "spread_eurusd_pips": 0.8,
        "commission": "Standard and Prime: none. ECN: charged, rate not published",
        "deposit_fee": "None stated",
        "withdrawal_fee": "Sources conflict; check broker",
        "inactivity_fee": "Not mentioned",
        "withdrawal_speed": "Same day before the 16:00 (GMT+2) cut-off; wires 3 to 5 working days",
        "welcome_bonus": "Live trading contest to 30 Oct 2026 (the 10% bonus ended 30 Sep 2026)",
        "platforms": ["MT4", "MT5", "WebTrader", "Social Trading"],
        "instruments": ["Forex", "Indices", "Stocks", "Commodities", "Metals", "Futures"],
        "deposit_methods": [
            "Bank wire",
            "Card",
            "Local bank transfer",
            "QR payments",
            "E-wallets (by region)",
            "Crypto (by region)",
        ],
        "summary": (
            "MH Markets offers Standard (from $50, EUR/USD from about 0.8 pips), Prime (from $100, about 0.5 pips) and ECN "
            "(from $1,000, from 0.0 pips plus commission) accounts. The broker's own page lists a Mauritius FSC licence; "
            "other licences are cited only by third-party sites. " + DATA_NOTE
        ),
        "verdict": (
            "A low entry point, but the thin regulatory footprint and the withdrawal complaints reviewers report call for "
            "extra care. Test with a small deposit and a small withdrawal first."
        ),
        "pros": [
            "Standard account from $50 with three account tiers",
            "ECN spreads from 0.0 pips",
            "MT4, MT5 and a web platform",
            "Publishes its Mauritius licence number",
        ],
        "cons": [
            "Low Trustpilot score with withdrawal complaints reported (unverified)",
            "ECN commission is not published",
            "Only the Mauritius licence appears on the broker's own page",
            "Terms differ between sources (leverage, fees, cut-off times)",
        ],
        "red_flags": [
            "Trustpilot rating reported at about 2.6 out of 5 from a small number of reviews, mostly complaints about blocked withdrawals and closed accounts. These are unverified, so read recent reviews yourself.",
            "Licences in other countries are cited by third-party sites but are not shown on the broker's own page. Confirm which entity your account is with and check that regulator's register.",
            "Clients from the US and from high-risk or sanctioned jurisdictions are not accepted.",
        ],
        "faq": _faq(
            "MH Markets",
            "MT4, MT5, a web trader and social trading.",
            "Which entity holds your account, since only the Mauritius licence appears on the broker's own page. Start with a small deposit and test a small withdrawal early.",
        ),
    },
    {
        "slug": "multibank-group",
        "name": "MultiBank Group",
        "website_url": "https://multibankfx.com",
        "sort_order": 90,
        "tagline": "Dubai-headquartered group with many regulated entities and Standard, Pro and ECN accounts; your protection depends on the entity.",
        "headquarters": "Dubai (head office)",
        "regulators": [
            "ASIC (Australia)",
            "CySEC (Cyprus)",
            "BaFin (Germany)",
            "MAS (Singapore)",
            "CMA (UAE)",
            "FSC (British Virgin Islands, offshore)",
            "CIMA (Cayman Islands, offshore)",
            "VFSC (Vanuatu, offshore)",
        ],
        "min_deposit_usd": 50,
        "max_leverage": "Up to 1:1000 offshore; 1:30 for ASIC/EU retail",
        "spread_eurusd_pips": 1.5,
        "commission": "Standard and Pro: none. ECN: not published (reviewers report about $3 to $7 per lot)",
        "deposit_fee": "None charged by the broker (reported)",
        "withdrawal_fee": "None charged by the broker (reported)",
        "inactivity_fee": "$60 per month after 90 days without trading",
        "withdrawal_speed": "Bank transfers 1 to 3 business days; delays reported",
        "welcome_bonus": "25% deposit bonus up to $40,000 and forex/metals cashback",
        "platforms": ["MT4", "MT5", "MB Trader", "Social Trading"],
        "instruments": ["Forex", "Metals", "Shares", "Indices", "Commodities", "Cryptocurrencies"],
        "deposit_methods": [
            "Card",
            "Local online payments",
            "Bank or wire transfer",
            "SEPA",
            "Crypto (BTC, USDT)",
            "E-wallets (Neteller, Skrill)",
        ],
        "summary": (
            "MultiBank Group is a group of separate legal entities, each with its own regulator, so the rules and protections "
            "that apply to you depend on the entity named in your account agreement. Accounts are Standard (from $50), Pro "
            "(from $1,000) and ECN (from $10,000). Many reviewers also mention complaints about withdrawals. " + DATA_NOTE
        ),
        "verdict": (
            "Check carefully which entity you would be dealing with. The strongest protections attach to the ASIC, CySEC, "
            "BaFin and MAS entities, not to the offshore ones."
        ),
        "pros": [
            "Regulated entities include ASIC, CySEC, BaFin and MAS",
            "Standard account from $50",
            "Swap-free accounts available",
            "Social trading and several funding routes",
        ],
        "cons": [
            "$60 monthly inactivity fee",
            "High minimums for Pro ($1,000) and ECN ($10,000)",
            "Much of the business runs through offshore entities",
            "Withdrawal complaints reported",
        ],
        "red_flags": [
            "A third-party review site gives the group a very low safety score and lists complaints, and flags some licences as revoked or unverified. Check every licence on the regulator's own register.",
            "Regulator warnings are reported, including from the DFSA (2021 and 2022) and a BaFin warning about a look-alike website (March 2026).",
            "Protection depends on the entity: offshore entities offer less than clients of the ASIC or CySEC entities receive.",
        ],
        "faq": _faq(
            "MultiBank Group",
            "MT4, MT5, the MB Trader web platform and social trading.",
            "The entity named in your account agreement. Each entity has its own regulator and protections, and offshore entities give less than the ASIC, CySEC, BaFin or MAS ones.",
        ),
    },
    {
        "slug": "pepperstone",
        "name": "Pepperstone",
        "website_url": "https://pepperstone.com",
        "sort_order": 100,
        "tagline": "Australian-founded ECN broker with six regulators, Razor and Standard accounts and four platforms; no crypto deposits.",
        "headquarters": "Melbourne, Australia",
        "regulators": [
            "ASIC (Australia)",
            "FCA (United Kingdom)",
            "BaFin (Germany)",
            "CySEC (Cyprus)",
            "DFSA (Dubai)",
            "SCB (Bahamas, offshore)",
        ],
        "min_deposit_usd": 0,
        "max_leverage": "Up to 1:500",
        "spread_eurusd_pips": 1.0,
        "commission": "Razor: $3.50 per lot per side (spreads 0.0 to 0.1 pips). Standard: not stated",
        "deposit_fee": CHECK,
        "withdrawal_fee": "No broker markup; bank fees may apply to international wires",
        "inactivity_fee": NONE_REPORTED,
        "withdrawal_speed": "1 to 3 business days for international wires; occasional AML delays",
        "welcome_bonus": "Refer a friend and Active Trader commission discounts; no deposit bonus",
        "platforms": ["MT4", "MT5", "cTrader", "TradingView"],
        "instruments": ["Forex"],
        "deposit_methods": ["Visa", "Mastercard", "Bank wire", "PayPal", "Skrill", "Neteller"],
        "summary": (
            "Pepperstone offers a Razor account (EUR/USD 0.0 to 0.1 pips plus $3.50 per lot per side) and a Standard account "
            "(about 1.0 pip), with ECN/STP execution and liquidity from several tier-1 providers. It is regulated in "
            "Australia, the UK, Germany, Cyprus and Dubai; clients served by the Bahamas entity do not get European "
            "compensation schemes. Cryptocurrency deposits are not supported. " + DATA_NOTE
        ),
        "verdict": (
            "May suit experienced traders who want raw pricing and a choice of four platforms. Beginners may find the "
            "setup less guided."
        ),
        "pros": [
            "Regulated by ASIC, the FCA, BaFin, CySEC and the DFSA",
            "Razor spreads from 0.0 to 0.1 pips on EUR/USD",
            "Four platforms including cTrader and TradingView",
            "No inactivity fee reported",
            "$0 minimum deposit listed",
        ],
        "cons": [
            "Steeper learning curve for beginners",
            "Occasional withdrawal delays during AML checks",
            "No cryptocurrency deposits",
            "Offshore (SCB) clients lack European compensation schemes",
        ],
        "red_flags": [],
        "faq": _faq(
            "Pepperstone",
            "MT4, MT5, cTrader and TradingView.",
            "Whether you are served by a regulated entity or the Bahamas one, which has no European compensation scheme, and that cryptocurrency deposits are not supported.",
        ),
    },
    {
        "slug": "primexbt",
        "name": "PrimeXBT",
        "website_url": "https://primexbt.com",
        "sort_order": 110,
        "tagline": "Crypto-led platform with forex and CFDs on offshore licences and no tier-1 regulator; reviewers report account disputes.",
        "regulators": [
            "FSCA (South Africa)",
            "FSA (Seychelles)",
            "FSC (Mauritius)",
            "CNAD (El Salvador, no CFDs)",
        ],
        "min_deposit_usd": 0,
        "max_leverage": "Up to 1:1000 (higher on some accounts)",
        "spread_eurusd_pips": None,
        "commission": "None on CFDs (MT5 Pro spreads from 0.1 pips). Crypto futures: maker/taker fees",
        "deposit_fee": "None charged by PrimeXBT (processor fees may apply)",
        "withdrawal_fee": "None charged by PrimeXBT (one review site lists up to 1%)",
        "inactivity_fee": "Not stated",
        "withdrawal_speed": "Crypto usually within a day; fiat wires slower",
        "welcome_bonus": "Rewards Center tasks (up to $2,450), volume rewards and weekly contests",
        "platforms": ["PXTrader 2.0", "MT5", "Mobile app"],
        "instruments": ["Crypto futures", "Forex CFDs", "Index CFDs", "Stock CFDs", "Spot crypto"],
        "deposit_methods": ["Crypto (BTC, ETH, USDT)", "Visa", "Mastercard", "SWIFT wire", "Skrill", "Neteller", "Volet"],
        "summary": (
            "PrimeXBT combines crypto futures, spot crypto and CFDs on forex, indices and stocks on its own PXTrader platform "
            "and on MT5. It is licensed through offshore entities in South Africa, Seychelles and Mauritius, and is not "
            "regulated by the FCA, ASIC or CySEC. It is a member of The Financial Commission, whose dispute cover is capped "
            "(about EUR 20,000 per case). " + DATA_NOTE
        ),
        "verdict": (
            "A higher-risk choice. Without a tier-1 regulator, your protection depends on the broker's own policies, so "
            "keep deposits small and read the complaint history first."
        ),
        "pros": [
            "Crypto futures, CFDs and spot trading on one platform",
            "No PrimeXBT deposit or withdrawal fees",
            "Negative-balance protection advertised",
            "Member of The Financial Commission",
        ],
        "cons": [
            "No tier-1 regulator (not the FCA, ASIC or CySEC)",
            "Not available in the US, Canada, UK/EEA, Japan and other markets",
            "Cancelled profits and account restrictions reported (the broker disputes some of these)",
            "Trustpilot rating suspended",
        ],
        "red_flags": [
            "A third-party review site rates it high risk and reports unresolved complaints, including cancelled profits and blocked accounts after verification. PrimeXBT disputes some of these claims.",
            "Look-alike websites impersonate the broker. Only use links from its official site.",
            "Independent spread tests on stock CFDs and Bitcoin reportedly found spreads wider than advertised.",
        ],
        "faq": _faq(
            "PrimeXBT",
            "PXTrader 2.0, MT5 and a mobile app.",
            "That you are on the official website (look-alike sites exist), the restrictions for your country, and the complaint history around cancelled profits and account restrictions.",
        ),
    },
    {
        "slug": "xm",
        "name": "XM",
        "website_url": "https://www.xm.com",
        "sort_order": 120,
        "tagline": "Long-running market-maker broker with accounts from $5, plenty of education and mixed Trustpilot feedback.",
        "founded_year": 2009,
        "regulators": [
            "CySEC (Cyprus)",
            "DFSA (UAE)",
            "FSCA (South Africa)",
            "FSC (Belize, offshore)",
            "FSA (Seychelles, offshore)",
        ],
        "min_deposit_usd": 5,
        "max_leverage": "Up to 1:1000",
        "spread_eurusd_pips": 1.6,
        "commission": "Micro, Standard and Ultra Low: none. Zero: $3.50 per lot per side",
        "deposit_fee": "Mostly absorbed by XM (reported)",
        "withdrawal_fee": "Mostly absorbed by XM (reported)",
        "inactivity_fee": "$15 after 90 days idle, then $5 per month",
        "withdrawal_speed": "Delays reported with some local payment processors",
        "welcome_bonus": "Deposit bonus (size depends on your region); refer a friend",
        "platforms": ["MT4", "MT5", "XM app"],
        "instruments": ["Forex"],
        "deposit_methods": ["Card", "Neteller", "Skrill", "Bank wire", "Local options"],
        "summary": (
            "XM, founded in 2009, is a market-maker broker with Micro, Standard, Ultra Low and Zero accounts. Standard and "
            "Micro quote EUR/USD from about 1.6 pips, Ultra Low from about 0.8 pips, and Zero adds a $3.50 per lot per side "
            "commission. Islamic accounts are available. " + DATA_NOTE
        ),
        "verdict": (
            "May suit beginners who want a very small starting deposit and good learning material. Mind the inactivity "
            "fee and check recent withdrawal feedback for your payment method."
        ),
        "pros": [
            "Minimum deposit from $5",
            "Rich educational material",
            "Leverage reported to stay steady around high-impact news",
            "Four account types including Zero",
        ],
        "cons": [
            "Inactivity fees after 90 days",
            "Spreads widen in volatile markets",
            "Withdrawal delays with some local processors reported",
            "Requotes on Standard accounts reported",
        ],
        "red_flags": [
            "A third-party review site reports a Philippine SEC advisory saying XM operated an unregistered platform there.",
            "CySEC is reported to have issued minor censures for compliance lapses.",
            "Offshore entities offer negative-balance protection but no statutory compensation fund.",
        ],
        "faq": _faq(
            "XM",
            "MT4, MT5 and the XM app.",
            "The inactivity fee ($15 after 90 days idle, then $5 a month) and recent withdrawal feedback for the payment method you plan to use.",
        ),
    },
    # ---------------------------------------------------------------- added 2 Nov 2026
    # Vida Markets, BisMarkets, Xellion and GTC FX. Read from each broker's OWN website on 2 Nov 2026 (plus the review
    # pages named in each summary). They have not been checked against the regulators' registers.
    {
        "slug": "vida-markets",
        "name": "Vida Markets",
        "website_url": "https://vidamarkets.com",
        "sort_order": 130,
        "tagline": "CFD broker registered in Anguilla; its only licence (FSCA, South Africa) belongs to a separate South African entity. STP and Raw accounts from $30.",
        "founded_year": 2020,
        "headquarters": "The Valley, Anguilla (registered office)",
        "regulators": ["FSCA (South Africa), licence 42734, South African entity only"],
        "min_deposit_usd": 30,
        "max_leverage": "Up to 1:1000 (some pages say 1:500)",
        "spread_eurusd_pips": 1.2,
        "commission": "STP: none. Raw/ECN: charged per lot; Vida's own pages give anything from $3.50 to $7 per side",
        "deposit_fee": "None charged by Vida (banks may charge their own)",
        "withdrawal_fee": "None stated by Vida (third-party fees may apply)",
        "inactivity_fee": "Possible monthly fee on dormant accounts; amount not stated",
        "withdrawal_speed": "Cards and e-wallets about 24 hours; bank wires up to 3 business days (ID check first)",
        "welcome_bonus": "20% credit up to $10,000 until 31 Dec 2026 (min. deposit $50; $2,000 to $3,000 through our link)",
        "platforms": ["MT4", "MT5", "VM Social (copy trading)", "PAMM", "WebTrader"],
        "instruments": ["Forex", "Indices", "Commodities", "Metals", "Crypto CFDs"],
        "deposit_methods": [
            "Visa and Mastercard",
            "Bank wire",
            "Skrill and Neteller",
            "Crypto",
            "Local payment providers (by region)",
        ],
        "summary": (
            "Vida Markets offers a Standard STP account (from $30, EUR/USD from about 1.2 pips, no commission) and a Raw/ECN "
            "account (from $30 on its own account page, spreads from 0.0 pips plus a per-lot commission) on MT4 and MT5, with "
            "swap-free Islamic accounts and VM Social copy trading. The service is marketed by Vida Markets Limited (Anguilla), "
            "whose footer says its website services are non-regulated; the FSCA licence (number 42734) is held by Vida Global "
            "Markets (PTY) Ltd in South Africa. " + NEW_DATA_NOTE
        ),
        "verdict": (
            "A low entry point and a public 20% credit bonus, but the entity that markets the service is unregulated and the "
            "only licence sits with a different company. Confirm which entity your account is with and test a small "
            "withdrawal early."
        ),
        "pros": [
            "Accounts from $30, including Raw and swap-free options",
            "MT4, MT5 and VM Social copy trading",
            "No deposit or withdrawal fee charged by Vida",
            "A public 20% credit bonus up to $10,000 (to 31 Dec 2026) with no trading-volume requirement",
        ],
        "cons": [
            "The Anguilla entity that markets the service is not regulated; the FSCA licence covers only the South African entity",
            "Vida's own pages disagree on minimum deposit, leverage and Raw commission",
            "Review sites report blocked accounts and withdrawal delays (unverified)",
            "A review site scores it very low (Traders Union: 1.92 out of 10)",
        ],
        "red_flags": [
            "Vida's footer says the services on its website are non-regulated. The FSCA licence belongs to Vida Global Markets (PTY) Ltd; ask in writing which company holds your account.",
            "A review site reports that a former Vanuatu dealer licence was revoked in 2023 and that its Financial Commission membership ended in December 2023. These are unverified.",
            "Users report accounts blocked for alleged multiple accounts, profits deducted for 'irresponsible trading' and slow withdrawals. These are unverified allegations.",
            "Not available to residents of the US and several other countries.",
        ],
        "faq": _faq(
            "Vida Markets",
            "MT4, MT5, VM Social copy trading and PAMM.",
            "Which Vida company holds your account (only the South African entity has a licence), the minimum deposit and commission for your account type (the pages disagree), and a small test withdrawal.",
        ),
    },
    {
        "slug": "bismarkets",
        "name": "BisMarkets",
        "website_url": "https://bismarkets.com",
        "sort_order": 140,
        "tagline": "Saint Lucia-registered CFD broker with accounts from $10, raw spreads from 0.0 pips and its own trading app. No financial regulator is named.",
        "founded_year": 2025,
        "headquarters": "Rodney Bay, Gros Islet, Saint Lucia (registered office)",
        "regulators": [],
        "min_deposit_usd": 10,
        "max_leverage": "Up to 1:500 (lower on other instruments)",
        "spread_eurusd_pips": 1.4,
        "commission": "Cent and Classic: none. Professional: $6 per lot. Raw: $8 per lot (EUR/USD from 0.0 pips)",
        "deposit_fee": "None stated",
        "withdrawal_fee": "None charged by BisMarkets (your bank or provider may charge)",
        "inactivity_fee": "Not mentioned",
        "withdrawal_speed": "1 to 3 business days after approval; bank wires add 2 to 5 days",
        "welcome_bonus": "25% bonus through our link (partner offer; terms not published by BisMarkets)",
        "platforms": ["BisMarkets mobile app (Android, iOS)", "Desktop app (Windows, macOS)", "WebTrader"],
        "instruments": ["Forex", "Metals", "Indices", "Energies", "Crypto"],
        "deposit_methods": ["Bank wire", "Visa and Mastercard", "Selected e-wallets (by country)"],
        "summary": (
            "BisMarkets offers Cent ($10), Classic ($50, EUR/USD about 1.4 pips), Professional ($100, about 1.0 pips plus $6 a "
            "lot) and Raw ($500, from 0.0 pips plus $8 a lot) accounts. It says every account is swap-free and has negative "
            "balance protection. It trades on its own app, desktop program and web platform; MetaTrader is not mentioned. "
            "The company, Bis Markets Ltd, was registered in Saint Lucia in 2025 (number 2025-00929) as an International "
            "Business Company. That is a company registration, not a financial licence, and no regulator is named. "
            + NEW_DATA_NOTE
        ),
        "verdict": (
            "Cheap to start, but a very new company with no financial regulator and almost no independent track record. "
            "Treat it as high risk: deposit only what you can lose and test a small withdrawal first."
        ),
        "pros": [
            "Accounts from $10 with a Raw account from 0.0 pips",
            "Swap-free on every account (per its FAQ)",
            "No withdrawal fee charged by BisMarkets",
            "Mobile, desktop and web platforms",
        ],
        "cons": [
            "No financial regulator is named; only a Saint Lucia company registration",
            "Company registered in 2025, so there is almost no track record",
            "MetaTrader is not offered, so you cannot move your existing setup or EAs over easily",
            "Its own site disagrees on the minimum deposit ($10 on the home page, $50 for Classic)",
        ],
        "red_flags": [
            "BisMarkets states no financial regulator and no licence. Its own risk disclosure says segregating client funds 'cannot be said to provide complete protection'.",
            "Claims such as 'Tier-1 banks' and 'fully segregated funds' are the broker's own and cannot be checked from outside.",
            "Only three Trustpilot reviews exist (3.5 out of 5) on an unclaimed profile, so there is little independent feedback.",
            "Clients from the US, Canada, Israel, New Zealand, Iran, Russia, Myanmar and North Korea are not accepted.",
        ],
        "faq": _faq(
            "BisMarkets",
            "Its own mobile app (Android, iOS), a desktop app (Windows, macOS) and a browser-based WebTrader. MetaTrader is not mentioned.",
            "That it holds no financial licence, who the company's owners are, and how a small withdrawal goes before you add more money.",
        ),
    },
    {
        "slug": "xellion",
        "name": "Xellion",
        "website_url": "https://xellion.com",
        "sort_order": 150,
        "tagline": "New (2025) Saint Lucia broker on MT5 with a Mauritius advisory licence on a separate entity; review sites report withdrawal complaints.",
        "founded_year": 2025,
        "headquarters": "Rodney Bay, Gros Islet, Saint Lucia",
        "regulators": ["FSC (Mauritius), advisory licence only"],
        "min_deposit_usd": 50,
        "max_leverage": "Up to 1:2000",
        "spread_eurusd_pips": 0.9,
        "commission": "Standard: none. Raw Spread: $3.50 per lot per side. Zero Spread: $5.50 per lot per side",
        "deposit_fee": "None stated",
        "withdrawal_fee": "None stated",
        "inactivity_fee": "$50 a month after 90 days without activity",
        "withdrawal_speed": "Not stated; withdrawals go back to the method you funded with (no third parties)",
        "welcome_bonus": "20% bonus through our link (partner offer; losable credit, removed on any withdrawal)",
        "platforms": ["MT5", "Xellion WebTrader", "Xellion app"],
        "instruments": ["Forex", "Metals", "Indices", "Energy", "Crypto CFDs"],
        "deposit_methods": ["Bank wire", "Crypto", "Local methods by country (UPI, MoMo, VietQR, Touch 'n Go, mobile money)"],
        "summary": (
            "Xellion offers Standard ($50, from 0.9 pips, no commission), Raw Spread ($250, from 0.1 pips plus $3.50 a lot per "
            "side) and Zero Spread ($750, from 0.0 pips plus $5.50 a lot per side) accounts on MT5, with leverage up to 1:2000. "
            "Xellion Ltd, where client accounts are opened, was incorporated in Saint Lucia in June 2025. Its site names one "
            "licence: an investment adviser licence (number GB26206252) from the Mauritius FSC, held by a different company, "
            "Xellion Markets Mauritius Ltd. Scalping and arbitrage are not permitted. " + NEW_DATA_NOTE
        ),
        "verdict": (
            "Low prices and high leverage, but a brand-new company whose only licence is an advisory one held by a different "
            "entity, and review sites report withdrawal complaints. Treat it as high risk: keep deposits small and test a "
            "withdrawal early."
        ),
        "pros": [
            "Accounts from $50 with Raw and Zero Spread options",
            "MT5 on desktop, web and mobile, plus negative balance protection",
            "Local funding options in several Asian and African countries",
            "Spreads from 0.0 pips and leverage up to 1:2000",
        ],
        "cons": [
            "Client accounts are with Xellion Ltd (Saint Lucia), which is not described as licensed on Xellion's own site",
            "Founded in June 2025, so there is almost no track record",
            "Scalping and arbitrage are not permitted, and a $50 monthly inactivity fee applies after 90 days",
            "Review sites report withdrawal complaints (unverified)",
        ],
        "red_flags": [
            "The only licence named is an investment adviser licence from the Mauritius FSC, held by Xellion Markets Mauritius Ltd. WikiFX reports 'no forex trading license found' and scores Xellion 2.07 out of 10; FastBull's BrokersView calls it high risk and unregulated.",
            "WikiFX articles (March and May 2026) carry user complaints about withdrawals, including from Pakistan, Indonesia and Egypt, for example an $800 withdrawal said to have been paid as $20. These are unverified allegations, and the articles contain no reply from Xellion.",
            "Bonus credit is 'losable' and any withdrawal request removes it (Xellion's bonus terms). Complainants report being told they had 'abused' bonuses.",
            "Not available to residents of the US, UAE, EU, Canada, Australia, Japan, Turkey, DR Congo, Russia, Iran, North Korea and Myanmar.",
        ],
        "faq": _faq(
            "Xellion",
            "MT5 (desktop, web and mobile), the Xellion WebTrader and the Xellion app.",
            "Which company holds your account and whether it is licensed to deal, the bonus terms (any withdrawal removes the bonus), and how a small withdrawal goes before you deposit more.",
        ),
    },
    {
        "slug": "gtc-fx",
        "name": "GTC FX",
        "website_url": "https://www.gtcfx.com",
        "sort_order": 160,
        "tagline": "Offshore-licensed CFD broker (Vanuatu and Comoros entities) with a $0-minimum Standard account, ECN from $3,000, MT4, MT5 and its own GTC Go app.",
        "founded_year": 2012,
        "headquarters": "Dubai, UAE (listed office); registered in Vanuatu and Anjouan (Comoros)",
        "regulators": ["VFSC (Vanuatu, offshore)", "Anjouan OFA (Comoros, offshore)"],
        "min_deposit_usd": 0,
        "max_leverage": "Up to 1:2000 Standard, 1:500 ECN",
        "spread_eurusd_pips": 1.0,
        "commission": "Standard: none. ECN: $5 per standard lot (spreads from 0.0 pips)",
        "deposit_fee": "None charged by GTC (banks and providers may charge)",
        "withdrawal_fee": "None charged by GTC (third-party charges are the client's)",
        "inactivity_fee": "Not stated on the pages we read",
        "withdrawal_speed": "Quick deposit methods are instant; withdrawal times are not published (refunds go to the original source)",
        "welcome_bonus": "Margin bonus 50% up to $10,000 (min. $500; Pakistan excluded); 20% partner bonus from $1,000 through our link",
        "platforms": ["MT4", "MT5", "GTC Go", "WebTrader", "MAM and PAMM"],
        "instruments": ["Forex", "Metals", "Indices", "Energy", "Shares", "Futures"],
        "deposit_methods": [
            "Visa and Mastercard",
            "Bank and wire transfer",
            "Skrill and Neteller",
            "USDT (TRC20)",
            "Apple Pay and Google Pay",
        ],
        "summary": (
            "GTC FX (GTC Global) offers a Standard account with no minimum deposit (average spreads about 1.0 pips, no "
            "commission, leverage up to 1:2000, swap-free on request) and an ECN account from $3,000 (spreads from 0.0 pips, "
            "$5 a lot, up to 1:500) on MT4, MT5 and its GTC Go app. Its international site names two licensed entities: GTC "
            "Global Trade Capital Co. Limited (Vanuatu FSC dealer licences) and GTC Global Trading Ltd (Anjouan Offshore "
            "Finance Authority, licence L16283/GTC). It says each group company is a separate legal entity and that the "
            "company you contract with depends on where you live. " + NEW_DATA_NOTE
        ),
        "verdict": (
            "A long-running broker with a wide product range, but clients outside the big regulated markets are served by "
            "offshore entities. Ask which entity holds your account and check that regulator's register before you deposit."
        ),
        "pros": [
            "Standard account with no minimum deposit and an ECN account with raw spreads",
            "MT4, MT5 and its own GTC Go app, plus MAM and PAMM",
            "Operating since about 2012",
            "No fee charged by GTC on deposits and withdrawals",
        ],
        "cons": [
            "Offshore licences (Vanuatu, Comoros) are weaker protection than ASIC, FCA or CySEC",
            "Which GTC company you contract with depends on your country and is not named up front",
            "Its own pages disagree on spreads and minimum deposit, and withdrawal times are not published",
            "ECN needs $3,000 and the margin bonus is not available in several countries, Pakistan among them",
        ],
        "red_flags": [
            "Review sites list ASIC, FCA and FSCA licences for the GTC group. GTC's own site says a licence held by one group company does not extend to another, so those licences may not cover your account.",
            "The international site makes no statement about segregated client funds or a compensation scheme.",
            "Look-alike and clone brokers using similar names have been reported by review sites. Use only gtcfx.com and the client portal linked from it.",
            "Not available to residents of the US, Japan and Australia.",
        ],
        "faq": _faq(
            "GTC FX",
            "MT4, MT5, the GTC Go app and a web platform, with MAM and PAMM for managed accounts.",
            "Which GTC company your account is with and that regulator's register, the exact minimum deposit and spreads for your account type, and how withdrawals are paid.",
        ),
    },
]

# Offers live in real_bonuses.py (read from each broker's own site). Re-exported here so import-brokers keeps working.
from app.db.real_bonuses import BONUSES, WELCOME_BONUS_LINE  # noqa: E402

# The short "Welcome bonus" line of every broker comes from real_bonuses.py, so it is written in one place.
for _broker in BROKERS:
    _broker["welcome_bonus"] = WELCOME_BONUS_LINE[_broker["slug"]]

__all__ = ["BROKERS", "BONUSES"]
