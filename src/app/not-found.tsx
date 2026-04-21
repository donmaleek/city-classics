import Link from "next/link";

export default function NotFound() {
  return (
    <section className="mx-auto flex min-h-[60vh] w-full max-w-4xl flex-col items-center justify-center px-6 text-center">
      <p className="text-xs uppercase tracking-[0.2em] text-[var(--muted)]">404</p>
      <h1 className="mt-3 font-serif text-5xl text-[var(--ink)]">Page not found</h1>
      <p className="mt-4 max-w-md text-[var(--muted)]">
        The page you requested could not be found. Explore our latest classics instead.
      </p>
      <Link
        href="/shop"
        className="mt-8 rounded-full bg-[var(--ink)] px-6 py-3 text-sm uppercase tracking-[0.12em] text-[var(--surface)]"
      >
        Go to Shop
      </Link>
    </section>
  );
}
