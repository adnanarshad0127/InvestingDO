/**
 * Which pages need a login.
 *
 * WARNING: SESSION_COOKIE must match SESSION_COOKIE in backend/app/core/security.py.
 * Renaming it signs every member out.
 */
export const SESSION_COOKIE = "site_session";

/** Members-only pages. To lock another page: add its path here AND add a layout.tsx that calls requireMember(). */
export const MEMBER_ONLY_PATHS = ["/analysis"];

/** Administrator pages (each layout also calls requireAdmin()). */
export const ADMIN_PATHS = ["/admin"];

export function isLockedPath(pathname: string): boolean {
  return [...MEMBER_ONLY_PATHS, ...ADMIN_PATHS].some((p) => pathname === p || pathname.startsWith(`${p}/`));
}

/** Only allow redirects back to a page on this site (stops "?next=https://evil.example"). */
export function safeNext(value: string | null | undefined, fallback = "/"): string {
  if (!value || !value.startsWith("/") || value.startsWith("//") || value.includes("\\")) return fallback;
  return value;
}
