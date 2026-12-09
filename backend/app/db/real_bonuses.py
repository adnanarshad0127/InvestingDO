"""Broker offers, read from each broker's OWN website on 23 October 2026.

HOW THIS WAS BUILT
    Each offer below was read from the broker's own promotion page or its terms document (the page address is
    in source_url), not from a review site. Where a page does not state something (a country list, a minimum
    deposit, an end date), the term says so instead of guessing.

ADDED 2 NOVEMBER 2026
    Vida Markets' 20% credit bonus and GTC FX's margin bonus were read from the brokers' own terms pages. The offers
    whose external_id starts with "partner-" are different: the RATE (MH Markets 40%, GTC 20% from $1,000, ACY 20%,
    BisMarkets 25%, Xellion 20%) was given by the site owner for clients who register through the owner's link, and the
    brokers do not publish it. Those cards say so, carry no "checked" date, and tell the reader to ask the broker for the
    full conditions. Xellion's card also carries the conditions from Xellion's own public bonus terms PDF.
    PrimeXBT: no partner bonus for now (site owner), so nothing new was added; its public Rewards offers stay.

WHAT IS NOT HERE, AND WHY
    * MH Markets "10% Trading Bonus" and "Cashback Rewards": MH Markets' own pages show them running
      1 July to 30 September 2026, so they have ended.
    * BlackBull demo trading competition: its own page says the competition has concluded.
    * Exness: its website refused to open for our tools, and the only Exness rewards page we could read is a
      2021-22 pilot that has ended. No Exness offer is listed until someone reads its current page.
    * AvaTrade welcome ("New Accounts Pack"): the page could not be read, so it is not listed.
    * IC Markets and XM campaigns that are tied to one country or one time window (Lunar New Year and so on).
    * Anything a broker only shows after you log in.

OFFERS CHANGE, OFTEN. Every offer carries last_verified_on. Re-check the source page before you promote one,
then run import-bonuses.bat again after you update this file (or edit it in /admin/bonuses).

import-bonuses.bat refreshes these offers by external_id. It never touches the order (sort_order), the shown/hidden
switch (is_active), or the broker an offer is linked to.
"""
from __future__ import annotations

from datetime import date

CHECKED = date(2026, 10, 23)
CHECKED_NOV = date(2026, 11, 2)  # the offers added on 2 Nov 2026 were read on this date


def _t(label: str, value: str) -> dict[str, str]:
    return {"label": label, "value": value}


# The short "Welcome bonus" line on each broker's review page (the "At a glance" table and the directory filter).
# import-bonuses.bat only replaces a broker's current text if it is still the text an earlier import wrote,
# so anything you typed yourself in /admin/brokers is kept.
WELCOME_BONUS_LINE: dict[str, str] = {
    "acy-securities": "10% credit up to $5,000 to 31 Dec 2026 (min. $200); 20% partner credit through our link (not for Pakistani nationals)",
    "avatrade": "Refer a friend (up to $250) and VIP interest; no welcome bonus listed",
    "blackbull-markets": "Free TradingView plan for 1/5/10 lots a month; refer a friend up to $250",
    "blueberry-markets": "20% trade credit up to $2,000; first trade covered up to $300",
    "exness": "None listed",
    "fxtm": "Deposit bonus up to $500 cash; welcome credit up to $500 (new clients)",
    "ic-markets": "100% on the first deposit, 50% after, up to $25,000 (IC Markets Global)",
    "mh-markets": "40% bonus through our link (partner offer; MH's own 10% bonus ended 30 Sep 2026)",
    "multibank-group": "25% deposit bonus up to $40,000 and forex/metals cashback",
    "pepperstone": "Refer a friend and Active Trader commission discounts; no deposit bonus",
    "primexbt": "Rewards Center tasks (up to $2,450), volume rewards and weekly contests",
    "xm": "Deposit bonus (size depends on your region); refer a friend",
    "vida-markets": "20% credit up to $10,000 until 31 Dec 2026 (min. deposit $50; $2,000 to $3,000 through our link)",
    "bismarkets": "25% bonus through our link (partner offer; terms not published by BisMarkets)",
    "xellion": "20% bonus through our link (partner offer; losable credit, removed on any withdrawal)",
    "gtc-fx": "Margin bonus 50% up to $10,000 (min. $500; Pakistan excluded); 20% partner bonus from $1,000 through our link",
}

# Earlier text that an import (or the sample data) wrote. A broker still showing one of these is safe to refresh.
OLD_WELCOME_BONUS_LINES: set[str] = {
    "",
    "None listed",
    "Not offered",
    "Check broker for current offers",
    "Check broker for a current offer (a 10% bonus ended 30 Sep 2026)",
    "25% deposit bonus and forex/metals cashback (terms apply)",
    "First-step reward and trading contests (see offer terms)",
    "10% credit up to $5,000 (min. deposit $200, until 31 Dec 2026)",
    "Live trading contest to 30 Oct 2026 (the 10% bonus ended 30 Sep 2026)",
} | set(WELCOME_BONUS_LINE.values())


