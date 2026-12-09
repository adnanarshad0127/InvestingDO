"""Which symbols the market boards follow. Edit these lists to change what the tables show.

Symbols use Yahoo/Finnhub style tickers. Names and sectors are general public knowledge;
the numbers on the boards always come from the data providers, never from this file.
"""
from __future__ import annotations

# (symbol, name, sector)
STOCKS: list[tuple[str, str, str]] = [
    ("AAPL", "Apple", "Technology"),
    ("MSFT", "Microsoft", "Technology"),
    ("NVDA", "NVIDIA", "Technology"),
    ("AVGO", "Broadcom", "Technology"),
    ("ORCL", "Oracle", "Technology"),
    ("AMD", "Advanced Micro Devices", "Technology"),
    ("GOOGL", "Alphabet (Class A)", "Communication Services"),
    ("META", "Meta Platforms", "Communication Services"),
    ("NFLX", "Netflix", "Communication Services"),
    ("DIS", "Walt Disney", "Communication Services"),
    ("AMZN", "Amazon", "Consumer Discretionary"),
    ("TSLA", "Tesla", "Consumer Discretionary"),
    ("HD", "Home Depot", "Consumer Discretionary"),
    ("MCD", "McDonald's", "Consumer Discretionary"),
    ("NKE", "Nike", "Consumer Discretionary"),
    ("WMT", "Walmart", "Consumer Staples"),
    ("COST", "Costco", "Consumer Staples"),
    ("PG", "Procter & Gamble", "Consumer Staples"),
    ("KO", "Coca-Cola", "Consumer Staples"),
    ("PEP", "PepsiCo", "Consumer Staples"),
    ("JPM", "JPMorgan Chase", "Financials"),
    ("BAC", "Bank of America", "Financials"),
    ("V", "Visa", "Financials"),
    ("MA", "Mastercard", "Financials"),
    ("GS", "Goldman Sachs", "Financials"),
    ("UNH", "UnitedHealth Group", "Health Care"),
    ("LLY", "Eli Lilly", "Health Care"),
    ("JNJ", "Johnson & Johnson", "Health Care"),
    ("PFE", "Pfizer", "Health Care"),
    ("MRK", "Merck", "Health Care"),
    ("XOM", "Exxon Mobil", "Energy"),
    ("CVX", "Chevron", "Energy"),
    ("CAT", "Caterpillar", "Industrials"),
    ("BA", "Boeing", "Industrials"),
    ("GE", "GE Aerospace", "Industrials"),
    ("UPS", "United Parcel Service", "Industrials"),
    ("LIN", "Linde", "Materials"),
    ("NEE", "NextEra Energy", "Utilities"),
    ("AMT", "American Tower", "Real Estate"),
    ("PLD", "Prologis", "Real Estate"),
]

# (symbol, name, asset class)
ETFS: list[tuple[str, str, str]] = [
    ("SPY", "SPDR S&P 500 ETF", "US equity"),
    ("VOO", "Vanguard S&P 500 ETF", "US equity"),
    ("QQQ", "Invesco QQQ (Nasdaq-100)", "US equity"),
    ("DIA", "SPDR Dow Jones Industrial Average ETF", "US equity"),
    ("IWM", "iShares Russell 2000 ETF", "US equity"),
    ("VTI", "Vanguard Total Stock Market ETF", "US equity"),
    ("EFA", "iShares MSCI EAFE ETF", "International equity"),
    ("EEM", "iShares MSCI Emerging Markets ETF", "International equity"),
    ("VWO", "Vanguard FTSE Emerging Markets ETF", "International equity"),
    ("AGG", "iShares Core US Aggregate Bond ETF", "Bonds"),
    ("TLT", "iShares 20+ Year Treasury Bond ETF", "Bonds"),
    ("LQD", "iShares iBoxx Investment Grade Corporate Bond ETF", "Bonds"),
    ("HYG", "iShares iBoxx High Yield Corporate Bond ETF", "Bonds"),
    ("GLD", "SPDR Gold Shares", "Commodities"),
    ("SLV", "iShares Silver Trust", "Commodities"),
    ("USO", "United States Oil Fund", "Commodities"),
    ("XLK", "Technology Select Sector SPDR", "Sectors"),
    ("XLF", "Financial Select Sector SPDR", "Sectors"),
    ("XLE", "Energy Select Sector SPDR", "Sectors"),
    ("XLV", "Health Care Select Sector SPDR", "Sectors"),
    ("XLY", "Consumer Discretionary Select Sector SPDR", "Sectors"),
    ("XLP", "Consumer Staples Select Sector SPDR", "Sectors"),
    ("XLI", "Industrial Select Sector SPDR", "Sectors"),
    ("XLU", "Utilities Select Sector SPDR", "Sectors"),
    ("VNQ", "Vanguard Real Estate ETF", "Real estate"),
]

# Yahoo symbols: (symbol, name, group)
INDICES: list[tuple[str, str, str]] = [
    ("^GSPC", "S&P 500", "US"),
    ("^DJI", "Dow Jones Industrial Average", "US"),
    ("^IXIC", "Nasdaq Composite", "US"),
    ("^RUT", "Russell 2000", "US"),
    ("^VIX", "CBOE Volatility Index", "Volatility"),
]

FUTURES: list[tuple[str, str, str]] = [
    ("ES=F", "E-mini S&P 500", "Indices"),
    ("NQ=F", "E-mini Nasdaq-100", "Indices"),
    ("YM=F", "E-mini Dow", "Indices"),
    ("RTY=F", "E-mini Russell 2000", "Indices"),
    ("CL=F", "Crude Oil (WTI)", "Energy"),
    ("BZ=F", "Brent Crude Oil", "Energy"),
    ("NG=F", "Natural Gas", "Energy"),
    ("GC=F", "Gold", "Metals"),
    ("SI=F", "Silver", "Metals"),
    ("HG=F", "Copper", "Metals"),
    ("ZC=F", "Corn", "Agriculture"),
    ("ZS=F", "Soybeans", "Agriculture"),
    ("ZW=F", "Wheat", "Agriculture"),
    ("ZN=F", "10-Year T-Note", "Rates"),
    ("ZB=F", "30-Year T-Bond", "Rates"),
]

FOREX_PAIRS: list[str] = ["EUR/USD", "GBP/USD", "USD/JPY", "USD/CHF", "AUD/USD", "USD/CAD", "NZD/USD"]

# Currencies the correlation tool understands (units per 1 USD come from the ECB feed).
CORRELATION_CURRENCIES: list[str] = ["USD", "EUR", "GBP", "JPY", "CHF", "AUD", "CAD", "NZD"]

NEWS_CATEGORIES: list[str] = ["general", "forex", "crypto", "merger", "gold", "stocks"]
