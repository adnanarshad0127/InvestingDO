"use client";

import Link from "next/link";
import { useState } from "react";
import { CheckCircle2, Loader2 } from "lucide-react";
import { api, ClientApiError } from "@/lib/client-api";
import { COUNTRIES, toInternational } from "@/lib/countries";
import { cn } from "@/lib/utils";

const INTERESTS = [
  { id: "forex", label: "Forex" },
  { id: "indices", label: "Indices" },
  { id: "stocks", label: "Stocks" },
  { id: "commodities", label: "Gold & oil" },
  { id: "crypto", label: "Crypto" },
  { id: "learning", label: "Learning to trade" },
  { id: "bonuses", label: "Bonuses" },
];
const CONTACTS = [
  { id: "whatsapp", label: "WhatsApp" },
  { id: "telegram", label: "Telegram" },
  { id: "phone", label: "Phone call" },
  { id: "email", label: "Email" },
];

const input = "w-full rounded-xl border border-line bg-white px-4 py-3 text-sm text-ink outline-none transition-colors placeholder:text-muted/60 focus:border-emerald";
const label = "block text-xs font-bold uppercase tracking-wider text-muted";

function Field({ name, title, error, hint, children }: { name: string; title: string; error?: string; hint?: string; children: React.ReactNode }) {
  return (
    <div>
      <label htmlFor={name} className={label}>
        {title}
      </label>
      <div className="mt-2">{children}</div>
      {hint && !error && <p className="mt-1.5 text-xs text-muted">{hint}</p>}
      {error && (
        <p id={`${name}-error`} role="alert" className="mt-1.5 text-xs font-medium text-down">
          {error}
        </p>
      )}
    </div>
  );
}

