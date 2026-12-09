import { cookies } from "next/headers";
import { SESSION_COOKIE } from "@/config/access";
import { API_BASE_URL } from "@/lib/api";

/** Server-side read of an admin API route, sending the administrator's own login cookie. Never cached. */
export async function adminGet<T>(path: string): Promise<T> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value ?? "";
  const res = await fetch(`${API_BASE_URL}/api/admin${path}`, {
    headers: { cookie: `${SESSION_COOKIE}=${token}` },
    cache: "no-store",
    signal: AbortSignal.timeout(10000),
  });
  if (!res.ok) throw new Error(`Admin API ${path} answered ${res.status}`);
  return (await res.json()) as T;
}
