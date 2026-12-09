import type { Broker } from "@/lib/api";
import { ORG_ID, absoluteUrl } from "@/lib/seo";
import { SITE_NAME } from "@/lib/site-config";
import { brokerFaq } from "@/lib/broker-faq";

/** Structured data for a review page. A Review is only emitted for real (non-sample) brokers that have a rating. */
export function brokerSchemaItems(b: Broker): Record<string, unknown>[] {
  const items: Record<string, unknown>[] = [];
  const faq = brokerFaq(b);
  if (faq.length) {
    items.push({
      "@type": "FAQPage",
      mainEntity: faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
    });
  }
  if (!b.is_sample && b.rating !== null) {
    items.push({
      "@type": "Review",
      itemReviewed: { "@type": "FinancialService", name: b.name, ...(b.website_url ? { url: b.website_url } : {}) },
      reviewRating: { "@type": "Rating", ratingValue: b.rating, bestRating: 5, worstRating: 0 },
      author: b.reviewer_name ? { "@type": "Person", name: b.reviewer_name } : { "@type": "Organization", "@id": ORG_ID, name: SITE_NAME },
      ...(b.reviewed_on ? { datePublished: b.reviewed_on } : {}),
      url: absoluteUrl(`/brokers/${b.slug}`),
    });
  }
  return items;
}

export function brokerListSchema(brokers: Broker[]): Record<string, unknown> {
  return {
    "@type": "ItemList",
    itemListElement: brokers.map((b, i) => ({ "@type": "ListItem", position: i + 1, name: b.name, url: absoluteUrl(`/brokers/${b.slug}`) })),
  };
}
