import Image from "next/image";
import { Reveal } from "./reveal";
import { Accent } from "./fx-text";
import { SectionHeading } from "./section-heading";
import { TradingViewWidget } from "./tradingview-widget";
import { OFF_WHITE } from "@/config/surface";

const quotesConfig = {
  width: "100%",
  height: 470,
  symbolsGroups: [
    {
      name: "Forex",
      originalName: "Forex",
      symbols: [
        { name: "FX_IDC:EURUSD", displayName: "EUR to USD" },
        { name: "FX_IDC:GBPUSD", displayName: "GBP to USD" },
        { name: "FX_IDC:USDJPY", displayName: "USD to JPY" },
        { name: "FX_IDC:AUDUSD", displayName: "AUD to USD" },
        { name: "FX_IDC:USDCAD", displayName: "USD to CAD" },
        { name: "FX_IDC:USDCHF", displayName: "USD to CHF" },
      ],
    },
    {
      name: "Metals & energy",
      originalName: "Metals & energy",
      symbols: [
        { name: "TVC:GOLD", displayName: "Gold" },
        { name: "TVC:SILVER", displayName: "Silver" },
        { name: "TVC:USOIL", displayName: "WTI crude oil" },
      ],
    },
  ],
  showSymbolLogo: true,
  colorTheme: "light",
  isTransparent: false,
  backgroundColor: OFF_WHITE,
  locale: "en",
};

export function MarketSection() {
  return (
    <section className="bg-white py-24">
      <div className="mx-auto grid max-w-[1170px] items-center gap-14 px-5 lg:grid-cols-[1fr_1.1fr]">
        <Reveal>
          <SectionHeading align="left" eyebrow="Live markets" title={<>Prices for the <Accent>pairs traders watch</Accent></>} />
          <p className="mt-6 max-w-md text-base leading-relaxed text-muted">
            Follow major currency pairs, gold and oil as they move. Prices come straight from TradingView, so they are the same numbers you would see
            on a charting platform.
          </p>
          <div className="relative mt-8 aspect-square w-full max-w-[340px]">
            <Image src="/images/bull-bear.webp" alt="A red bear and a green bull facing each other, with a lightning bolt between them" fill sizes="340px" className="object-contain mix-blend-multiply [mask-image:radial-gradient(closest-side,black_72%,transparent_100%)]" />
          </div>
        </Reveal>

        <Reveal delay={0.15}>
          <div className="relative rounded-2xl border border-line bg-white p-2 shadow-lift">
            <TradingViewWidget
              scriptSrc="https://s3.tradingview.com/external-embedding/embed-widget-market-quotes.js"
              config={quotesConfig}
              className="h-[470px] rounded-xl"
            />
          </div>
          <p className="mt-3 text-center text-xs text-muted">Quotes may be delayed. For information only, not a trading signal.</p>
        </Reveal>
      </div>
    </section>
  );
}
