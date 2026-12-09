import type { Broker } from "@/lib/api";
import { buildDescription, pickTitle } from "@/lib/seo";

/*
  Titles and descriptions for the pages that exist once per broker or once per pair of brokers.
  The names change the length, so each title has several wordings and the longest one that fits is used.
  Only facts that are on the page go in: the tagline, the minimum deposit when one is listed, and what the page covers.
*/

export function brokerTitle(name: string): string {
  return pickTitle([
    `${name} Review: Fees, Spreads, Regulation and Bonuses`,
    `${name} Review: Fees, Spreads and Regulation`,
    `${name} Review: Costs, Rules and Platforms`,
    `${name} Review: Costs and Regulation`,
    `${name} Broker Review: Costs and Rules`,
    `${name} Review: Costs and Safety`,
    `${name} Review and Costs`,
  ]);
}

export function brokerDescription(b: Pick<Broker, "name" | "tagline" | "min_deposit_usd">): string {
  const tagline = (b.tagline ?? "").trim();
  const withName = tagline ? `${b.name} review: ${tagline}` : "";
  const lead =
    withName && withName.length <= 160 ? withName : tagline && tagline.length <= 160 ? tagline : `${b.name} review: costs, regulation, platforms, deposits and withdrawals explained.`;
  const dep = b.min_deposit_usd;
  return buildDescription([
    lead,
    dep && dep > 0 ? `Minimum deposit from $${Number.isInteger(dep) ? dep : dep.toFixed(2)}.` : "",
    "Costs, regulation, platforms and deposits explained.",
    "Compare it with other brokers side by side.",
  ]);
}

export function pairTitle(a: string, b: string): string {
  return pickTitle([
    `${a} vs ${b}: Fees, Spreads and Regulation`,
    `${a} vs ${b}: Costs and Regulation`,
    `${a} vs ${b}: Costs Compared`,
    `${a} vs ${b}: Broker Comparison`,
    `${a} vs ${b} Comparison`,
    `${a} vs ${b}: Compared`,
    `${a} vs ${b}`,
  ]);
}

export function pairDescription(a: string, b: string): string {
  return buildDescription([
    `${a} vs ${b}: compare costs, minimum deposit, leverage, regulation, platforms and withdrawals side by side.`,
    "Each broker's full review is one click away.",
    "Both reviews are linked.",
  ]);
}
