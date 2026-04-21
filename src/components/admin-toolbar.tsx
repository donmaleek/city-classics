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

  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex gap-2">
        <Link
          href="/admin"
          className={`rounded-full px-4 py-2 text-xs uppercase tracking-[0.12em] ${
            pathname === "/admin"
              ? "bg-[var(--ink)] text-[var(--surface)]"
              : "border border-[var(--line)] text-[var(--ink)]"
          }`}
        >
          Orders
        </Link>
        <Link
          href="/admin/products"
          className={`rounded-full px-4 py-2 text-xs uppercase tracking-[0.12em] ${
            pathname === "/admin/products"
              ? "bg-[var(--ink)] text-[var(--surface)]"
              : "border border-[var(--line)] text-[var(--ink)]"
          }`}
        >
          Products
        </Link>
      </div>

      <button
        type="button"
        onClick={logout}
        className="rounded-full border border-[var(--line)] px-4 py-2 text-xs uppercase tracking-[0.12em] text-[var(--ink)]"
      >
        Sign Out
      </button>
    </div>
  );
}
