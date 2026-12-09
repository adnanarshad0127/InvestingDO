import type { Broker } from "@/lib/api";
import type { Faq } from "@/components/faq-list";
import { formatPips, formatUsd } from "@/lib/broker-format";

/**
 * FAQ for a review page. Template answers are only written from fields that are filled in,
 * so nothing is ever made up; the owner's own Q&As from the admin screen come first.
 */
export function brokerFaq(b: Broker): Faq[] {
  const own = b.faq.map((f) => ({ q: f.question, a: f.answer }));
  const out: Faq[] = [...own];
  if (b.min_deposit_usd !== null) {
    out.push({ q: `What is the minimum deposit at ${b.name}?`, a: `${b.name} lists a minimum deposit of ${formatUsd(b.min_deposit_usd)}. Check the broker's site for the current figure, which can differ by account type and payment method.` });
  }
  if (b.regulators.length) {
    out.push({ q: `Is ${b.name} regulated?`, a: `We list these regulators for ${b.name}: ${b.regulators.join(", ")}. Verify the licence on each regulator's own public register before you deposit.` });
  }
  if (b.max_leverage.trim()) {
    out.push({ q: `How much leverage does ${b.name} offer?`, a: `${b.name} lists ${b.max_leverage}. Higher leverage increases risk as well as potential gains, and the limit that applies to you depends on where you live and your client category.` });
  }
  if (b.spread_eurusd_pips !== null) {
    out.push({ q: `What is the typical EUR/USD spread at ${b.name}?`, a: `${b.name} lists a typical EUR/USD spread of ${formatPips(b.spread_eurusd_pips)}. Spreads change with market conditions and account type, so treat this as a guide.` });
  }
  return out;
}
