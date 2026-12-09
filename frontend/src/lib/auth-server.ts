import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { SESSION_COOKIE } from "@/config/access";
import { API_BASE_URL, type SessionUser } from "@/lib/api";

/** The logged-in member for this request, or null. Reads the login cookie and asks the backend who it belongs to. */
export async function getServerUser(): Promise<SessionUser | null> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;
  try {
    const res = await fetch(`${API_BASE_URL}/api/auth/me`, {
      headers: { cookie: `${SESSION_COOKIE}=${token}` },
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });
    return res.ok ? ((await res.json()) as SessionUser) : null;
  } catch {
    return null;
  }
}

/** For members-only layouts. Sends logged-out visitors to /login and brings them back afterwards. */
export async function requireMember(returnTo: string): Promise<SessionUser> {
  const user = await getServerUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(returnTo)}`);
  return user;
}

/** For /admin layouts. Anyone who is not an administrator gets "not found", so the area is not advertised. */
export async function requireAdmin(): Promise<SessionUser> {
  const user = await getServerUser();
  if (!user || !user.is_admin) notFound();
  return user;
}
