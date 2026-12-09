import type { Metadata } from "next";
import { requireMember } from "@/lib/auth-server";

export const metadata: Metadata = { robots: { index: false, follow: false } };

// Members only. proxy.ts redirects visitors with no login cookie; this checks the cookie is really valid.
export default async function AnalysisLayout({ children }: { children: React.ReactNode }) {
  await requireMember("/analysis");
  return children;
}
