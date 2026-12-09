"use client";

import { useState } from "react";
import { Loader2, Pencil, Plus, Trash2 } from "lucide-react";
import { Field, TextArea, TextInput, Toggle, inputCls } from "./form-bits";
import { adminApi, refreshPublicPages } from "@/lib/admin-client";
import { ClientApiError } from "@/lib/client-api";
import type { Bonus } from "@/lib/api";
import { cn } from "@/lib/utils";

const TYPES = ["Welcome", "No-deposit", "Deposit match", "Cashback", "Promotion"];
type BrokerOption = { id: number; name: string };
type Draft = {
  id: number | null; broker_id: string; broker_name: string; bonus_type: string; headline: string; summary: string;
  terms: { label: string; value: string }[]; source_url: string; expires_on: string; last_verified_on: string;
  is_active: boolean; is_sample: boolean; sort_order: string;
};

const blank = (): Draft => ({
  id: null, broker_id: "", broker_name: "", bonus_type: "Welcome", headline: "", summary: "", terms: [], source_url: "",
  expires_on: "", last_verified_on: "", is_active: true, is_sample: false, sort_order: "100",
});

const fromBonus = (b: Bonus): Draft => ({
  id: b.id, broker_id: b.broker_id?.toString() ?? "", broker_name: b.broker_id ? "" : b.broker_name, bonus_type: b.bonus_type,
  headline: b.headline, summary: b.summary, terms: b.terms.map((t) => ({ ...t })), source_url: b.source_url,
  expires_on: b.expires_on ?? "", last_verified_on: b.last_verified_on ?? "", is_active: b.is_active, is_sample: b.is_sample,
  sort_order: String(b.sort_order),
});

