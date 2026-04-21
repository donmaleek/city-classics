import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { AdminOrderTable } from "@/components/admin-order-table";
import { AdminToolbar } from "@/components/admin-toolbar";
import { getAdminCookieName, verifyAdminSessionToken } from "@/lib/server/admin-auth";
import { listOrdersForAdmin } from "@/lib/server/order-repository";

export default async function AdminDashboardPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get(getAdminCookieName())?.value;

  if (!verifyAdminSessionToken(token)) {
    redirect("/admin/login");
  }

  const orders = await listOrdersForAdmin();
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
    <section className="mx-auto w-full max-w-6xl space-y-6 px-6 py-12">
      <AdminToolbar />
      <header>
        <p className="text-xs uppercase tracking-[0.2em] text-[var(--muted)]">Admin</p>
        <h1 className="mt-2 font-serif text-5xl text-[var(--ink)]">Orders Dashboard</h1>
      </header>

      <AdminOrderTable initialOrders={serialized} />
    </section>
  );
}
