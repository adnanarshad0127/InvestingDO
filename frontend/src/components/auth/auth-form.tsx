"use client";

import Link from "next/link";
import { useState } from "react";
import { Loader2 } from "lucide-react";
import { PasswordField } from "./password-field";
import { login, register } from "@/lib/auth";
import { ClientApiError } from "@/lib/client-api";

type Props = { mode: "login" | "signup"; next: string; source?: string };

export function AuthForm({ mode, next, source = "" }: Props) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [fields, setFields] = useState<Record<string, string>>({});
  const signup = mode === "signup";

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const email = String(f.get("email") ?? "").trim();
    const password = String(f.get("password") ?? "");
    setError("");
    setFields({});

    if (signup) {
      if (password !== String(f.get("confirm") ?? "")) {
        setFields({ confirm: "The two passwords do not match." });
        return;
      }
      if (f.get("confirm_18") !== "on") {
        setError("You must confirm that you are 18 or older.");
        return;
      }
    }

    setBusy(true);
    try {
      if (signup) await register(email, password, source);
      else await login(email, password);
      // A full page load, so the header and any members-only page see the new login cookie.
      window.location.assign(next);
    } catch (err) {
      setBusy(false);
      if (err instanceof ClientApiError) {
        const hasFieldErrors = Object.keys(err.fieldErrors).length > 0;
        setError(err.status === 429 ? "Too many attempts. Please wait a few minutes and try again." : hasFieldErrors ? "" : err.message);
        setFields(err.fieldErrors);
      } else {
        setError("Something went wrong. Please try again.");
      }
    }
  }

  const other = signup ? "/login" : "/signup";
  const otherHref = next && next !== "/" ? `${other}?next=${encodeURIComponent(next)}` : other;

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-5">
      {error && (
        <p role="alert" className="rounded-xl border border-down/30 bg-down/5 px-4 py-3 text-sm font-medium text-down">
          {error}
        </p>
      )}
      <div>
        <label htmlFor="email" className="block text-xs font-bold uppercase tracking-wider text-muted">
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          required
          autoComplete="email"
          maxLength={254}
          className="mt-2 w-full rounded-xl border border-line bg-white px-4 py-3 text-sm text-ink outline-none transition-colors focus:border-emerald"
        />
        {fields.email && (
          <p role="alert" className="mt-1.5 text-xs font-medium text-down">
            {fields.email}
          </p>
        )}
      </div>
      <PasswordField autoComplete={signup ? "new-password" : "current-password"} hint={signup ? "At least 8 characters." : undefined} error={fields.password} />
      {signup && (
        <>
          <PasswordField name="confirm" label="Repeat password" autoComplete="new-password" error={fields.confirm} />
          <label className="flex cursor-pointer items-start gap-3 text-sm text-ink">
            <input type="checkbox" name="confirm_18" className="mt-0.5 h-4 w-4 shrink-0 accent-[#26c48c]" />
            <span>
              I am 18 or older and I accept the{" "}
              <Link href="/terms" className="font-semibold text-emerald-dark underline">
                terms
              </Link>{" "}
              and the{" "}
              <Link href="/privacy" className="font-semibold text-emerald-dark underline">
                privacy policy
              </Link>
              .
            </span>
          </label>
        </>
      )}
      <button
        type="submit"
        disabled={busy}
        className="inline-flex w-full items-center justify-center gap-2.5 rounded-full bg-emerald px-8 py-4 text-[0.8rem] font-bold uppercase tracking-wide text-forest transition-colors hover:bg-emerald-dark hover:text-white disabled:opacity-60"
      >
        {busy && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
        {signup ? "Create my account" : "Log in"}
      </button>
      <p className="text-center text-sm text-muted">
        {signup ? "Already have an account?" : "New here?"}{" "}
        <Link href={otherHref} className="font-semibold text-emerald-dark underline">
          {signup ? "Log in" : "Create a free account"}
        </Link>
      </p>
    </form>
  );
}