export function BonusManager({ initial, brokers }: { initial: Bonus[]; brokers: BrokerOption[] }) {
  const [rows, setRows] = useState(initial);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [busy, setBusy] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [fieldErr, setFieldErr] = useState<Record<string, string>>({});

  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setDraft((d) => (d ? { ...d, [k]: v } : d));

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!draft) return;
    setBusy(true);
    setError("");
    setFieldErr({});
    const body = {
      broker_id: draft.broker_id ? Number(draft.broker_id) : null,
      broker_name: draft.broker_id ? "" : draft.broker_name.trim(),
      bonus_type: draft.bonus_type, headline: draft.headline.trim(), summary: draft.summary.trim(),
      terms: draft.terms.filter((t) => t.label.trim() && t.value.trim()).map((t) => ({ label: t.label.trim(), value: t.value.trim() })),
      source_url: draft.source_url.trim(), expires_on: draft.expires_on || null, last_verified_on: draft.last_verified_on || null,
      is_active: draft.is_active, is_sample: draft.is_sample, sort_order: Math.max(0, Math.round(Number(draft.sort_order) || 100)),
    };
    try {
      const saved = draft.id
        ? await adminApi<Bonus>(`/admin/bonuses/${draft.id}`, { method: "PUT", json: body })
        : await adminApi<Bonus>("/admin/bonuses", { method: "POST", json: body });
      setRows((r) => (draft.id ? r.map((x) => (x.id === saved.id ? saved : x)) : [...r, saved]));
      setDraft(null);
      await refreshPublicPages();
    } catch (ex) {
      if (ex instanceof ClientApiError) {
        setError(ex.message);
        setFieldErr(ex.fieldErrors);
      } else setError("Could not save. Try again.");
    } finally {
      setBusy(false);
    }
  }

  async function remove(id: number) {
    setBusy(true);
    setError("");
    try {
      await adminApi<void>(`/admin/bonuses/${id}`, { method: "DELETE" });
      setRows((r) => r.filter((x) => x.id !== id));
      setConfirmDelete(null);
      await refreshPublicPages();
    } catch (ex) {
      setError(ex instanceof ClientApiError ? ex.message : "Could not delete. Try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-8">
      {error && !draft && (
        <p role="alert" className="rounded-xl border border-down/30 bg-down/5 px-4 py-3 text-sm font-medium text-down">
          {error}
        </p>
      )}

      {!draft && (
        <button type="button" onClick={() => { setDraft(blank()); setError(""); setFieldErr({}); }} className="inline-flex items-center gap-2 rounded-full bg-emerald px-6 py-3 text-sm font-bold text-forest hover:bg-emerald-dark hover:text-white">
          <Plus className="h-4 w-4" aria-hidden="true" /> Add a bonus
        </button>
      )}

      {draft && (
        <form onSubmit={save} className="space-y-6 rounded-2xl border border-emerald/40 bg-white p-6 sm:p-8">
          <h2 className="font-display text-xl font-bold">{draft.id ? "Edit bonus" : "New bonus"}</h2>
          {error && <p role="alert" className="rounded-xl border border-down/30 bg-down/5 px-4 py-3 text-sm font-medium text-down">{error}</p>}
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Broker" hint="Pick a broker from your list, or leave empty and type a name below.">
              {(id) => (
                <select id={id} value={draft.broker_id} onChange={(e) => set("broker_id", e.target.value)} className={inputCls}>
                  <option value="">Not in my list</option>
                  {brokers.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
                </select>
              )}
            </Field>
            {!draft.broker_id && <TextInput label="Broker name" value={draft.broker_name} error={fieldErr.broker_name} onChange={(v) => set("broker_name", v)} />}
            <Field label="Type">
              {(id) => (
                <select id={id} value={draft.bonus_type} onChange={(e) => set("bonus_type", e.target.value)} className={inputCls}>
                  {TYPES.map((t) => <option key={t}>{t}</option>)}
                </select>
              )}
            </Field>
            <TextInput label="Headline *" required wide value={draft.headline} error={fieldErr.headline} hint="For example: 50% deposit match up to 500 USD" onChange={(v) => set("headline", v)} />
            <TextArea label="Summary" rows={3} value={draft.summary} error={fieldErr.summary} onChange={(v) => set("summary", v)} />
            <TextInput label="Link to the official terms" wide value={draft.source_url} error={fieldErr.source_url} placeholder="https://" hint="The broker's own page with the offer terms." onChange={(v) => set("source_url", v)} />
            <TextInput label="Offer ends on" type="date" value={draft.expires_on} error={fieldErr.expires_on} hint="Expired offers disappear from the site by themselves." onChange={(v) => set("expires_on", v)} />
            <TextInput label="Terms last checked on" type="date" value={draft.last_verified_on} error={fieldErr.last_verified_on} onChange={(v) => set("last_verified_on", v)} />
            <TextInput label="Order number" type="number" value={draft.sort_order} error={fieldErr.sort_order} hint="Lower comes first." onChange={(v) => set("sort_order", v)} />
          </div>

          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-muted">Key terms</p>
            <p className="mb-3 mt-1 text-xs text-muted">For example: Minimum deposit / 100 USD, Trading volume required / 5 lots, Countries / Not available in the EU.</p>
            <div className="space-y-3">
              {draft.terms.map((t, i) => (
                <div key={i} className="grid grid-cols-[1fr_1.4fr_auto] items-center gap-3">
                  <input aria-label={`Term ${i + 1} name`} value={t.label} placeholder="Name" onChange={(e) => set("terms", draft.terms.map((x, j) => (j === i ? { ...x, label: e.target.value } : x)))} className={inputCls} />
                  <input aria-label={`Term ${i + 1} value`} value={t.value} placeholder="Value" onChange={(e) => set("terms", draft.terms.map((x, j) => (j === i ? { ...x, value: e.target.value } : x)))} className={inputCls} />
                  <button type="button" aria-label={`Remove term ${i + 1}`} onClick={() => set("terms", draft.terms.filter((_, j) => j !== i))} className="grid h-10 w-10 place-items-center rounded-full text-down hover:bg-down/10">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
            <button type="button" onClick={() => set("terms", [...draft.terms, { label: "", value: "" }])} className="mt-3 inline-flex items-center gap-2 rounded-full border border-emerald px-5 py-2 text-sm font-bold hover:bg-emerald hover:text-forest">
              <Plus className="h-4 w-4" aria-hidden="true" /> Add a term
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Toggle label="Show on the site" checked={draft.is_active} onChange={(v) => set("is_active", v)} />
            <Toggle label="This is sample data" hint="Shows a 'sample' label." checked={draft.is_sample} onChange={(v) => set("is_sample", v)} />
          </div>

          <div className="flex flex-wrap gap-3">
            <button type="submit" disabled={busy} className="inline-flex items-center gap-2.5 rounded-full bg-emerald px-8 py-3.5 text-sm font-bold text-forest hover:bg-emerald-dark hover:text-white disabled:opacity-60">
              {busy && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />} Save bonus
            </button>
            <button type="button" onClick={() => setDraft(null)} className="rounded-full border border-line px-6 py-3.5 text-sm font-semibold text-muted hover:text-ink">Cancel</button>
          </div>
        </form>
      )}

      <ul className="space-y-4">
        {rows.map((b) => (
          <li key={b.id} className={cn("rounded-2xl border border-line bg-white p-6", !b.is_active && "opacity-60")}>
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="min-w-0">
                <p className="flex flex-wrap items-center gap-2 text-xs font-bold uppercase tracking-wider text-muted">
                  {b.broker_name || "No broker"} · {b.bonus_type}
                  {b.is_sample && <span className="rounded-full bg-gold/20 px-2 py-0.5 text-[0.65rem] text-ink">Sample</span>}
                  {!b.is_active && <span className="rounded-full bg-sage px-2 py-0.5 text-[0.65rem]">Hidden</span>}
                </p>
                <p className="mt-1 font-display text-lg font-bold">{b.headline}</p>
                <p className="mt-1 text-xs text-muted">
                  {b.expires_on ? `Ends ${b.expires_on}` : "No end date"} · {b.last_verified_on ? `checked ${b.last_verified_on}` : "never checked"}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button type="button" onClick={() => { setDraft(fromBonus(b)); setError(""); setFieldErr({}); window.scrollTo({ top: 0, behavior: "smooth" }); }} className="inline-flex items-center gap-1.5 rounded-full border border-line px-4 py-2 text-xs font-bold hover:border-emerald">
                  <Pencil className="h-3.5 w-3.5" aria-hidden="true" /> Edit
                </button>
                {confirmDelete === b.id ? (
                  <>
                    <button type="button" disabled={busy} onClick={() => remove(b.id)} className="rounded-full bg-down px-4 py-2 text-xs font-bold text-white">Yes, delete</button>
                    <button type="button" onClick={() => setConfirmDelete(null)} className="rounded-full border border-line px-4 py-2 text-xs font-bold">Keep</button>
                  </>
                ) : (
                  <button type="button" onClick={() => setConfirmDelete(b.id)} className="inline-flex items-center gap-1.5 rounded-full border border-line px-4 py-2 text-xs font-bold text-down hover:border-down">
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" /> Delete
                  </button>
                )}
              </div>
            </div>
          </li>
        ))}
        {!rows.length && <li className="rounded-2xl border border-dashed border-line bg-white p-10 text-center text-muted">No bonuses yet.</li>}
      </ul>
    </div>
  );
}
