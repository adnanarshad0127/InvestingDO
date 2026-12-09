"""STARTER DATA. Every broker and offer below is FICTIONAL and marked is_sample=True so the site
has something to show before the owner adds real ones at /admin/brokers and /admin/bonuses.

Never present these figures as facts. Replace them with details checked on each regulator's own
register and the broker's own legal pages, then untick "sample data" in the admin screens.
"""
from __future__ import annotations

SAMPLE_NOTE = "Sample text. Replace with a real, sourced review before publishing."

BROKERS: list[dict] = [
    {
        "slug": "sample-broker-a",
        "name": "Sample Broker A",
        "is_sample": True,
        "sort_order": 10,
        "rating": 4.0,
        "tagline": "A low-cost, beginner-friendly account (sample).",
        "headquarters": "Sample city",
        "regulators": ["Sample regulator"],
        "min_deposit_usd": 100,
        "max_leverage": "Up to 1:30",
        "spread_eurusd_pips": 1.0,
        "commission": "None",
        "deposit_fee": "None",
        "withdrawal_fee": "None",
        "inactivity_fee": "After 12 months",
        "withdrawal_speed": "1 to 2 days",
        "welcome_bonus": "Not offered",
        "platforms": ["Platform 1", "Platform 2"],
        "instruments": ["Forex", "Indices"],
        "deposit_methods": ["Card", "Bank transfer"],
        "summary": SAMPLE_NOTE + " This fictional broker shows how a short review summary reads on the page.",
        "verdict": SAMPLE_NOTE,
        "pros": ["Sample strength one", "Sample strength two"],
        "cons": ["Sample weakness one"],
        "red_flags": [],
        "faq": [
            {"question": "Is this a real broker?", "answer": "No. It is sample data used to show the page layout."},
        ],
    },
    {
        "slug": "sample-broker-b",
        "name": "Sample Broker B",
        "is_sample": True,
        "sort_order": 20,
        "rating": 4.5,
        "tagline": "Tight spreads with a commission (sample).",
        "headquarters": "Sample city",
        "regulators": ["Sample regulator"],
        "min_deposit_usd": 200,
        "max_leverage": "Up to 1:500",
        "spread_eurusd_pips": 0.2,
        "commission": "$7 round turn",
        "deposit_fee": "None",
        "withdrawal_fee": "Bank wires only",
        "inactivity_fee": "None",
        "withdrawal_speed": "Same day",
        "welcome_bonus": "Deposit match",
        "platforms": ["Platform 1", "Platform 3"],
        "instruments": ["Forex", "Indices", "Commodities"],
        "deposit_methods": ["Card", "Bank transfer", "E-wallet"],
        "summary": SAMPLE_NOTE + " This fictional broker shows a raw-spread-plus-commission pricing model.",
        "verdict": SAMPLE_NOTE,
        "pros": ["Sample strength one", "Sample strength two"],
        "cons": ["Sample weakness one", "Sample weakness two"],
        "red_flags": [],
        "faq": [
            {"question": "Why does Broker B charge a commission?", "answer": "In this sample, the account has a very small spread and a fixed fee per lot instead."},
        ],
    },
    {
        "slug": "sample-broker-c",
        "name": "Sample Broker C",
        "is_sample": True,
        "sort_order": 30,
        "rating": 3.5,
        "tagline": "A balanced all-rounder (sample).",
        "headquarters": "Sample city",
        "regulators": ["Sample regulator"],
        "min_deposit_usd": 50,
        "max_leverage": "Up to 1:100",
        "spread_eurusd_pips": 0.8,
        "commission": "None",
        "deposit_fee": "Card only",
        "withdrawal_fee": "None",
        "inactivity_fee": "After 6 months",
        "withdrawal_speed": "2 to 3 days",
        "welcome_bonus": "No-deposit offer",
        "platforms": ["Platform 2", "Platform 3"],
        "instruments": ["Forex", "Stocks"],
        "deposit_methods": ["Card", "E-wallet"],
        "summary": SAMPLE_NOTE + " This fictional broker shows a mid-range option with a small minimum deposit.",
        "verdict": SAMPLE_NOTE,
        "pros": ["Sample strength one"],
        "cons": ["Sample weakness one"],
        "red_flags": ["Sample red flag shown so you can see where warnings appear."],
        "faq": [],
    },
]

# broker slug -> offer
BONUSES: list[dict] = [
    {
        "broker_slug": "sample-broker-b",
        "bonus_type": "Deposit match",
        "headline": "Deposit match",
        "summary": "A percentage of your first deposit credited as trading bonus (sample).",
        "terms": [
            {"label": "Min. deposit", "value": "$200"},
            {"label": "Withdrawal rule", "value": "Volume requirement applies"},
            {"label": "Eligibility", "value": "New clients, selected regions"},
            {"label": "Valid until", "value": "Check broker page"},
        ],
        "sort_order": 10,
    },
    {
        "broker_slug": "sample-broker-c",
        "bonus_type": "No-deposit",
        "headline": "No-deposit credit",
        "summary": "A small credit to try live trading without funding the account (sample).",
        "terms": [
            {"label": "Min. deposit", "value": "$0"},
            {"label": "Withdrawal rule", "value": "Profits locked until verified"},
            {"label": "Eligibility", "value": "One per person"},
            {"label": "Valid until", "value": "Check broker page"},
        ],
        "sort_order": 20,
    },
    {
        "broker_slug": "sample-broker-a",
        "bonus_type": "Cashback",
        "headline": "Lot-based cashback",
        "summary": "Part of the trading cost returned per lot traded (sample).",
        "terms": [
            {"label": "Min. deposit", "value": "$100"},
            {"label": "Withdrawal rule", "value": "Paid weekly to balance"},
            {"label": "Eligibility", "value": "All active clients"},
            {"label": "Valid until", "value": "Ongoing, may change"},
        ],
        "sort_order": 30,
    },
]

__all__ = ["BROKERS", "BONUSES"]