BONUSES: list[dict] = [
    # ------------------------------------------------------------------ ACY
    {
        "external_id": "import-acy-securities-credit",
        "broker_slug": "acy-securities",
        "bonus_type": "Deposit match",
        "headline": "10% credit bonus up to $5,000",
        "summary": (
            "Trading credit equal to 10% of your deposit, capped at $5,000. It is credit, not cash: it has to be turned "
            "into balance by trading volume before you can withdraw it."
        ),
        "terms": [
            _t("Min. deposit", "USD 200"),
            _t("Promotion period", "1 Oct to 31 Dec 2026"),
            _t("Volume rule", "Trade 20 standard lots per $100 of bonus within 60 days to convert credit to balance"),
            _t("Not counted", "Index and crypto CFDs do not count toward the volume"),
            _t("Not eligible", "PAMM, MAM and copy-trading accounts"),
            _t("Not available in", "Australia, USA, Iran, Pakistan, Bangladesh"),
            _t("How to claim", "Submit a ticket in the client portal"),
        ],
        "source_url": "https://acy.com/en/campaign/forex-deposit-bonus",
        "expires_on": date(2026, 12, 31),
        "sort_order": 10,
    },
    # ------------------------------------------------------------------ IC Markets
    {
        "external_id": "ic-markets-deposit-bonus",
        "broker_slug": "ic-markets",
        "bonus_type": "Deposit match",
        "headline": "100% bonus on your first deposit, 50% on every deposit after",
        "summary": (
            "Non-withdrawable trading credit that adds margin; profits made with it are yours. Offered by IC Markets Global "
            "(trading name of Raw Trading Ltd, Seychelles), up to $25,000 of bonus in total."
        ),
        "terms": [
            _t("First deposit", "100% bonus, up to $1,000 of bonus"),
            _t("Later deposits", "50% bonus on each, until $25,000 of bonus in total"),
            _t("Withdrawing", "The bonus itself cannot be withdrawn; withdrawing funds reduces it in proportion"),
            _t("Valid for", "60 days from each deposit; unused bonus then expires"),
            _t("Accounts", "Standard and Raw Spread. Terms exclude cTrader accounts; the promo page says all platforms, so check"),
            _t("Not eligible", "Fund managers and MAM/PAMM users; cannot be combined with other offers"),
            _t("Min. deposit", "Not stated in the terms we could read"),
            _t("Where", "Eligibility depends on your country; the terms list no countries"),
            _t("End date", "None shown; IC Markets can change or end it at any time"),
        ],
        "source_url": "https://www.ic.com/en/introduction/deposit-bonus",
        "expires_on": None,
        "sort_order": 12,
    },
    # ------------------------------------------------------------------ MultiBank
    {
        "external_id": "import-multibank-deposit-bonus",
        "broker_slug": "multibank-group",
        "bonus_type": "Deposit match",
        "headline": "25% deposit bonus, up to $40,000",
        "summary": (
            "A losable bonus on top of your deposit that you can turn into cash by trading volume. The conditions below "
            "decide how much of it you actually keep."
        ),
        "terms": [
            _t("Bonus", "25% of your deposit; maximum $40,000 per customer"),
            _t("Turning it into cash", "$200 for every 80 lots round trip traded on FX and metals; converted once a month"),
            _t("Deadline", "Finish the trading requirement within 90 days; if not, you keep only a pro-rata share"),
            _t("If you withdraw funds", "Unconverted bonus is deducted; withdrawing profits only does not remove it"),
            _t("Loss rule", "If at midnight you have no open trades and have lost over 90% of the credit, the rest is removed"),
            _t("Accounts", "MT4 and MT5 Standard and Pro; one account per client"),
            _t("Not eligible", "MAM and PAMM clients; cannot be combined with other bonuses"),
            _t("How to claim", "Request within two business days of depositing"),
            _t("Where", "The page lists no countries; MultiBank has several regulated entities, so confirm for yours"),
        ],
        "source_url": "https://multibankfx.com/en/promotions/bonus",
        "expires_on": None,
        "sort_order": 20,
    },
    {
        "external_id": "multibank-cashback-program",
        "broker_slug": "multibank-group",
        "bonus_type": "Cashback",
        "headline": "Forex and metals cashback: $5 to $50 per million traded",
        "summary": (
            "A monthly rebate based on the notional value you trade in forex and metals. The rate depends on your account "
            "type and how much you trade; it is capped at $20,000."
        ),
        "terms": [
            _t("Standard account", "$20 / $30 / $40 / $50 per $1M traded at 10-25M / 25-100M / 100-250M / 250M+"),
            _t("Pro account", "$10 / $15 / $20 / $30 per $1M traded at the same four levels"),
            _t("ECN account", "$5 / $7 / $10 per $1M traded at 10-25M / 25-100M / 100M+"),
            _t("Min. initial deposit", "Standard $50, Pro $1,000, ECN $10,000"),
            _t("Maximum", "$20,000 of cashback"),
            _t("Counts", "Forex and metals only; trades held under 120 seconds are not counted"),
            _t("Who", "Individual clients on one non-rebate account; cannot be combined with other promotions"),
            _t("Paid", "Calculated monthly. Existing clients are counted from registration and can claim back 3 months"),
        ],
        "source_url": "https://multibankfx.com/en/accounts/bonus/cashback",
        "expires_on": None,
        "sort_order": 32,
    },
    # ------------------------------------------------------------------ Blueberry
    {
        "external_id": "blueberry-trade-credit-20",
        "broker_slug": "blueberry-markets",
        "bonus_type": "Deposit match",
        "headline": "20% trade credit up to $2,000",
        "summary": "Trade credit worth 20% of your first deposit, added within 24 hours. Credit adds margin; it is not cash.",
        "terms": [
            _t("Bonus", "20% trade credit on the first deposit, up to $2,000"),
            _t("Min. deposit", "$100"),
            _t("Credited", "Within 24 hours of the deposit"),
            _t("Withdrawal and volume rules", "Set out in the terms PDF on Blueberry's page; we could not read them"),
            _t("Not available to", "Australian clients, and residents of the US, Japan, Indonesia, Malaysia, Iran, North Korea and others"),
            _t("End date", "None shown"),
        ],
        "source_url": "https://blueberrymarkets.com/promotion-offers/credit-bonus/",
        "expires_on": None,
        "sort_order": 22,
    },
    {
        "external_id": "blueberry-first-trade-free",
        "broker_slug": "blueberry-markets",
        "bonus_type": "Promotion",
        "headline": "First trade free: a losing first trade covered up to $300",
        "summary": "If your first trade loses money, Blueberry credits the loss back, up to $300. You have to tell your account manager.",
        "terms": [
            _t("Cover", "Loss on your first trade, up to $300"),
            _t("Min. deposit", "$200 in one initial deposit"),
            _t("How to claim", "Tell your account manager about the loss; payment takes up to 24 hours"),
            _t("Using it", "Keep trading with it or withdraw after meeting conditions the page does not spell out"),
            _t("Not available to", "Australian clients, and residents of the US, Japan, Indonesia, Malaysia, Iran, North Korea and others"),
            _t("End date", "None shown"),
        ],
        "source_url": "https://blueberrymarkets.com/promotion-offers/first-trade-free/",
        "expires_on": None,
        "sort_order": 42,
    },
    {
        "external_id": "blueberry-refer-a-friend",
        "broker_slug": "blueberry-markets",
        "bonus_type": "Promotion",
        "headline": "Refer a friend: up to $300 for you, up to $150 credit for them",
        "summary": "Existing Blueberry clients can earn a cash bonus when a friend they refer deposits and trades. The amount depends on the friend's country.",
        "terms": [
            _t("You earn", "Up to $300 per referral, depending on your friend's country"),
            _t("Your friend gets", "Up to $150 in credit (the page's wording on who receives it is unclear; check the terms)"),
            _t("Friend must", "Deposit $500 or more and trade at least 2 standard lots (crypto excluded)"),
            _t("Limit", "Up to 5 successful referrals"),
            _t("Withdrawing", "Your bonus is withdrawable 60 days after the referral is approved, while you keep trading"),
            _t("Who can refer", "Existing clients only. Not Introducing Brokers, affiliates or residents of Australia"),
        ],
        "source_url": "https://blueberrymarkets.com/promotion-offers/refer-a-friend/",
        "expires_on": None,
        "sort_order": 52,
    },
    # ------------------------------------------------------------------ FXTM
    {
        "external_id": "fxtm-deposit-bonus",
        "broker_slug": "fxtm",
        "bonus_type": "Welcome",
        "headline": "Deposit bonus: earn up to $500 in cash",
        "summary": "FXTM advertises this as a limited-time offer for new deposits through its client portal. The page gives no percentage and no end date.",
        "terms": [
            _t("Bonus", "Up to $500 in cash"),
            _t("Min. deposit", "$50"),
            _t("Conditions to withdraw", "In the offer's terms document, which the page links; not stated on the page"),
            _t("Dates", "Called 'limited-time'; no start or end date shown"),
            _t("Not served", "Residents of the USA, Canada, Japan, UK, India, Russia, Mauritius and other listed countries (Exinity Limited)"),
        ],
        "source_url": "https://www.fxtm.com/en/rewards-promos/promotions/deposit-bonus/",
        "expires_on": None,
        "sort_order": 24,
    },
    {
        "external_id": "fxtm-welcome-bonus",
        "broker_slug": "fxtm",
        "bonus_type": "Welcome",
        "headline": "Welcome bonus: match your first deposit up to $500 in Reward Points",
        "summary": "A deposit match that you unlock by trading. It is paid as Reward Points, which FXTM redeems for cash. FXTM offers it 'from time to time'.",
        "terms": [
            _t("Promo code", "HELLOFXTM, entered before your first deposit"),
            _t("How you unlock it", "Every 2,000 Tier Points traded unlocks 25,000 Reward Points"),
            _t("Maximum", "250,000 Reward Points (500 points = $1, so $500) at 20,000 Tier Points"),
            _t("Deadline", "30 days from your first deposit"),
            _t("Who", "New clients who have not deposited yet; managed accounts are excluded"),
            _t("Unclear on the page", "It says both 'first deposit(s)' and 'first deposit only'; confirm with FXTM"),
            _t("Not served", "Residents of the USA, Canada, Japan, UK, India, Russia, Mauritius and other listed countries"),
        ],
        "source_url": "https://www.fxtm.com/en/help/about-us/loyalty-reward-program/welcome-bonus-promotion/",
        "expires_on": None,
        "sort_order": 25,
    },
    {
        "external_id": "fxtm-welcome-credit",
        "broker_slug": "fxtm",
        "bonus_type": "Deposit match",
        "headline": "Welcome trading credit: 100% of your first deposit, up to $500",
        "summary": "Trading credit that increases your margin. You cannot withdraw the credit; profits you make with it can be withdrawn.",
        "terms": [
            _t("Promo code", "FXTM500, entered in the Funds tab before your first deposit"),
            _t("Credit", "100% of your first deposit, up to $500"),
            _t("Valid for", "30 days after your first deposit"),
            _t("If you withdraw", "Withdrawals during the active period remove the credit"),
            _t("Who", "New clients or clients who have not deposited; specific live account types only; no managed accounts"),
            _t("Min. deposit", "Not stated on the page"),
            _t("Dates", "Offered 'from time to time'; no dates shown"),
        ],
        "source_url": "https://www.fxtm.com/en/help/about-us/loyalty-reward-program/welcome-credit-promotion/",
        "expires_on": None,
        "sort_order": 26,
    },
    {
        "external_id": "fxtm-rewards-programme",
        "broker_slug": "fxtm",
        "bonus_type": "Cashback",
        "headline": "FXTM Rewards: earn points on every trade and redeem them for cash",
        "summary": "Rewards and Rewards Plus accounts earn extra points per trade. Points redeem for cash at 500 points to $1.",
        "terms": [
            _t("Rewards Plus account", "Up to 3X Reward Points; opens from $100"),
            _t("Rewards account", "Up to 2X Reward Points; opens from $200; commission-free, spreads from 0.9 pips"),
            _t("Advantage account", "Standard Reward Points; opens from $500; raw spreads from zero plus commission"),
            _t("Cash-out rate", "500 Reward Points = $1"),
            _t("Tiers", "Higher tiers raise your multiplier; the page does not name the tiers or thresholds"),
            _t("Not served", "Residents of the USA, Canada, Japan, UK, India, Russia, Mauritius and other listed countries"),
        ],
        "source_url": "https://www.fxtm.com/en/trading/accounts/rewards/",
        "expires_on": None,
        "sort_order": 34,
    },
    {
        "external_id": "fxtm-refer-a-friend",
        "broker_slug": "fxtm",
        "bonus_type": "Promotion",
        "headline": "Refer a friend: $50 for you, $50 for them",
        "summary": "FXTM's own page advertises $50 each. It lists no conditions on the page itself, so check the terms before sharing your link.",
        "terms": [
            _t("Reward", "$50 for you and $50 for your friend"),
            _t("Conditions", "Not listed on the page; read the referral terms"),
            _t("Dates", "None shown"),
            _t("Not served", "Residents of the USA, Canada, Japan, UK, India, Russia, Mauritius and other listed countries"),
        ],
        "source_url": "https://www.fxtm.com/promos-and-contests/",
        "expires_on": None,
        "sort_order": 54,
    },
    # ------------------------------------------------------------------ XM
    {
        "external_id": "xm-deposit-bonus",
        "broker_slug": "xm",
        "bonus_type": "Deposit match",
        "headline": "Deposit bonus: extra margin on your deposit (size depends on your region)",
        "summary": (
            "XM's bonus page says the percentage varies by region and the credit cannot be withdrawn. Its public pages do not "
            "give a current rate, so the figures below come from its bonus terms document, which is undated."
        ),
        "terms": [
            _t("How it works", "Credit that acts as extra margin; not withdrawable"),
            _t("Rate on XM's page", "'Bonus availability and percentage vary by region'; its example uses 100%"),
            _t("Rates in XM's bonus terms (undated)", "50% on deposits up to $500 of bonus, then 20% up to $4,500; $5,000 per client"),
            _t("If you withdraw", "Bonus is removed in the same proportion as the share of the account withdrawn"),
            _t("Dormant account", "Bonus is removed"),
            _t("Who gets it", "XM applies it to the clients and regions it chooses; check your Members Area"),
            _t("Not served", "Citizens of the USA, Canada, Israel and Iran, and other sanctioned countries (XM's general notice)"),
        ],
        "source_url": "https://www.xm.com/bonus",
        "expires_on": None,
        "sort_order": 28,
    },
    {
        "external_id": "xm-refer-a-friend",
        "broker_slug": "xm",
        "bonus_type": "Promotion",
        "headline": "Refer a friend: a cash reward when your friend meets the trading requirements",
        "summary": "XM's public page does not show the reward amount (it varies with your country); you see it in your Members Area.",
        "terms": [
            _t("Reward", "Amount shown in your Members Area; not published on the public page"),
            _t("Friend must", "Register a real account and meet XM's trading requirements"),
            _t("Limit", "None: 'refer as many people as you want'"),
            _t("Not served", "Citizens of the USA, Canada, Israel and Iran"),
        ],
        "source_url": "https://www.xm.com/refer-a-friend",
        "expires_on": None,
        "sort_order": 56,
    },
    # ------------------------------------------------------------------ PrimeXBT
    {
        "external_id": "import-primexbt-rewards",
        "broker_slug": "primexbt",
        "bonus_type": "Promotion",
        "headline": "Rewards Center tasks up to $2,450, volume rewards and free weekly contests",
        "summary": (
            "A $30 first-step reward ($10 for funding plus $20 for a first trade), then rewards that need ever-larger trading "
            "volume, and free weekly contests with prizes up to $1,000. The big rewards need very high volume."
        ),
        "terms": [
            _t("Rewards Center", "Up to $2,450 across four steps; step 1 is $10 for adding funds and $20 for a first trade"),
            _t("Forex/CFD volume", "+$20 at $1.5M, +$100 at $9M, +$1,000 at $90M, +$2,000 at $270M, up to +$10,000 at $2.25B"),
            _t("Crypto volume", "+$20 at $700K, +$100 at $3.5M, +$1,000 at $30M, +$2,000 at $90M, up to +$10,000 at $720M"),
            _t("Weekly contests", "Free to enter, run on virtual funds, prizes up to $1,000"),
            _t("Redeeming", "Rewards can be taken as cashback or a trading bonus"),
            _t("Not available in", "USA, Canada, Iran, North Korea, Russia and other restricted places; not for UK or EEA residents"),
            _t("Note", "PrimeXBT's own page quotes three different total figures for these rewards, so rely on the tiers above"),
        ],
        "source_url": "https://primexbt.com/promotions",
        "expires_on": None,
        "sort_order": 30,
    },
    {
        "external_id": "primexbt-refer-a-friend",
        "broker_slug": "primexbt",
        "bonus_type": "Promotion",
        "headline": "Refer a friend: up to 20% commission, and a $100 bonus your friend can claim",
        "summary": "You earn a share of the trading activity of friends you refer; each friend also has a chance to claim a $100 bonus.",
        "terms": [
            _t("You earn", "Up to 20% commission on your referred friends' trading (terms apply)"),
            _t("Paid", "Daily, between 12:00 and 14:00 UTC"),
            _t("Your friend", "Has a chance to claim a $100 bonus after joining through your link"),
            _t("Not stated", "Deposit or volume requirements and any caps are not on the page"),
            _t("Not available in", "USA, Canada, Iran, North Korea, Russia and other restricted places; not for UK or EEA residents"),
        ],
        "source_url": "https://primexbt.com/promotions/refer-a-friend",
        "expires_on": None,
        "sort_order": 58,
    },
    # ------------------------------------------------------------------ Pepperstone
    {
        "external_id": "pepperstone-active-trader",
        "broker_slug": "pepperstone",
        "bonus_type": "Cashback",
        "headline": "Active Trader Program: commission discounts of $1 to $3 per forex lot",
        "summary": "A monthly-volume rebate. The more you trade, the bigger the discount. You join by emailing Pepperstone or your account manager.",
        "terms": [
            _t("Tier 1", "Under 200 FX lots a month: $1 off per lot, 10% off index and commodity spreads"),
            _t("Tier 2", "200 to 1,500 FX lots: $2 off per lot, 20% off index and commodity spreads"),
            _t("Tier 3", "Over 1,500 FX lots: $3 off per lot, 30% off index and commodity spreads"),
            _t("Paid", "Refunded to your trading account the day after a position closes"),
            _t("Staying in", "Meet the volume over a 3-month period"),
            _t("How to join", "Email Pepperstone's premium team or your account manager"),
            _t("Not stated", "The page does not name the account types or countries; the index and commodity discount covers a selected list of instruments"),
        ],
        "source_url": "https://pepperstone.com/en/ways-to-trade/active-trader-program/",
        "expires_on": None,
        "sort_order": 36,
    },
    {
        "external_id": "pepperstone-refer-retail",
        "broker_slug": "pepperstone",
        "bonus_type": "Promotion",
        "headline": "Refer a friend (retail): 20 commission-free trades each",
        "summary": "Both you and your friend get 20 commission-free trades. Pepperstone's terms for this offer are dated June 2021.",
        "terms": [
            _t("Reward", "20 Commission Free Trades for you and for your friend, applied within 30 days"),
            _t("Friend must", "Open an account, give your email under 'How did you hear of us' and deposit $1,000 within 90 days"),
            _t("Using the trades", "Redeem within 30 days; worth up to $600 per trade; FX CFDs and listed share CFDs; hold at least 5 minutes"),
            _t("You need", "An active Standard or Razor account"),
            _t("Limits", "Once per household; cannot be combined with other promotions"),
            _t("Not available in", "China, Thailand, and any country where it would break local law"),
        ],
        "source_url": "https://pepperstone.com/en/go/terms-and-conditions-refer-a-friend-retail-clients/",
        "expires_on": None,
        "sort_order": 60,
    },
    {
        "external_id": "pepperstone-refer-pro",
        "broker_slug": "pepperstone",
        "bonus_type": "Promotion",
        "headline": "Refer a friend (Pro): up to $1,000 each in cash bonus",
        "summary": "For Pepperstone Pro clients only. The bigger your friend's deposit and trading, the bigger the bonus for both of you.",
        "terms": [
            _t("Reward", "Up to $1,000 each, by level (the page does not give the amount for each level)"),
            _t("Level 1", "Friend deposits $500 and trades 2.5 forex, 5 commodity or 25 index lots"),
            _t("Level 2", "Friend deposits $1,000 and trades 5 forex, 10 commodity or 50 index lots"),
            _t("Level 3", "Friend deposits $5,000 and trades 50 forex, 100 commodity or 500 index lots"),
            _t("Timing", "Within 90 days of opening; paid into both accounts within 30 days of meeting the level"),
            _t("Accounts", "Both of you must be Pro clients; the friend opens a Standard or Razor account; no limit on referrals"),
            _t("Not available in", "China, Latin America and Thailand"),
        ],
        "source_url": "https://pepperstone.com/en/refer-friend-professional/",
        "expires_on": None,
        "sort_order": 62,
    },
    # ------------------------------------------------------------------ BlackBull
    {
        "external_id": "blackbull-free-tradingview",
        "broker_slug": "blackbull-markets",
        "bonus_type": "Promotion",
        "headline": "Free TradingView plan when you trade 1, 5 or 10 lots a month",
        "summary": "BlackBull credits the cost of a TradingView plan back to your trading account when you hit the monthly lot target.",
        "terms": [
            _t("Essential ($14.95/mo)", "Free with 1 FX or metal lot traded a month"),
            _t("Plus ($34.95/mo)", "Free with 5 FX or metal lots traded a month"),
            _t("Premium ($69.95/mo)", "Free with 10 FX or metal lots traded a month"),
            _t("How you get it", "Open an approved account, hit the lots, then email support@blackbull.com citing the offer"),
            _t("Paid as", "The plan's cost is deposited into your trading account"),
            _t("Offer runs until", "30 June 2027 (NZ time)"),
        ],
        "source_url": "https://blackbull.com/en/platforms/tradingview/",
        "expires_on": date(2027, 6, 30),
        "sort_order": 44,
    },
    {
        "external_id": "blackbull-refer-a-friend",
        "broker_slug": "blackbull-markets",
        "bonus_type": "Promotion",
        "headline": "Refer a friend: $100 or $250 each, depending on your friend's deposit and lots",
        "summary": "You and your friend are both paid into your trading accounts once the friend meets the conditions.",
        "terms": [
            _t("Level 1: $100", "Friend deposits at least $500 and trades 5 FX or metal lots"),
            _t("Level 2: $250", "Friend deposits $2,000 and trades 20 lots"),
            _t("Trade rules", "Eligible trades stay open at least 10 minutes; everything done within 30 days"),
            _t("How", "Your friend must sign up through your link from the Client Portal's Refer a Friend tab"),
            _t("Not available in", "BlackBull does not accept clients from the US or Canada; not intended for the EU, UK or India"),
        ],
        "source_url": "https://blackbull.com/en/refer-a-friend/",
        "expires_on": None,
        "sort_order": 50,
    },
    # ------------------------------------------------------------------ MH Markets
    {
        "external_id": "mh-markets-grand-prix-2026",
        "broker_slug": "mh-markets",
        "bonus_type": "Promotion",
        "headline": "Grand Prix live trading competition: US$50,000+ prize pool",
        "summary": "A live-account competition run in two weekly rounds. You can rank on equity, on trading volume, or on both.",
        "terms": [
            _t("Dates", "19 to 30 Oct 2026: round 1 is 19-23 Oct, round 2 is 26-30 Oct (GMT+3)"),
            _t("Prizes", "US$50,000+ across both weeks, paid into your MH Markets wallet 3-7 business days after verification"),
            _t("How to enter", "Join in the Client Portal and fund a dedicated Competition Account with the required starting capital"),
            _t("Counts", "Trades open at least 180 seconds, on eligible instruments, placed within the weekly window"),
            _t("To win a prize", "Close all positions before Friday's close; one account and one identity per person"),
            _t("Where", "Not for the US or high-risk or sanctioned jurisdictions; the page does not list the rest"),
        ],
        "source_url": "https://mhmarkets.com/global/en/promotions/grand-prix-forex-trading-competition",
        "expires_on": date(2026, 10, 30),
        "sort_order": 40,
    },
    # ------------------------------------------------------------------ AvaTrade
    {
        "external_id": "avatrade-refer-a-friend",
        "broker_slug": "avatrade",
        "bonus_type": "Promotion",
        "headline": "Refer a friend: up to $250 per friend",
        "summary": (
            "AvaTrade pays a cash reward for each friend who deposits and trades. Its older blog post quotes different "
            "friend requirements, so confirm the live ones in your account before you share a link."
        ),
        "terms": [
            _t("Reward", "Up to $250 per friend, paid as cash to your account within 7 days"),
            _t("Friend must", "Deposit between $200 and $2,500 and trade at least 1 lot"),
            _t("Conflicting source", "An older AvaTrade blog post says $500 first deposit and 10 trades; check which applies"),
            _t("Where", "AvaTrade has several regulated entities; the page lists no excluded countries"),
        ],
        "source_url": "https://www.avatrade.com/about-avatrade/refer-a-friend",
        "expires_on": None,
        "sort_order": 64,
    },
    {
        "external_id": "avatrade-vip-interest",
        "broker_slug": "avatrade",
        "bonus_type": "Promotion",
        "headline": "VIP programme: interest on your available margin, up to 2.5% a year (USD)",
        "summary": "Tiers are assigned automatically from your yearly deposits or trading volume. Interest is paid monthly and a tier lasts through the next calendar year.",
        "terms": [
            _t("Silver", "$10,000 deposits or $30M volume: 1% USD, 0.5% GBP, 0.25% EUR"),
            _t("Gold", "$25,000 or $100M: 1.5% USD, 1% GBP, 0.5% EUR"),
            _t("Platinum", "$50,000 or $250M: 2% USD, 1.5% GBP, 0.75% EUR"),
            _t("Diamond", "$150,000 or $600M: 2.5% USD, 2.5% GBP, 1% EUR"),
            _t("Conditions", "Rates may vary; Islamic accounts are excluded; minimum equity of $10,000 listed"),
            _t("Note", "The page headline says 'up to 3%' but Diamond USD was cut from 3% to 2.5%"),
            _t("Where", "The page does not say which AvaTrade entity or countries qualify"),
        ],
        "source_url": "https://www.avatrade.com/about-avatrade/vip",
        "expires_on": None,
        "sort_order": 70,
    },
    # ------------------------------------------------ added 2 Nov 2026 (Vida, GTC, and the partner offers)
    {
        "external_id": "vida-credit-bonus-20",
        "broker_slug": "vida-markets",
        "bonus_type": "Deposit match",
        "headline": "20% credit bonus up to $10,000",
        "summary": (
            "Trading credit equal to 20% of your net deposits, capped at $10,000 per account. It is credit, not cash: it "
            "cannot be withdrawn, but the balance and profits you make with it can be. Vida's page sets no trading-volume "
            "requirement."
        ),
        "terms": [
            _t("Bonus", "20% credit on net deposits, up to $10,000 per trading account"),
            _t("Min. deposit", "$50 on Vida's page. Through our link the minimum is $2,000 to $3,000 (partner requirement, not on Vida's page)"),
            _t("Promotion period", "1 Jul to 31 Dec 2026"),
            _t("Volume rule", "None stated on the terms page"),
            _t("Withdrawing", "Real equity can be withdrawn at any time; withdrawing part of your deposit removes the bonus pro rata"),
            _t("Credit removed when", "Equity falls to the amount of active credit (trades are stopped out at that point)"),
            _t("Eligibility", "Verified clients approved by Vida's compliance team; one account per participant, on Vida's spread conditions"),
            _t("Not available in", "North Korea, the United States and FATF, EU or UN sanctioned jurisdictions"),
        ],
        "source_url": "https://vidamarkets.com/en/20-credit-bonus-terms-conditions",
        "expires_on": date(2026, 12, 31),
        "last_verified_on": CHECKED_NOV,
        "sort_order": 14,
    },
    {
        "external_id": "gtc-margin-bonus",
        "broker_slug": "gtc-fx",
        "bonus_type": "Deposit match",
        "headline": "Margin bonus: 50% of deposits up to $10,000, 20% above that",
        "summary": (
            "A non-withdrawable margin credit worth 50% of your deposits up to $10,000, plus 20% of any amount above that, "
            "capped at $20,000 per client. It only supports margin, and any withdrawal removes it. GTC's page excludes "
            "several countries, Pakistan among them."
        ),
        "terms": [
            _t("Bonus", "50% of deposits up to $10,000, plus 20% of any amount above $10,000 (maximum $20,000)"),
            _t("Min. deposit", "$500 (a first deposit, or a top-up that counts only the new amount)"),
            _t("Type", "Margin credit: cannot be withdrawn or transferred"),
            _t("Cashback", "$3 per full lot on FX, gold, metals and oil within 3 months; request once through your account manager (minimum $500)"),
            _t("Valid for", "Up to 3 months from the first qualifying deposit; no fixed end date"),
            _t("Removed when", "Any withdrawal, equity below the bonus, stop-out, or abuse. It is not restored"),
            _t("Eligible accounts", "Verified live accounts except Cent; not MAM, PAMM or social trading; once per client"),
            _t("Not available in", "China, Vietnam, Taiwan, Hong Kong, Indonesia and Pakistan (also the US, Japan and Australia)"),
        ],
        "source_url": "https://www.gtcfx.com/margin-bonus",
        "expires_on": None,
        "last_verified_on": CHECKED_NOV,
        "sort_order": 16,
    },
    # Partner offers: the rate was given by the site owner for clients who register through the owner's link. The broker does
    # not publish these on its own site, so there is no source_url and no checked date; each card says so.
    {
        "external_id": "partner-mh-markets-40",
        "broker_slug": "mh-markets",
        "bonus_type": "Deposit match",
        "headline": "40% deposit bonus (through our link)",
        "summary": (
            "A 40% bonus for clients who register through our link. MH Markets does not publish this offer on its website "
            "(its own 10% bonus ran to 30 Sep 2026 and has ended), so ask MH Markets for the full conditions before you deposit."
        ),
        "terms": [
            _t("Bonus", "40% of your deposit"),
            _t("Offer type", "Partner offer: applies when you register through our link"),
            _t("Min. deposit", "Not stated (MH Markets accounts start at $50)"),
            _t("Published terms", "Not on MH Markets' website. Ask for the volume rules, validity and withdrawal conditions"),
            _t("Source", "Rate supplied by the site owner on 2 Nov 2026; not checked on the broker's site"),
        ],
        "source_url": "",
        "expires_on": None,
        "last_verified_on": None,
        "sort_order": 15,
    },
    {
        "external_id": "partner-gtc-fx-20",
        "broker_slug": "gtc-fx",
        "bonus_type": "Deposit match",
        "headline": "20% bonus, minimum deposit $1,000 (through our link)",
        "summary": (
            "A 20% bonus for clients who register through our link and deposit at least $1,000. GTC does not publish this "
            "offer on its website. Its own margin-bonus page excludes Pakistan, so check that this one is open to you."
        ),
        "terms": [
            _t("Bonus", "20% of your deposit"),
            _t("Min. deposit", "$1,000"),
            _t("Offer type", "Partner offer: applies when you register through our link"),
            _t("Published terms", "Not on GTC's website. Ask for the volume rules, validity and withdrawal conditions"),
            _t("Where", "GTC's own margin bonus excludes Pakistan; confirm this offer is available in your country"),
            _t("Source", "Rate supplied by the site owner on 2 Nov 2026; not checked on the broker's site"),
        ],
        "source_url": "",
        "expires_on": None,
        "last_verified_on": None,
        "sort_order": 17,
    },
    {
        "external_id": "partner-acy-securities-20",
        "broker_slug": "acy-securities",
        "bonus_type": "Deposit match",
        "headline": "20% credit bonus (through our link)",
        "summary": (
            "A 20% credit for clients who register through our link, double the 10% on ACY's public page. ACY's own "
            "promotion terms exclude Pakistan, and this offer is not open to Pakistani nationals."
        ),
        "terms": [
            _t("Bonus", "20% credit on your deposit"),
            _t("Offer type", "Partner offer: applies when you register through our link"),
            _t("Not available to", "Pakistani nationals (ACY's public promotion terms also exclude Pakistan)"),
            _t("Public offer, for comparison", "10% credit up to $5,000, minimum deposit USD 200 (see the other ACY offer)"),
            _t("Published terms", "Not on ACY's website. Ask for the volume rules and validity before you deposit"),
            _t("Source", "Rate supplied by the site owner on 2 Nov 2026; not checked on the broker's site"),
        ],
        "source_url": "",
        "expires_on": None,
        "last_verified_on": None,
        "sort_order": 18,
    },
    {
        "external_id": "partner-bismarkets-25",
        "broker_slug": "bismarkets",
        "bonus_type": "Deposit match",
        "headline": "25% deposit bonus (through our link)",
        "summary": (
            "A 25% bonus for clients who register through our link. BisMarkets does not publish this offer or its "
            "conditions on its website, so ask support for the full terms before you deposit."
        ),
        "terms": [
            _t("Bonus", "25% of your deposit"),
            _t("Offer type", "Partner offer: applies when you register through our link"),
            _t("Min. deposit", "Not stated (BisMarkets accounts start at $10 to $500)"),
            _t("Published terms", "Not on BisMarkets' website. Ask for the volume rules, validity and withdrawal conditions"),
            _t("Source", "Rate supplied by the site owner on 2 Nov 2026; not checked on the broker's site"),
        ],
        "source_url": "",
        "expires_on": None,
        "last_verified_on": None,
        "sort_order": 19,
    },
    {
        "external_id": "partner-xellion-20",
        "broker_slug": "xellion",
        "bonus_type": "Deposit match",
        "headline": "20% bonus, losable credit (through our link)",
        "summary": (
            "A 20% bonus for clients who register through our link. Xellion's published bonus terms describe a 'losable' "
            "credit: it cannot be withdrawn, it can be wiped out by trading losses, and any withdrawal request removes it. "
            "The 20% rate is not in those public terms."
        ),
        "terms": [
            _t("Bonus", "20% (rate supplied by the site owner; not in Xellion's public terms)"),
            _t("Offer type", "Partner offer: applies when you register through our link"),
            _t("Type", "Losable credit: cannot be withdrawn and may be lost while trading"),
            _t("Valid for", "30 consecutive business days from activation; Xellion may extend, shorten or end the campaign"),
            _t("Removed when", "The period ends, stop-out, a withdrawal request, a transfer between accounts, or misuse"),
            _t("Limit", "Granted once per client or account; needs an active MT5 account"),
            _t("Source", "Rate supplied by the site owner on 2 Nov 2026; the other terms are from Xellion's bonus terms PDF"),
        ],
        "source_url": "https://xellion.com/wp-content/uploads/2025/09/FTD_xellion_bonus_terms.pdf",
        "expires_on": None,
        "last_verified_on": CHECKED_NOV,
        "sort_order": 29,
    },
]

for _offer in BONUSES:
    _offer.setdefault("last_verified_on", CHECKED)

__all__ = ["BONUSES", "CHECKED", "CHECKED_NOV", "WELCOME_BONUS_LINE", "OLD_WELCOME_BONUS_LINES"]
