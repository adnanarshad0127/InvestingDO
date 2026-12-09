"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { LogOut, ShieldCheck, User } from "lucide-react";
import type { SessionUser } from "@/lib/api";

/** Right-hand side of the header: "Log in" for visitors, an account menu for members. */
export function UserMenu({ user, loading, onLogout }: { user: SessionUser | null; loading: boolean; onLogout: () => void }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  if (loading) return <span className="hidden h-11 w-24 sm:block" aria-hidden="true" />;

  if (!user) {
    return (
      <div className="hidden items-center gap-1 sm:flex">
        <Link href="/login" className="whitespace-nowrap rounded-full px-3 py-2.5 text-sm font-semibold text-ink transition-colors hover:text-emerald xl:px-4">
          Log in
        </Link>
        <Link href="/signup" className="whitespace-nowrap rounded-full border border-emerald px-4 py-2.5 xl:px-5 text-sm font-semibold text-ink transition-colors hover:bg-emerald hover:text-forest">
          Sign up
        </Link>
      </div>
    );
  }

  return (
    <div ref={ref} className="relative hidden sm:block">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label="Account menu"
        className="grid h-11 w-11 place-items-center rounded-full bg-forest font-display text-base font-bold uppercase text-emerald transition-colors hover:bg-emerald hover:text-forest"
      >
        {user.email.charAt(0)}
      </button>
      {open && (
        <div role="menu" className="absolute right-0 top-full z-50 mt-2 w-64 rounded-2xl border border-line bg-white p-2 shadow-lift">
          <p className="truncate px-4 py-3 text-xs text-muted">
            <User className="mr-1.5 inline h-3.5 w-3.5" aria-hidden="true" />
            {user.email}
          </p>
          {user.is_admin && (
            <Link role="menuitem" href="/admin" onClick={() => setOpen(false)} className="flex items-center gap-2.5 rounded-xl px-4 py-3 text-sm font-semibold text-ink hover:bg-sage">
              <ShieldCheck className="h-4 w-4 text-emerald" aria-hidden="true" /> Admin
            </Link>
          )}
          <button
            type="button"
            role="menuitem"
            onClick={onLogout}
            className="flex w-full items-center gap-2.5 rounded-xl px-4 py-3 text-left text-sm font-semibold text-ink hover:bg-sage"
          >
            <LogOut className="h-4 w-4 text-emerald" aria-hidden="true" /> Log out
          </button>
        </div>
      )}
    </div>
  );
}
