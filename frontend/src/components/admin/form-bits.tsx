"use client";

import { useId } from "react";
import { cn } from "@/lib/utils";

export const inputCls = "w-full rounded-xl border border-line bg-white px-3.5 py-2.5 text-sm text-ink outline-none transition-colors placeholder:text-muted/60 focus:border-emerald";

export function Section({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) {
  return (
    <fieldset className="rounded-2xl border border-line bg-white p-6 sm:p-8">
      <legend className="px-2 font-display text-lg font-bold">{title}</legend>
      {hint && <p className="mb-5 text-sm text-muted">{hint}</p>}
      <div className="grid gap-5 sm:grid-cols-2">{children}</div>
    </fieldset>
  );
}

type FieldProps = {
  label: string;
  hint?: string;
  error?: string;
  wide?: boolean;
  children: (id: string, describedBy: string | undefined) => React.ReactNode;
};

export function Field({ label, hint, error, wide, children }: FieldProps) {
  const id = useId();
  const note = `${id}-note`;
  return (
    <div className={cn(wide && "sm:col-span-2")}>
      <label htmlFor={id} className="block text-xs font-bold uppercase tracking-wider text-muted">
        {label}
      </label>
      <div className="mt-1.5">{children(id, error || hint ? note : undefined)}</div>
      {error ? (
        <p id={note} role="alert" className="mt-1.5 text-xs font-medium text-down">
          {error}
        </p>
      ) : (
        hint && (
          <p id={note} className="mt-1.5 text-xs text-muted">
            {hint}
          </p>
        )
      )}
    </div>
  );
}

export function TextInput({ label, value, onChange, hint, error, wide, type = "text", placeholder, required, step }: {
  label: string; value: string; onChange: (v: string) => void; hint?: string; error?: string; wide?: boolean; type?: string; placeholder?: string; required?: boolean; step?: string;
}) {
  return (
    <Field label={label} hint={hint} error={error} wide={wide}>
      {(id, d) => <input id={id} aria-describedby={d} type={type} step={step} value={value} required={required} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} className={inputCls} />}
    </Field>
  );
}

export function TextArea({ label, value, onChange, hint, error, rows = 4, placeholder }: {
  label: string; value: string; onChange: (v: string) => void; hint?: string; error?: string; rows?: number; placeholder?: string;
}) {
  return (
    <Field label={label} hint={hint} error={error} wide>
      {(id, d) => <textarea id={id} aria-describedby={d} rows={rows} value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} className={inputCls} />}
    </Field>
  );
}

export function Toggle({ label, hint, checked, onChange }: { label: string; hint?: string; checked: boolean; onChange: (v: boolean) => void }) {
  const id = useId();
  return (
    <div className="flex items-start gap-3 rounded-xl bg-sage p-4">
      <input id={id} type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="mt-0.5 h-4 w-4 shrink-0 accent-[#26c48c]" />
      <label htmlFor={id} className="cursor-pointer text-sm">
        <span className="font-semibold">{label}</span>
        {hint && <span className="block text-xs text-muted">{hint}</span>}
      </label>
    </div>
  );
}

/** One item per line in a textarea; empty lines are dropped. */
export const toLines = (v: string): string[] => v.split("\n").map((s) => s.trim()).filter(Boolean);
export const fromLines = (v: string[] | null | undefined): string => (v ?? []).join("\n");
