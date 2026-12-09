import { AuthForm } from "@/components/auth/auth-form";
import { AuthShell } from "@/components/auth/auth-shell";
import { safeNext } from "@/config/access";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({ title: "Log in", description: "Log in to your free member account.", path: "/login", noindex: true });

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string | string[] }> }) {
  const sp = await searchParams;
  const raw = Array.isArray(sp.next) ? sp.next[0] : sp.next;
  return (
    <AuthShell title="Log in" lede="Welcome back.">
      <AuthForm mode="login" next={safeNext(raw)} />
    </AuthShell>
  );
}
