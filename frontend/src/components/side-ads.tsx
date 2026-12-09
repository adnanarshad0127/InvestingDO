import { sideAdCarousel } from "@/config/banners";
import { AdCarousel } from "./ad-carousel";

/**
 * Two tall ads in the empty margins either side of ONE light section (white or sage), for screens at least 1480px wide and 760px tall.
 * Wrap a long section of a page in it:
 *
 *   <SideAdZone startAt={1}>
 *     <section className="bg-sage py-20"> ... </section>
 *   </SideAdZone>
 *
 * The ads stick near the top of the screen while the section scrolls past and leave with it, so they never sit over the dark hero,
 * the logo strip, a photo or the footer (a fixed-to-the-screen ad did, and looked wrong). Nothing is added on smaller screens.
 * Use it only around light sections that are taller than the ad (about 700px); a shorter section would cut the ads off at its edge. `startAt` is the slide the left ad opens on; give it a
 * value that differs from the page's own strip so the two do not show the same broker side by side.
 * Switch off with SIDE_ADS_ON in config/banners.ts. See that file and WEBSITE_GUIDE.md section 13.
 */
export function SideAdZone({ children, startAt = 0 }: { children: React.ReactNode; startAt?: number }) {
  const left = sideAdCarousel("left", startAt);
  const right = sideAdCarousel("right", startAt);
  if (!left || !right) return <>{children}</>;
  return (
    <div className="relative">
      {children}
      {/* The track covers the whole section. overflow-clip (not hidden) cuts anything taller than the section without breaking "sticky".
          The sticky box is as tall as an ad (680px), so when the section ends the ads ride up with its bottom edge instead of being sliced off by it. */}
      {/* It is also a size container, so a section shorter than 720px (an empty news list, a heavily filtered table) shows no ads rather than a cut-off one. */}
      <div className="pointer-events-none absolute inset-0 hidden overflow-clip [container-type:size] [@media(min-width:1480px)_and_(min-height:760px)]:block">
        <div className="sticky top-24 h-[680px] [@container(max-height:719px)]:hidden">
          <Rail side="left" carousel={left} />
          <Rail side="right" carousel={right} />
        </div>
      </div>
    </div>
  );
}

function Rail({ side, carousel }: { side: "left" | "right"; carousel: NonNullable<ReturnType<typeof sideAdCarousel>> }) {
  return (
    <aside
      aria-label="Advertisement"
      // Half the screen, minus half the 1170px page (585px), minus a 16px gap, minus the ad's own 120px.
      className={`pointer-events-auto absolute top-0 w-[120px] pt-6 ${side === "left" ? "left-[calc(50%-721px)]" : "left-[calc(50%+601px)]"}`}
    >
      <p className="mb-1 rounded bg-white px-1.5 py-0.5 text-center text-[0.6rem] font-bold uppercase tracking-widest text-muted">Advertisement</p>
      <AdCarousel carousel={carousel} dots="pill" />
    </aside>
  );
}
