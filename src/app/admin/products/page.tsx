import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { AdminProductManager } from "@/components/admin-product-manager";
import { AdminToolbar } from "@/components/admin-toolbar";
import { getAdminCookieName, verifyAdminSessionToken } from "@/lib/server/admin-auth";
import { listProducts, listRecentInventoryMovements } from "@/lib/products";

export default async function AdminProductsPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get(getAdminCookieName())?.value;

  if (!verifyAdminSessionToken(token)) {
    redirect("/admin/login");
  }

  const products = await listProducts();
  const movements = await listRecentInventoryMovements();

  return (
    <section className="mx-auto w-full max-w-7xl space-y-6 px-6 py-12">
      <AdminToolbar />
      <header>
        <p className="text-xs uppercase tracking-[0.2em] text-[var(--muted)]">Admin</p>
        <h1 className="mt-2 font-serif text-5xl text-[var(--ink)]">Catalog Manager</h1>
      </header>

      <AdminProductManager initialProducts={products} initialMovements={movements} />
    </section>
  );
}
