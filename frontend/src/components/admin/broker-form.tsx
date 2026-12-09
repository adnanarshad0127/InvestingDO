"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Loader2, Plus, Trash2 } from "lucide-react";
import { Field, Section, TextArea, TextInput, Toggle, fromLines, inputCls, toLines } from "./form-bits";
import { adminApi, refreshPublicPages } from "@/lib/admin-client";
import { ClientApiError } from "@/lib/client-api";
import type { AdminBroker, FaqItem } from "@/lib/api";

type State = {
  name: string; slug: string; website_url: string; affiliate_ib_link: string; logo_path: string; tagline: string;
  is_active: boolean; is_partner: boolean; is_sample: boolean; sort_order: string; rating: string;
  founded_year: string; headquarters: string; regulators: string; min_deposit_usd: string; max_leverage: string;
  spread_eurusd_pips: string; commission: string; deposit_fee: string; withdrawal_fee: string; inactivity_fee: string;
  withdrawal_speed: string; welcome_bonus: string; platforms: string; instruments: string; deposit_methods: string;
  summary: string; verdict: string; pros: string; cons: string; red_flags: string; faq: FaqItem[];
  reviewer_name: string; reviewed_on: string;
};

const slugify = (s: string) => s.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80);
const num = (v: string): number | null => (v.trim() === "" || Number.isNaN(Number(v)) ? null : Number(v));

function initial(b?: AdminBroker): State {
  return {
    name: b?.name ?? "", slug: b?.slug ?? "", website_url: b?.website_url ?? "", affiliate_ib_link: b?.affiliate_ib_link ?? "",
    logo_path: b?.logo_path ?? "", tagline: b?.tagline ?? "", is_active: b?.is_active ?? true, is_partner: b?.is_partner ?? false,
    is_sample: b?.is_sample ?? false, sort_order: String(b?.sort_order ?? 100), rating: b?.rating?.toString() ?? "",
    founded_year: b?.founded_year?.toString() ?? "", headquarters: b?.headquarters ?? "", regulators: fromLines(b?.regulators),
    min_deposit_usd: b?.min_deposit_usd?.toString() ?? "", max_leverage: b?.max_leverage ?? "",
    spread_eurusd_pips: b?.spread_eurusd_pips?.toString() ?? "", commission: b?.commission ?? "", deposit_fee: b?.deposit_fee ?? "",
    withdrawal_fee: b?.withdrawal_fee ?? "", inactivity_fee: b?.inactivity_fee ?? "", withdrawal_speed: b?.withdrawal_speed ?? "",
    welcome_bonus: b?.welcome_bonus ?? "", platforms: fromLines(b?.platforms), instruments: fromLines(b?.instruments),
    deposit_methods: fromLines(b?.deposit_methods), summary: b?.summary ?? "", verdict: b?.verdict ?? "", pros: fromLines(b?.pros),
    cons: fromLines(b?.cons), red_flags: fromLines(b?.red_flags), faq: b?.faq ?? [], reviewer_name: b?.reviewer_name ?? "",
    reviewed_on: b?.reviewed_on ?? "",
  };
}

