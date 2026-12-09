/** Referral-link helpers that are safe to use in both server and browser code. */

export const BROKER_LINK_REL = "noopener sponsored nofollow";

/** Every Apply / Open account button must use this so the click is counted (and the referral link stays in the database). */
export function getRegisterUrl(broker: { slug: string } | string, source: string): string {
  const slug = typeof broker === "string" ? broker : broker.slug;
  return `/go/${encodeURIComponent(slug)}?src=${encodeURIComponent(source)}`;
}
