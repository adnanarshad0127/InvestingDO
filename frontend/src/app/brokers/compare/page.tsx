import { BrokerPicker } from "@/components/broker-picker";
import { JsonLd } from "@/components/json-ld";
import { BannerSlot } from "@/components/banner-slot";
import { PageHero } from "@/components/page-hero";
import { getBrokersSafe } from "@/lib/api";
import { pageMetadata, pageSchema } from "@/lib/seo";

export const dynamic = "force-dynamic";

const TITLE = "Compare Two Forex Brokers Side by Side";
const DESCRIPTION = "Pick any two brokers and see their costs, regulation, platforms and deposit details side by side on one page, then open either full review.";

export const metadata = pageMetadata({ title: TITLE, description: DESCRIPTION, path: "/brokers/compare" });

export default async function ComparePage() {
  const { brokers, error } = await getBrokersSafe();
  return (
    <>
      <JsonLd
        data={pageSchema({
          name: TITLE,
          description: DESCRIPTION,
          path: "/brokers/compare",
          crumbs: [
            { name: "Home", path: "/" },
            { name: "Brokers", path: "/brokers" },
            { name: "Compare", path: "/brokers/compare" },
          ],
        })}
      />
      <PageHero crumb="Compare" eyebrow="Broker comparison" title={TITLE} lede="Choose two brokers to see how they differ on costs, regulation, platforms and deposits." />
      {/* Advertising: a strip above the comparison (config/banners.ts, slot "compare-wide"). */}
      <BannerSlot name="compare-wide" band="bg-white" />
      <section className="bg-sage py-16">
        <div className="mx-auto max-w-[900px] px-5">
          {error || brokers.length < 2 ? (
            <p className="rounded-2xl border border-dashed border-sage-deep bg-white p-10 text-center text-muted">
              {error ? "The broker list is temporarily unavailable. Please try again in a minute." : "At least two brokers need to be listed before you can compare them."}
            </p>
          ) : (
            <BrokerPicker brokers={brokers} />
          )}
        </div>
      </section>
    </>
  );
}