export function BrokerForm({ broker }: { broker?: AdminBroker }) {
  const router = useRouter();
  const editing = !!broker;
  const [f, setF] = useState<State>(() => initial(broker));
  const [slugTouched, setSlugTouched] = useState(editing);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [fieldErr, setFieldErr] = useState<Record<string, string>>({});
  const [saved, setSaved] = useState(false);

  const set = <K extends keyof State>(k: K, v: State[K]) => {
    setSaved(false);
    setF((s) => ({ ...s, [k]: v }));
  };
  const err = (k: string) => fieldErr[k];

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    setFieldErr({});
    setSaved(false);
    const body = {
      slug: f.slug.trim(), name: f.name.trim(), website_url: f.website_url.trim(),
      affiliate_ib_link: f.affiliate_ib_link.trim() || null, logo_path: f.logo_path.trim(),
      is_active: f.is_active, is_partner: f.is_partner, is_sample: f.is_sample,
      sort_order: Math.max(0, Math.round(num(f.sort_order) ?? 100)), rating: num(f.rating), tagline: f.tagline.trim(),
      founded_year: num(f.founded_year), headquarters: f.headquarters.trim(), regulators: toLines(f.regulators),
      min_deposit_usd: num(f.min_deposit_usd), max_leverage: f.max_leverage.trim(), spread_eurusd_pips: num(f.spread_eurusd_pips),
      commission: f.commission.trim(), deposit_fee: f.deposit_fee.trim(), withdrawal_fee: f.withdrawal_fee.trim(),
      inactivity_fee: f.inactivity_fee.trim(), withdrawal_speed: f.withdrawal_speed.trim(), welcome_bonus: f.welcome_bonus.trim(),
      platforms: toLines(f.platforms), instruments: toLines(f.instruments), deposit_methods: toLines(f.deposit_methods),
      summary: f.summary.trim(), verdict: f.verdict.trim(), pros: toLines(f.pros), cons: toLines(f.cons), red_flags: toLines(f.red_flags),
      faq: f.faq.filter((q) => q.question.trim() && q.answer.trim()).map((q) => ({ question: q.question.trim(), answer: q.answer.trim() })),
      reviewer_name: f.reviewer_name.trim(), reviewed_on: f.reviewed_on || null,
    };
    try {
      const out = editing
        ? await adminApi<AdminBroker>(`/admin/brokers/${broker.id}`, { method: "PUT", json: body })
        : await adminApi<AdminBroker>("/admin/brokers", { method: "POST", json: body });
      await refreshPublicPages();
      if (editing) {
        setSaved(true);
        setF(initial(out));
        router.refresh();
      } else {
        router.push(`/admin/brokers/${out.id}`);
      }
    } catch (ex) {
      if (ex instanceof ClientApiError) {
        setError(ex.message);
        setFieldErr(ex.fieldErrors);
      } else setError("Could not save. Try again.");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } finally {
      setBusy(false);
    }
  }

  const updateFaq = (i: number, patch: Partial<FaqItem>) => set("faq", f.faq.map((q, j) => (j === i ? { ...q, ...patch } : q)));

  return (
    <form onSubmit={onSubmit} className="space-y-8">
      {error && (
        <p role="alert" className="rounded-xl border border-down/30 bg-down/5 px-4 py-3 text-sm font-medium text-down">
          {error}
        </p>
      )}
      {saved && (
        <p role="status" className="rounded-xl border border-emerald/40 bg-emerald/10 px-4 py-3 text-sm font-semibold text-emerald-dark">
          Saved. The public pages are updated.
        </p>
      )}

      <Section title="Basics">
        <TextInput label="Broker name *" value={f.name} required error={err("name")} onChange={(v) => { set("name", v); if (!slugTouched) set("slug", slugify(v)); }} />
        <TextInput label="Web address (slug) *" value={f.slug} required error={err("slug")} hint="Used in the page address: /brokers/<slug>. Lowercase letters, numbers and hyphens." onChange={(v) => { setSlugTouched(true); set("slug", v); }} />
        <TextInput label="Broker's own website" value={f.website_url} error={err("website_url")} placeholder="https://" hint="Where Apply goes while there is no referral link." onChange={(v) => set("website_url", v)} />
        <TextInput label="Logo file" value={f.logo_path} error={err("logo_path")} placeholder="/images/brokers/name.webp" hint="Leave empty to use the standard logo for this broker. To use a different one, put the file in the project's public/images/brokers folder first." onChange={(v) => set("logo_path", v)} />
        <TextInput label="One-line description" wide value={f.tagline} error={err("tagline")} onChange={(v) => set("tagline", v)} />
        <Toggle label="Show on the site" hint="Untick to hide it everywhere without deleting anything." checked={f.is_active} onChange={(v) => set("is_active", v)} />
        <Toggle label="Featured partner" hint="Shown first and labelled as a partner on the site." checked={f.is_partner} onChange={(v) => set("is_partner", v)} />
        <Toggle label="This is sample data" hint="Shows a 'sample' label. Untick only when every figure is real and checked." checked={f.is_sample} onChange={(v) => set("is_sample", v)} />
        <TextInput label="Order number" type="number" value={f.sort_order} error={err("sort_order")} hint="Lower numbers come first within the same group." onChange={(v) => set("sort_order", v)} />
        <TextInput label="Rating (0 to 5)" type="number" step="0.1" value={f.rating} error={err("rating")} hint="Leave empty if you have not rated it." onChange={(v) => set("rating", v)} />
      </Section>

      <Section title="Referral link" hint="Your affiliate / IB link. It is saved on the server and is never sent to visitors' browsers: the Apply button goes to /go/<slug>, which counts the click and then redirects here.">
        <TextInput label="Referral link (https only)" wide value={f.affiliate_ib_link} error={err("affiliate_ib_link")} placeholder="https://" onChange={(v) => set("affiliate_ib_link", v)} />
        {editing && broker && (
          <p className="text-sm text-muted sm:col-span-2">
            Clicks: today {broker.clicks.today}, 7 days {broker.clicks.days_7}, 30 days {broker.clicks.days_30}, all time {broker.clicks.total}.
          </p>
        )}
      </Section>

      <Section title="Key facts" hint="Copy these from the broker's own published information and note the date in the review section below.">
        <TextInput label="Founded (year)" type="number" value={f.founded_year} error={err("founded_year")} onChange={(v) => set("founded_year", v)} />
        <TextInput label="Headquarters" value={f.headquarters} error={err("headquarters")} onChange={(v) => set("headquarters", v)} />
        <TextArea label="Regulators" rows={3} value={f.regulators} error={err("regulators")} hint="One per line, for example the regulator's name and the licence number." onChange={(v) => set("regulators", v)} />
        <TextInput label="Minimum deposit (USD)" type="number" step="any" value={f.min_deposit_usd} error={err("min_deposit_usd")} onChange={(v) => set("min_deposit_usd", v)} />
        <TextInput label="Maximum leverage" value={f.max_leverage} error={err("max_leverage")} placeholder="for example 1:30" onChange={(v) => set("max_leverage", v)} />
        <TextInput label="EUR/USD spread (pips)" type="number" step="any" value={f.spread_eurusd_pips} error={err("spread_eurusd_pips")} hint="Typical or average, not the best case." onChange={(v) => set("spread_eurusd_pips", v)} />
        <TextInput label="Commission" value={f.commission} error={err("commission")} onChange={(v) => set("commission", v)} />
        <TextInput label="Deposit fee" value={f.deposit_fee} error={err("deposit_fee")} onChange={(v) => set("deposit_fee", v)} />
        <TextInput label="Withdrawal fee" value={f.withdrawal_fee} error={err("withdrawal_fee")} onChange={(v) => set("withdrawal_fee", v)} />
        <TextInput label="Inactivity fee" value={f.inactivity_fee} error={err("inactivity_fee")} onChange={(v) => set("inactivity_fee", v)} />
        <TextInput label="Withdrawal speed" value={f.withdrawal_speed} error={err("withdrawal_speed")} onChange={(v) => set("withdrawal_speed", v)} />
        <TextInput label="Welcome bonus (short)" value={f.welcome_bonus} error={err("welcome_bonus")} hint="Full terms belong in the Bonuses tab." onChange={(v) => set("welcome_bonus", v)} />
        <TextArea label="Platforms" rows={3} value={f.platforms} error={err("platforms")} hint="One per line." onChange={(v) => set("platforms", v)} />
        <TextArea label="Instruments" rows={3} value={f.instruments} error={err("instruments")} hint="One per line, for example Forex, Indices, Metals." onChange={(v) => set("instruments", v)} />
        <TextArea label="Deposit methods" rows={3} value={f.deposit_methods} error={err("deposit_methods")} hint="One per line." onChange={(v) => set("deposit_methods", v)} />
      </Section>

      <Section title="Review" hint="Write only what you have checked. Leave a box empty rather than guess.">
        <TextArea label="Summary" rows={6} value={f.summary} error={err("summary")} onChange={(v) => set("summary", v)} />
        <TextArea label="Verdict" rows={3} value={f.verdict} error={err("verdict")} onChange={(v) => set("verdict", v)} />
        <TextArea label="Pros" rows={4} value={f.pros} error={err("pros")} hint="One per line." onChange={(v) => set("pros", v)} />
        <TextArea label="Cons" rows={4} value={f.cons} error={err("cons")} hint="One per line." onChange={(v) => set("cons", v)} />
        <TextArea label="Red flags" rows={3} value={f.red_flags} error={err("red_flags")} hint="Warnings readers should know about, one per line. Leave empty if there are none." onChange={(v) => set("red_flags", v)} />
        <TextInput label="Reviewed by" value={f.reviewer_name} error={err("reviewer_name")} hint="A real person or team name, or leave empty. It is shown on the review." onChange={(v) => set("reviewer_name", v)} />
        <TextInput label="Details last checked on" type="date" value={f.reviewed_on} error={err("reviewed_on")} hint="The date you last compared these facts with the broker's own site." onChange={(v) => set("reviewed_on", v)} />
      </Section>

      <Section title="Questions and answers" hint="Shown on the review page, and given to search engines as an FAQ.">
        <div className="space-y-5 sm:col-span-2">
          {f.faq.map((q, i) => (
            <div key={i} className="rounded-xl border border-line p-4">
              <div className="grid gap-4">
                <Field label={`Question ${i + 1}`}>{(id) => <input id={id} value={q.question} onChange={(e) => updateFaq(i, { question: e.target.value })} className={inputCls} />}</Field>
                <Field label="Answer">{(id) => <textarea id={id} rows={3} value={q.answer} onChange={(e) => updateFaq(i, { answer: e.target.value })} className={inputCls} />}</Field>
              </div>
              <button type="button" onClick={() => set("faq", f.faq.filter((_, j) => j !== i))} className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-down">
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" /> Remove this question
              </button>
            </div>
          ))}
          <button type="button" onClick={() => set("faq", [...f.faq, { question: "", answer: "" }])} className="inline-flex items-center gap-2 rounded-full border border-emerald px-5 py-2.5 text-sm font-bold hover:bg-emerald hover:text-forest">
            <Plus className="h-4 w-4" aria-hidden="true" /> Add a question
          </button>
        </div>
      </Section>

      <div className="sticky bottom-4 z-10 flex flex-wrap items-center gap-4 rounded-2xl border border-line bg-white/95 p-4 shadow-lift backdrop-blur">
        <button type="submit" disabled={busy} className="inline-flex items-center gap-2.5 rounded-full bg-emerald px-8 py-3.5 text-sm font-bold text-forest hover:bg-emerald-dark hover:text-white disabled:opacity-60">
          {busy && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
          {editing ? "Save changes" : "Add broker"}
        </button>
        <Link href="/admin/brokers" className="text-sm font-semibold text-muted hover:text-ink">
          Back to the list
        </Link>
        {editing && f.is_active && (
          <Link href={`/brokers/${f.slug}`} target="_blank" className="ml-auto text-sm font-semibold text-emerald-dark underline">
            View the public page
          </Link>
        )}
      </div>
    </form>
  );
}