/** "Get matched with an agent": saves the request for a human agent to follow up. */
export function AgentRequestForm({ source = "", whatsappUrl = "" }: { source?: string; whatsappUrl?: string }) {
  const [country, setCountry] = useState("");
  const [interests, setInterests] = useState<string[]>([]);
  const [preferred, setPreferred] = useState("whatsapp");
  const [status, setStatus] = useState<"idle" | "sending" | "done">("idle");
  const [error, setError] = useState("");
  const [fields, setFields] = useState<Record<string, string>>({});

  const dial = COUNTRIES.find((c) => c.name === country)?.dial ?? "";

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const get = (k: string) => String(f.get(k) ?? "").trim();
    setStatus("sending");
    setError("");
    setFields({});
    try {
      await api("/leads", {
        method: "POST",
        json: {
          name: get("name"),
          country,
          whatsapp: toInternational(dial, get("whatsapp")),
          phone: toInternational(dial, get("phone")),
          telegram: get("telegram"),
          email: get("email"),
          date_of_birth: get("date_of_birth") || null,
          gender: get("gender"),
          interests,
          preferred_contact: preferred,
          message: get("message"),
          confirm_18: f.get("confirm_18") === "on",
          consent: f.get("consent") === "on",
          source,
          website: get("website"), // hidden honeypot
        },
      });
      setStatus("done");
    } catch (err) {
      setStatus("idle");
      if (err instanceof ClientApiError) {
        setError(Object.keys(err.fieldErrors).length ? "Please check the highlighted fields." : err.message);
        setFields(err.fieldErrors);
      } else {
        setError("Something went wrong. Please try again.");
      }
    }
  }

  if (status === "done") {
    return (
      <div role="status" className="rounded-2xl border border-emerald/40 bg-white p-10 text-center shadow-soft">
        <CheckCircle2 className="mx-auto h-12 w-12 text-emerald" aria-hidden="true" />
        <h2 className="mt-4 font-display text-2xl font-bold">Thank you, we have your request</h2>
        <p className="mx-auto mt-3 max-w-md text-muted">An agent will contact you using the method you chose. We will never ask you to send money to a person on social media.</p>
        {whatsappUrl && (
          <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className="mt-6 inline-block rounded-full bg-emerald px-7 py-3.5 text-[0.8rem] font-bold uppercase tracking-wide text-forest hover:bg-emerald-dark hover:text-white">
            Or chat on WhatsApp now
          </a>
        )}
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-7 rounded-2xl border border-sage-deep bg-white p-7 shadow-soft sm:p-9">
      {/* Honeypot: people never see this; bots fill it in. */}
      <div className="absolute -left-[9999px] h-0 w-0 overflow-hidden" aria-hidden="true">
        <label htmlFor="website">Leave this empty</label>
        <input id="website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      {error && (
        <p role="alert" className="rounded-xl border border-down/30 bg-down/5 px-4 py-3 text-sm font-medium text-down">
          {error}
        </p>
      )}

      <div className="grid gap-6 sm:grid-cols-2">
        <Field name="name" title="Full name *" error={fields.name}>
          <input id="name" name="name" required autoComplete="name" className={input} aria-describedby={fields.name ? "name-error" : undefined} />
        </Field>
        <Field name="country" title="Country" hint={dial ? `Numbers below start with +${dial}` : "Choose your country to fill in the dialling code"}>
          <select id="country" value={country} onChange={(e) => setCountry(e.target.value)} className={input}>
            <option value="">Choose…</option>
            {COUNTRIES.map((c) => (
              <option key={c.name}>{c.name}</option>
            ))}
          </select>
        </Field>
        <Field name="whatsapp" title="WhatsApp number" error={fields.whatsapp}>
          <div className="flex gap-2">
            {dial && <span className="grid place-items-center rounded-xl border border-line bg-sage px-3 text-sm font-semibold text-ink">+{dial}</span>}
            <input id="whatsapp" name="whatsapp" type="tel" inputMode="tel" autoComplete="tel" placeholder="300 1234567" className={input} />
          </div>
        </Field>
        <Field name="telegram" title="Telegram username" error={fields.telegram}>
          <input id="telegram" name="telegram" placeholder="@username" autoComplete="off" className={input} />
        </Field>
        <Field name="phone" title="Phone (if different)" error={fields.phone}>
          <div className="flex gap-2">
            {dial && <span className="grid place-items-center rounded-xl border border-line bg-sage px-3 text-sm font-semibold text-ink">+{dial}</span>}
            <input id="phone" name="phone" type="tel" inputMode="tel" className={input} />
          </div>
        </Field>
        <Field name="email" title="Email" error={fields.email}>
          <input id="email" name="email" type="email" autoComplete="email" className={input} />
        </Field>
        <Field name="date_of_birth" title="Date of birth (optional)" error={fields.date_of_birth}>
          <input id="date_of_birth" name="date_of_birth" type="date" autoComplete="bday" className={input} />
        </Field>
        <Field name="gender" title="Gender (optional)" error={fields.gender}>
          <select id="gender" name="gender" className={input} defaultValue="">
            <option value="">Prefer not to say</option>
            <option value="male">Male</option>
            <option value="female">Female</option>
            <option value="other">Other</option>
          </select>
        </Field>
      </div>

      <fieldset>
        <legend className={label}>What are you interested in?</legend>
        <div className="mt-3 flex flex-wrap gap-2.5">
          {INTERESTS.map((i) => {
            const on = interests.includes(i.id);
            return (
              <button
                key={i.id}
                type="button"
                aria-pressed={on}
                onClick={() => setInterests((cur) => (on ? cur.filter((x) => x !== i.id) : [...cur, i.id]))}
                className={cn("rounded-full px-5 py-2 text-sm font-semibold transition-colors", on ? "bg-emerald text-forest" : "border border-line text-muted hover:text-ink")}
              >
                {i.label}
              </button>
            );
          })}
        </div>
      </fieldset>

      <fieldset>
        <legend className={label}>How should we contact you?</legend>
        <div className="mt-3 flex flex-wrap gap-x-6 gap-y-2">
          {CONTACTS.map((c) => (
            <label key={c.id} className="flex cursor-pointer items-center gap-2.5 text-sm text-ink">
              <input type="radio" name="preferred_contact" value={c.id} checked={preferred === c.id} onChange={() => setPreferred(c.id)} className="h-4 w-4 accent-[#26c48c]" />
              {c.label}
            </label>
          ))}
        </div>
      </fieldset>

      <Field name="message" title="Anything we should know? (optional)" error={fields.message}>
        <textarea id="message" name="message" rows={3} maxLength={1000} className={input} />
      </Field>

      <div className="space-y-3">
        <label className="flex cursor-pointer items-start gap-3 text-sm text-ink">
          <input type="checkbox" name="confirm_18" className="mt-0.5 h-4 w-4 shrink-0 accent-[#26c48c]" />
          <span>I confirm that I am 18 years old or older. *</span>
        </label>
        <label className="flex cursor-pointer items-start gap-3 text-sm text-ink">
          <input type="checkbox" name="consent" className="mt-0.5 h-4 w-4 shrink-0 accent-[#26c48c]" />
          <span>
            I agree to be contacted about my request and that my details are stored and shared with the agent who will contact me. See the{" "}
            <Link href="/privacy" className="font-semibold text-emerald-dark underline">
              privacy policy
            </Link>
            . *
          </span>
        </label>
      </div>

      <button
        type="submit"
        disabled={status === "sending"}
        className="inline-flex items-center gap-2.5 rounded-full bg-emerald px-8 py-4 text-[0.8rem] font-bold uppercase tracking-wide text-forest transition-colors hover:bg-emerald-dark hover:text-white disabled:opacity-60"
      >
        {status === "sending" && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
        {status === "sending" ? "Sending…" : "Send my request"}
      </button>
      <p className="text-xs text-muted">Trading carries a high risk of loss. An agent can answer questions, but cannot promise profits and does not give personal financial advice.</p>
    </form>
  );
}
