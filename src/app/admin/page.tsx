import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import Link from "next/link";
import { AdminOrderTable } from "@/components/admin-order-table";
import { AdminToolbar } from "@/components/admin-toolbar";
import { getAdminCookieName, verifyAdminSessionToken } from "@/lib/server/admin-auth";
import { listOrdersForAdmin, getAdminStats } from "@/lib/server/order-repository";
import { formatMoney } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get(getAdminCookieName())?.value;

  if (!verifyAdminSessionToken(token)) {
    redirect("/admin/login");
  }

  const [orders, stats] = await Promise.all([listOrdersForAdmin(), getAdminStats()]);

  type AdminOrderRecord = Awaited<typeof orders>[number];
  type AdminOrderItemRecord = AdminOrderRecord["items"][number];

  const serialized = orders.map((order: AdminOrderRecord) => ({
    id: order.id,
    orderNumber: order.orderNumber,
    status: order.status,
    paymentMethod: order.paymentMethod,
    customerFirstName: order.customerFirstName,
    customerLastName: order.customerLastName,
    customerEmail: order.customerEmail,
    total: order.total,
    createdAt: order.createdAt.toISOString(),
    items: order.items.map((item: AdminOrderItemRecord) => ({
      id: item.id,
      productName: item.productName,
      size: item.size,
      quantity: item.quantity,
      unitPrice: item.unitPrice,
    })),
  }));

  return (
    <section className="mx-auto w-full max-w-7xl space-y-6 px-6 py-12">
      <AdminToolbar />

      <header>
        <p className="text-xs uppercase tracking-[0.2em] text-[var(--muted)]">Admin</p>
        <h1 className="mt-2 font-serif text-5xl text-[var(--ink)]">Dashboard</h1>
      </header>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5">
          <p className="text-xs uppercase tracking-[0.14em] text-[var(--muted)]">Total Revenue</p>
          <p className="mt-2 font-serif text-3xl text-[var(--ink)]">{formatMoney(stats.totalRevenue)}</p>
          <p className="mt-1 text-xs text-emerald-700">{stats.paidOrders} paid orders</p>
        </div>
        <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5">
          <p className="text-xs uppercase tracking-[0.14em] text-[var(--muted)]">Total Orders</p>
          <p className="mt-2 font-serif text-3xl text-[var(--ink)]">{stats.totalOrders}</p>
          <p className="mt-1 text-xs text-[var(--muted)]">All time</p>
        </div>
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5">
          <p className="text-xs uppercase tracking-[0.14em] text-amber-700">Pending Orders</p>
          <p className="mt-2 font-serif text-3xl text-amber-800">{stats.pendingOrders}</p>
          <p className="mt-1 text-xs text-amber-700">Awaiting fulfillment</p>
        </div>
        <div className="rounded-2xl border border-red-200 bg-red-50 p-5">
          <p className="text-xs uppercase tracking-[0.14em] text-red-700">Low Stock Products</p>
          <p className="mt-2 font-serif text-3xl text-red-800">{stats.lowStockProducts}</p>
          <Link href="/admin/products" className="mt-1 block text-xs font-semibold text-red-700 underline">
            View products →
          </Link>
        </div>
      </div>

      <div>
        <h2 className="font-serif text-2xl text-[var(--ink)]">Recent Orders</h2>
        <div className="mt-4">
          <AdminOrderTable initialOrders={serialized} />
        </div>
      </div>
    </section>
  );
}
