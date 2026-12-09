import { ButtonLink } from "@/components/button-link";

export default function NotFound() {
  return (
    <section className="forest-gradient dot-grid">
      <div className="mx-auto flex min-h-[60vh] max-w-[1170px] flex-col items-start justify-center px-5 py-24 text-white">
        <p className="font-display text-8xl font-black text-emerald">404</p>
        <h1 className="mt-4 text-4xl font-extrabold">This page does not exist</h1>
        <p className="mt-3 max-w-md text-white/70">The link may be old, or the page has not been built yet.</p>
        <div className="mt-8">
          <ButtonLink href="/" variant="solid">
            Back to home
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
