"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

export function AdminToolbar() {
  const pathname = usePathname();
  const router = useRouter();

  async function logout() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  const links = [
    { href: "/admin", label: "Dashboard" },
    { href: "/admin/products", label: "Products" },
    { href: "/admin/reviews", label: "Reviews" },
  ];

  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex gap-2">
        {links.map(({ href, label }) => (
          <Link
            key={href}
            href={href}
            className={`rounded-full px-4 py-2 text-xs uppercase tracking-[0.12em] ${
              pathname === href
                ? "bg-[var(--ink)] text-[var(--surface)]"
                : "border border-[var(--line)] text-[var(--ink)]"
            }`}
          >
            {label}
          </Link>
        ))}
      </div>

      <div className="flex gap-2">
        <Link
          href="/shop"
          target="_blank"
          className="rounded-full border border-[var(--line)] px-4 py-2 text-xs uppercase tracking-[0.12em] text-[var(--ink)]"
        >
          View Store
        </Link>
        <button
          type="button"
          onClick={logout}
          className="rounded-full border border-red-200 px-4 py-2 text-xs uppercase tracking-[0.12em] text-red-700"
        >
          Sign Out
        </button>
      </div>
    </div>
  );
}
