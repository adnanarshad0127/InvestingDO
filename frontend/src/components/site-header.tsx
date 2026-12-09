"use client";

import Link from "next/link";
import { useState } from "react";
import { ChevronDown, Lock, Menu, MessageSquareText, ShieldAlert, X } from "lucide-react";
import { Kinetic } from "./fx-text";
import { Logo } from "./logo";
import { UserMenu } from "./user-menu";
import { useAuth } from "@/lib/use-auth";
import { CONTACT_EMAIL, NAV_LINKS } from "@/lib/site-config";
import { cn } from "@/lib/utils";

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const { user, loading, logout } = useAuth();
  const close = () => setOpen(false);

  return (
    <header className="relative z-50 bg-white">
      {/* Utility bar */}
      <div className="hidden border-b border-line text-[0.8rem] text-muted md:block">
        <div className="mx-auto flex max-w-[1330px] items-center justify-between gap-6 px-5 py-2.5">
          <p className="flex items-center gap-2">
            <ShieldAlert className="h-4 w-4 text-emerald" aria-hidden="true" />
            Risk warning: CFDs carry a high risk of losing money.
          </p>
          <div className="flex items-center gap-6">
            {CONTACT_EMAIL && (
              <a href={`mailto:${CONTACT_EMAIL}`} className="hover:text-emerald">
                {CONTACT_EMAIL}
              </a>
            )}
            <Link href="/disclosure" className="hover:text-emerald">
              Risk &amp; affiliate disclosure
            </Link>
          </div>
        </div>
      </div>

      {/* Main bar */}
      <div className="sticky top-0 border-b border-line bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-[1330px] items-center justify-between gap-4 px-5 py-4 xl:gap-6">
          <Logo priority />

          <nav aria-label="Main" className="hidden items-center gap-4 lg:flex xl:gap-9">
            {NAV_LINKS.map((item) => (
              <div key={item.label} className="group relative">
                <Link
                  href={item.href}
                  className="fx-navlink flex items-center gap-1.5 py-3 text-[0.95rem] font-semibold text-ink transition-colors hover:text-emerald"
                >
                  <Kinetic from={600} to={750}>
                    {item.label}
                  </Kinetic>
                  {item.children && (
                    <ChevronDown
                      className="h-4 w-4 text-emerald transition-transform duration-200 group-hover:rotate-180 group-focus-within:rotate-180"
                      aria-hidden="true"
                    />
                  )}
                </Link>
                {item.children && (
                  <div className="invisible absolute left-1/2 top-full w-72 -translate-x-1/2 pt-2 opacity-0 transition-all duration-200 group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100">
                    <ul className="rounded-2xl border border-line bg-white p-2 shadow-lift">
                      {item.children.map((child) => (
                        <li key={child.href}>
                          <Link href={child.href} className="block rounded-xl px-4 py-3 transition-colors hover:bg-sage">
                            <span className="flex items-center gap-1.5 text-sm font-semibold text-ink">
                              {child.label}
                              {child.locked && !user && <Lock className="h-3.5 w-3.5 text-muted" aria-label="Members only" />}
                            </span>
                            <span className="block text-xs text-muted">{child.hint}</span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            ))}
          </nav>

          <div className="flex items-center gap-2 xl:gap-3">
            <UserMenu user={user} loading={loading} onLogout={logout} />
            <Link
              href="/agent?source=header"
              className="group fx-shine hidden items-center gap-2.5 whitespace-nowrap rounded-full bg-emerald px-4 py-3 text-[0.75rem] xl:px-5 font-bold uppercase tracking-wide text-forest transition-colors hover:bg-emerald-dark hover:text-white md:inline-flex"
            >
              <MessageSquareText className="hidden h-4 w-4 xl:block" aria-hidden="true" />
              <Kinetic>Talk to an agent</Kinetic>
            </Link>
            <button
              type="button"
              className="grid h-11 w-11 place-items-center rounded-full border border-line text-ink lg:hidden"
              aria-expanded={open}
              aria-controls="mobile-nav"
              aria-label={open ? "Close menu" : "Open menu"}
              onClick={() => setOpen((v) => !v)}
            >
              {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile drawer */}
        <div
          id="mobile-nav"
          className={cn(
            "grid overflow-hidden border-t border-line bg-white transition-[grid-template-rows] duration-300 lg:hidden",
            open ? "grid-rows-[1fr]" : "grid-rows-[0fr] border-t-0",
          )}
        >
          <div className="min-h-0">
            <ul className="mx-auto max-w-[1330px] space-y-1 px-5 py-4">
              {NAV_LINKS.map((item) => (
                <li key={item.label}>
                  <Link href={item.href} onClick={close} className="block rounded-xl px-3 py-3 font-semibold text-ink hover:bg-sage">
                    {item.label}
                  </Link>
                  {item.children && (
                    <ul className="ml-3 border-l border-line pl-3">
                      {item.children.map((child) => (
                        <li key={child.href}>
                          <Link href={child.href} onClick={close} className="block rounded-lg px-3 py-2 text-sm text-muted hover:text-emerald">
                            {child.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              ))}
              <li className="flex flex-wrap gap-2 border-t border-line pt-4">
                <Link href="/agent?source=header" onClick={close} className="rounded-full bg-emerald px-5 py-3 text-sm font-bold text-forest">
                  Talk to an agent
                </Link>
                {!loading && !user && (
                  <>
                    <Link href="/login" onClick={close} className="rounded-full border border-line px-5 py-3 text-sm font-semibold text-ink">
                      Log in
                    </Link>
                    <Link href="/signup" onClick={close} className="rounded-full border border-emerald px-5 py-3 text-sm font-semibold text-ink">
                      Sign up
                    </Link>
                  </>
                )}
                {user && (
                  <>
                    {user.is_admin && (
                      <Link href="/admin" onClick={close} className="rounded-full border border-line px-5 py-3 text-sm font-semibold text-ink">
                        Admin
                      </Link>
                    )}
                    <button type="button" onClick={logout} className="rounded-full border border-line px-5 py-3 text-sm font-semibold text-ink">
                      Log out
                    </button>
                  </>
                )}
              </li>
            </ul>
          </div>
        </div>
      </div>
    </header>
  );
}
