"use client";

import Link from "next/link";
import { useState } from "react";
import { Eye, EyeOff, KeyRound, Star } from "lucide-react";
import { adminApi, refreshPublicPages } from "@/lib/admin-client";
import { ClientApiError } from "@/lib/client-api";
import type { AdminBroker } from "@/lib/api";
import { cn } from "@/lib/utils";

type Patch = Partial<Pick<AdminBroker, "is_active" | "is_partner">>;

export function BrokerAdminTable({ initial }: { initial: AdminBroker[] }) {
  const [rows, setRows] = useState(initial);
  const [busy, setBusy] = useState<number | null>(null);
  const [error, setError] = useState("");

  async function update(id: number, patch: Patch) {
    setBusy(id);
    setError("");
    try {
      const saved = await adminApi<AdminBroker>(`/admin/brokers/${id}`, { method: "PATCH", json: patch });
      setRows((r) => r.map((b) => (b.id === id ? saved : b)));
      await refreshPublicPages();
    } catch (e) {
      setError(e instanceof ClientApiError ? e.message : "Could not save. Try again.");
    } finally {
      setBusy(null);
    }
  }

  return (
    <div>
      {error && (
        <p role="alert" className="mb-4 rounded-xl border border-down/30 bg-down/5 px-4 py-3 text-sm font-medium text-down">
          {error}
        </p>
      )}
      <div className="relative overflow-x-auto rounded-2xl border border-line bg-white">
        <table className="w-full min-w-[820px] text-left text-sm">
          <thead>
            <tr className="bg-sage text-xs uppercase tracking-wider text-muted">
              <th scope="col" className="px-5 py-3 font-bold">Broker</th>
              <th scope="col" className="px-3 py-3 font-bold">On the site</th>
              <th scope="col" className="px-3 py-3 font-bold">Featured partner</th>
              <th scope="col" className="px-3 py-3 font-bold">Referral link</th>
              <th scope="col" className="px-3 py-3 text-right font-bold">Clicks 30d</th>
              <th scope="col" className="px-5 py-3 text-right font-bold">Edit</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((b) => (
              <tr key={b.id} className={cn("border-t border-line", !b.is_active && "bg-sage/60 text-muted")}>
                <th scope="row" className="px-5 py-3.5 text-left font-semibold">
                  {b.name}
                  {b.is_sample && <span className="ml-2 rounded-full bg-gold/20 px-2 py-0.5 text-[0.65rem] font-bold uppercase text-ink">Sample</span>}
                  <span className="block text-xs font-normal text-muted">/brokers/{b.slug}</span>
                </th>
                <td className="px-3 py-3.5">
                  <button
                    type="button"
                    disabled={busy === b.id}
                    onClick={() => update(b.id, { is_active: !b.is_active })}
                    aria-label={b.is_active ? `Hide ${b.name}` : `Show ${b.name}`}
                    className={cn("inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-bold", b.is_active ? "border-emerald text-emerald-dark" : "border-line text-muted")}
                  >
                    {b.is_active ? <Eye className="h-3.5 w-3.5" aria-hidden="true" /> : <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />}
                    {b.is_active ? "Shown" : "Hidden"}
                  </button>
                </td>
                <td className="px-3 py-3.5">
                  <button
                    type="button"
                    disabled={busy === b.id}
                    onClick={() => update(b.id, { is_partner: !b.is_partner })}
                    aria-pressed={b.is_partner}
                    aria-label={`Featured partner: ${b.name}`}
                    className={cn("inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-bold", b.is_partner ? "border-gold bg-gold/20 text-ink" : "border-line text-muted")}
                  >
                    <Star className="h-3.5 w-3.5" aria-hidden="true" />
                    {b.is_partner ? "Partner" : "No"}
                  </button>
                </td>
                <td className="px-3 py-3.5">
                  <span className={cn("inline-flex items-center gap-1.5 text-xs font-semibold", b.has_referral_link ? "text-emerald-dark" : "text-muted")}>
                    <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
                    {b.has_referral_link ? "Saved" : "Not set"}
                  </span>
                </td>
                <td className="px-3 py-3.5 text-right tabular-nums">{b.clicks.days_30}</td>
                <td className="px-5 py-3.5 text-right">
                  <Link href={`/admin/brokers/${b.id}`} className="font-semibold text-emerald-dark underline">
                    Edit
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
