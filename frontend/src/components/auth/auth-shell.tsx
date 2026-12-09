import { Check } from "lucide-react";
import type { ReactNode } from "react";

/** Two-panel layout for login and sign-up: a dark panel with the benefits, and the form. */
export function AuthShell({ title, lede, children }: { title: string; lede: string; children: ReactNode }) {
  return (
    <section className="bg-sage px-5 py-16 sm:py-24">
      <div className="mx-auto grid max-w-[1000px] overflow-hidden rounded-3xl bg-white shadow-lift md:grid-cols-[0.9fr_1.1fr]">
        <div className="forest-gradient dot-grid hidden flex-col justify-center p-10 text-white md:flex">
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-emerald">Free member account</p>
          <h2 className="mt-4 text-3xl font-extrabold leading-tight">Unlock the member tools</h2>
          <ul className="mt-7 space-y-4 text-sm text-white/80">
            {["The currency correlation matrix in Analysis", "Free to use, no card needed", "Passwords are stored hashed, never in plain text"].map((t) => (
              <li key={t} className="flex gap-3">
                <Check className="mt-0.5 h-5 w-5 shrink-0 text-emerald" aria-hidden="true" />
                {t}
              </li>
            ))}
          </ul>
        </div>
        <div className="p-8 sm:p-12">
          <h1 className="text-3xl font-extrabold">{title}</h1>
          <p className="mb-8 mt-2 text-muted">{lede}</p>
          {children}
        </div>
      </div>
    </section>
  );
}
