export type AssetClass = {
  id: string;
  title: string;
  blurb: string;
  icon: "forex" | "indices" | "stocks" | "commodities" | "metals" | "futures";
};

export const assetClasses: AssetClass[] = [
  {
    id: "forex",
    title: "Forex",
    icon: "forex",
    blurb:
      "The foreign-exchange market, where currencies are traded in pairs such as EUR/USD. It is open around the clock on weekdays, and it is the most liquid market in the world.",
  },
  {
    id: "indices",
    title: "Indices",
    icon: "indices",
    blurb:
      "An index tracks a basket of shares, such as the S&P 500 or the DAX. Index CFDs let you speculate on the whole basket moving up or down without owning the shares.",
  },
  {
    id: "stocks",
    title: "Stocks",
    icon: "stocks",
    blurb:
      "Shares in individual companies. Trading them through CFDs means you speculate on the price without owning the shares, and you can go long or short.",
  },
  {
    id: "commodities",
    title: "Commodities",
    icon: "commodities",
    blurb:
      "Raw materials such as crude oil, natural gas and agricultural goods. Prices react to supply, weather, politics and demand.",
  },
  {
    id: "metals",
    title: "Metals",
    icon: "metals",
    blurb:
      "Precious metals like gold and silver, often watched as a store of value when markets are uncertain.",
  },
  {
    id: "futures",
    title: "Futures",
    icon: "futures",
    blurb:
      "Standardised contracts to buy or sell an asset at a set price on a set date. Futures CFDs follow those contracts, so contract months and expiry matter.",
  },
];
