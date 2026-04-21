"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BrandWordmark } from "@/components/brand-wordmark";
import { useCart } from "@/components/cart/cart-context";

const links = [
  { href: "/", label: "Home" },
  { href: "/shop", label: "Shop" },
  { href: "/admin", label: "Admin" },
  { href: "/checkout", label: "Checkout" },
];

function BagIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
      <line x1="3" y1="6" x2="21" y2="6" />
      <path d="M16 10a4 4 0 0 1-8 0" />
    </svg>
  );
}

export function SiteHeader() {
  const pathname = usePathname();
  const { itemCount } = useCart();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => { setMenuOpen(false); }, [pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className={`navbar-shell${scrolled ? " navbar-shell--scrolled" : ""}`}>
      <div className="navbar-gold-line" />

      <div className="mx-auto flex w-full max-w-7xl items-center px-5 py-2 sm:px-8 lg:px-10" style={{ gap: 0 }}>

        {/* Left — brand */}
        <div className="flex shrink-0 items-center">
          <BrandWordmark variant="navbar" className="w-[130px] sm:w-[148px] lg:w-[168px]" />
          <div className="navbar-brand-label hidden lg:flex flex-col justify-center pl-3 ml-3 border-l border-[rgba(201,162,39,0.3)]">
            <span className="navbar-brand-name">City Classic</span>
            <span className="navbar-brand-sub">Men&apos;s Classic Wear</span>
          </div>
        </div>

        {/* Centre — nav links */}
        <nav className="hidden flex-1 items-center justify-center lg:flex" aria-label="Primary navigation">
          {links.map((link) => {
            const active =
              link.href === "/" ? pathname === "/" : pathname === link.href || pathname.startsWith(`${link.href}/`);
            return (
              <Link key={link.href} href={link.href} className={`navbar-link${active ? " navbar-link-active" : ""}`}>
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Right — actions */}
        <div className="ml-auto flex items-center gap-2.5">
          <Link href="/cart" className="navbar-cart-btn" aria-label={`Shopping bag, ${itemCount} item${itemCount !== 1 ? "s" : ""}`}>
            <BagIcon />
            {itemCount > 0 && <span className="navbar-cart-badge">{itemCount}</span>}
          </Link>

          <button
            type="button"
            aria-expanded={menuOpen}
            aria-controls="mobile-navigation"
            onClick={() => setMenuOpen((v) => !v)}
            className="navbar-hamburger lg:hidden"
          >
            <span className="sr-only">Toggle menu</span>
            <span className="flex flex-col gap-[5px]">
              <span className={`navbar-bar${menuOpen ? " navbar-bar--top" : ""}`} />
              <span className={`navbar-bar${menuOpen ? " navbar-bar--mid" : ""}`} />
              <span className={`navbar-bar${menuOpen ? " navbar-bar--bot" : ""}`} />
            </span>
          </button>
        </div>
      </div>

      {/* Mobile drawer */}
      {menuOpen && (
        <div id="mobile-navigation" className="navbar-mobile-drawer lg:hidden">
          <div className="mx-auto w-full max-w-7xl px-5 pb-5 pt-3 sm:px-8">
            <div className="flex flex-col gap-1.5">
              {links.map((link) => {
                const active =
                  link.href === "/" ? pathname === "/" : pathname === link.href || pathname.startsWith(`${link.href}/`);
                return (
                  <Link key={link.href} href={link.href} className={`navbar-mobile-link${active ? " navbar-mobile-link-active" : ""}`}>
                    {link.label}
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
