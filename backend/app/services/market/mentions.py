"""Which of the stocks and ETFs we follow a news story is about.

Finnhub's general news usually comes with an empty "related" list, so the home page's "In this story" line would
almost never show. This reads the headline and summary instead: cashtags ($TSLA), "(NASDAQ: AAPL)" style brackets,
bare ticker words (TSLA Stock Pops...) and company names (Tesla). It only ever returns symbols from our own list
(the followed stocks and ETFs plus the companies named below).
"""
import re

from app.services.market import universe as U

# How a company is named in a news story, when that differs from its ticker. Matching is case-sensitive, so a
# lower-case "target", "apple" or "oracle" in ordinary prose never counts.
NAMES: dict[str, list[str]] = {
    "AAPL": ["Apple"], "MSFT": ["Microsoft"], "NVDA": ["Nvidia", "NVIDIA"], "GOOGL": ["Alphabet", "Google"], "AMZN": ["Amazon"],
    "META": ["Meta Platforms", "Meta", "Facebook"], "TSLA": ["Tesla"], "AVGO": ["Broadcom"], "ORCL": ["Oracle"], "CRM": ["Salesforce"],
    "AMD": ["Advanced Micro Devices"], "INTC": ["Intel"], "NFLX": ["Netflix"], "ADBE": ["Adobe"], "QCOM": ["Qualcomm"], "MU": ["Micron"],
    "PLTR": ["Palantir"], "UBER": ["Uber"], "CSCO": ["Cisco"], "SMCI": ["Super Micro"], "PANW": ["Palo Alto Networks"], "SHOP": ["Shopify"],
    "SNAP": ["Snap Inc"], "JPM": ["JPMorgan"], "BAC": ["Bank of America"], "WFC": ["Wells Fargo"], "GS": ["Goldman Sachs"],
    "MS": ["Morgan Stanley"], "C": ["Citigroup"], "V": ["Visa Inc"], "MA": ["Mastercard"], "AXP": ["American Express"],
    "SCHW": ["Charles Schwab"], "COIN": ["Coinbase"], "HOOD": ["Robinhood"], "SOFI": ["SoFi"], "PYPL": ["PayPal"], "AFRM": ["Affirm"],
    "UPST": ["Upstart"], "LLY": ["Eli Lilly"], "UNH": ["UnitedHealth"], "JNJ": ["Johnson & Johnson"], "PFE": ["Pfizer"], "MRK": ["Merck"],
    "ABBV": ["AbbVie"], "WMT": ["Walmart"], "COST": ["Costco"], "HD": ["Home Depot"], "NKE": ["Nike"], "MCD": ["McDonald's"],
    "SBUX": ["Starbucks"], "DIS": ["Disney"], "KO": ["Coca-Cola"], "PEP": ["PepsiCo"], "PG": ["Procter & Gamble"], "TGT": ["Target Corp"],
    "CMG": ["Chipotle"], "LULU": ["Lululemon"], "F": ["Ford"], "GM": ["General Motors"], "RIVN": ["Rivian"], "BA": ["Boeing"],
    "CAT": ["Caterpillar"], "GE": ["GE Aerospace"], "LMT": ["Lockheed Martin"], "XOM": ["Exxon"], "CVX": ["Chevron"],
    "COP": ["ConocoPhillips"], "T": ["AT&T"], "VZ": ["Verizon"], "WBD": ["Warner Bros"], "RKLB": ["Rocket Lab"], "IONQ": ["IonQ"],
}

# Tickers that are also everyday words in capitals ("CAT bond", "SNAP election"): only accepted as $CAT or (NYSE: CAT).
_AMBIGUOUS = {"CAT", "COST", "SNAP", "MARA", "COP", "DIA", "AGG", "URA", "ALL", "NOW", "ON", "IT"}

# This site's lists are (symbol, name, sector), and its boards follow fewer stocks than the site this was ported from,
# so the companies named in NAMES above count too (they are a vetted list of real tickers).
_SYMBOLS = {row[0] for row in U.STOCKS} | {row[0] for row in U.ETFS} | set(NAMES)
_BARE = re.compile(r"(?<![A-Za-z0-9$.])([A-Z]{3,5})(?![A-Za-z0-9])")
_CASHTAG = re.compile(r"\$([A-Z]{1,5}(?:\.[A-Z])?)(?![A-Za-z0-9])")
_BRACKET = re.compile(r"\((?:[A-Za-z]+(?::| ))?\s*([A-Z]{1,5}(?:\.[A-Z])?)\)")

_name_to_symbol = {name: sym for sym, names in NAMES.items() for name in names}
_NAME = re.compile(
    r"(?<![A-Za-z0-9])(" + "|".join(re.escape(n) for n in sorted(_name_to_symbol, key=len, reverse=True)) + r")(?![A-Za-z0-9])"
)


def mentioned(headline: str, summary: str = "", limit: int = 6) -> list[str]:
    """Followed symbols the story talks about, in order of first appearance (headline first)."""
    text = f"{headline}\n{summary}"
    found: list[tuple[int, str]] = []
    for m in _CASHTAG.finditer(text):
        found.append((m.start(), m.group(1)))
    for m in _BRACKET.finditer(text):
        found.append((m.start(), m.group(1)))
    for m in _BARE.finditer(text):
        if m.group(1) not in _AMBIGUOUS:
            found.append((m.start(), m.group(1)))
    for m in _NAME.finditer(text):
        found.append((m.start(), _name_to_symbol[m.group(1)]))
    out: list[str] = []
    for _, sym in sorted(found):
        if sym in _SYMBOLS and sym not in out:
            out.append(sym)
    return out[:limit]
