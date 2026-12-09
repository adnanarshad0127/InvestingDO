import { AuthForm } from "@/components/auth/auth-form";
import { AuthShell } from "@/components/auth/auth-shell";
import { safeNext } from "@/config/access";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({ title: "Create a free account", description: "Create a free member account.", path: "/signup", noindex: true });

type SP = { next?: string | string[]; source?: string | string[] };
const one = (v?: string | string[]) => (Array.isArray(v) ? v[0] : v);

export default async function SignupPage({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  return (
    <AuthShell title="Create a free account" lede="It takes a minute and costs nothing.">
      <AuthForm mode="signup" next={safeNext(one(sp.next))} source={(one(sp.source) ?? "").slice(0, 60)} />
    </AuthShell>
  );
}
