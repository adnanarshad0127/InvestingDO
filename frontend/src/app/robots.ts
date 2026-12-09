import type { MetadataRoute } from "next";
import { BASE_URL } from "@/lib/site-config";

/*
  What search engines may fetch. Only places that are not pages are blocked:
    /admin/      the owner's area
    /api-proxy/  the site's own data calls
    /go/         the apply-button redirects (they count a click, then leave the site)
  Pages that must stay out of search results (login, sign-up, members' tools, news) are NOT blocked here on purpose:
  a crawler has to be able to open a page to read its "noindex" instruction. Blocking them would keep the instruction
  unread and could leave the address listed without a description.
*/
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/admin/", "/api-proxy/", "/go/"] },
    sitemap: `${BASE_URL}/sitemap.xml`,
  };
}
