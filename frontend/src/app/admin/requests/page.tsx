import { Download } from "lucide-react";
import { adminGet } from "@/lib/admin-api";
import type { AdminLead } from "@/lib/api";

const fmt = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short", timeZone: "UTC" });

export default async function AdminRequests() {
  const leads = await adminGet<AdminLead[]>("/leads");
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold">Agent requests</h1>
          <p className="mt-1 max-w-2xl text-muted">
            Newest first{leads.length >= 500 ? " (showing the latest 500; the CSV has all of them)" : ""}. Contact people only in the way they chose. This is personal data: do not share it.
          </p>
        </div>
        <a href="/api-proxy/admin/leads.csv" className="inline-flex items-center gap-2 rounded-full bg-forest px-6 py-3 text-sm font-bold text-white hover:bg-emerald hover:text-forest">
          <Download className="h-4 w-4" aria-hidden="true" /> Download CSV
        </a>
      </div>
      <ul className="space-y-4">
        {leads.map((l) => (
          <li key={l.id} className="rounded-2xl border border-line bg-white p-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="font-display text-lg font-bold">{l.name}</p>
                <p className="text-xs text-muted">
                  {l.created_at ? `${fmt.format(new Date(l.created_at))} UTC` : ""}
                  {l.source ? ` · from "${l.source}"` : ""}
                  {l.country ? ` · ${l.country}` : ""}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
                {l.preferred_contact && <span className="rounded-full bg-emerald/15 px-3 py-1 text-emerald-dark">Prefers {l.preferred_contact}</span>}
                <span className={l.sent_to_sheet ? "rounded-full bg-sage px-3 py-1 text-muted" : "rounded-full bg-gold/20 px-3 py-1"}>{l.sent_to_sheet ? "In the sheet" : "Not in the sheet"}</span>
              </div>
            </div>
            <dl className="mt-4 grid gap-x-8 gap-y-2 text-sm sm:grid-cols-2 lg:grid-cols-3">
              {[
                ["WhatsApp", l.whatsapp],
                ["Phone", l.phone],
                ["Telegram", l.telegram ? `@${l.telegram}` : ""],
                ["Email", l.email],
                ["Date of birth", l.date_of_birth ?? ""],
                ["Gender", l.gender],
                ["Interested in", l.interests.join(", ")],
              ]
                .filter(([, v]) => v)
                .map(([k, v]) => (
                  <div key={k}>
                    <dt className="text-xs font-bold uppercase tracking-wider text-muted">{k}</dt>
                    <dd className="break-words">{v}</dd>
                  </div>
                ))}
            </dl>
            {l.message && <p className="mt-4 whitespace-pre-wrap rounded-xl bg-sage p-4 text-sm">{l.message}</p>}
          </li>
        ))}
        {!leads.length && <li className="rounded-2xl border border-dashed border-line bg-white p-10 text-center text-muted">No requests yet.</li>}
      </ul>
    </div>
  );
}
