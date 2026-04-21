import { BrandWordmark } from "@/components/brand-wordmark";

export function SiteFooter() {
  return (
    <footer className="mt-24 border-t border-[var(--line)] bg-[var(--surface-alt)]">
      <div className="mx-auto grid w-full max-w-6xl gap-6 px-6 py-10 text-sm text-[var(--muted)] md:grid-cols-3">
        <div>
          <div className="inline-block rounded-xl bg-[#09091a] p-4 shadow-[0_4px_24px_rgba(0,0,0,0.35)]">
            <BrandWordmark href="/" variant="footer" className="max-w-max w-[160px] sm:w-[180px]" />
          </div>
          <p className="mt-2 max-w-xs">
            Heritage menswear crafted for timeless wardrobes and modern city life.
          </p>
        </div>
        <div>
          <p className="font-semibold uppercase tracking-[0.15em] text-[var(--ink)]">Support</p>
          <p className="mt-2">support@cityclassicdesigns.shop</p>
          <p>+1 (555) 210-4488</p>
        </div>
        <div>
          <p className="font-semibold uppercase tracking-[0.15em] text-[var(--ink)]">Shipping</p>
          <p className="mt-2">Free domestic shipping over $200.</p>
          <p>Global express shipping available at checkout.</p>
        </div>
      </div>
    </footer>
  );
}
