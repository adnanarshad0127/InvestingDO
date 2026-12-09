"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const TABS = [
  { href: "/admin", label: "Overview", exact: true },
  { href: "/admin/brokers", label: "Brokers" },
  { href: "/admin/bonuses", label: "Bonuses" },
  { href: "/admin/requests", label: "Agent requests" },
  { href: "/admin/users", label: "Members" },
];

export function AdminNav() {
  const path = usePathname();
  return (
    <nav aria-label="Admin" className="flex gap-1 overflow-x-auto no-scrollbar">
      {TABS.map((t) => {
        const on = t.exact ? path === t.href : path.startsWith(t.href);
        return (
          <Link
            key={t.href}
            href={t.href}
            aria-current={on ? "page" : undefined}
            className={cn("shrink-0 rounded-full px-5 py-2.5 text-sm font-semibold transition-colors", on ? "bg-emerald text-forest" : "text-white/75 hover:text-white")}
          >
            {t.label}
          </Link>
        );
      })}
    </nav>
  );
}
