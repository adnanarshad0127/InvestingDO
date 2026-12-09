"use client";

import { useEffect } from "react";

/** Shown when a page fails to load, for example while the backend is not running. */
export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    // Visible in the browser console and the website window; never shown to visitors.
    console.error(error);
  }, [error]);

  return (
    <section className="forest-gradient dot-grid">
      <div className="mx-auto flex min-h-[60vh] max-w-[1170px] flex-col items-start justify-center px-5 py-24 text-white">
        <p className="text-xs font-bold uppercase tracking-[0.14em] text-emerald">Something went wrong</p>
        <h1 className="mt-4 text-4xl font-extrabold">This page could not be loaded</h1>
        <p className="mt-3 max-w-lg text-white/70">
          The site could not reach its data. This is usually temporary. If you run the site yourself, check that the backend window is open, then try again.
        </p>
        <button
          type="button"
          onClick={reset}
          className="mt-8 rounded-full bg-emerald px-7 py-3.5 text-[0.8rem] font-bold uppercase tracking-wide text-forest hover:bg-emerald-dark hover:text-white"
        >
          Try again
        </button>
      </div>
    </section>
  );
}
