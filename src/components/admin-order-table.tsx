"use client";

import { useState } from "react";
import { AdminOrder } from "@/lib/types";
import { formatMoney } from "@/lib/format";

type Props = {
  initialOrders: AdminOrder[];
};

const statuses: AdminOrder["status"][] = [
  "PENDING",
  "PENDING_PAYMENT",
  "PAID",
  "PROCESSING",
  "SHIPPED",
  "DELIVERED",
  "CANCELED",
];

export function AdminOrderTable({ initialOrders }: Props) {
  const [orders, setOrders] = useState(initialOrders);
  const [savingOrderId, setSavingOrderId] = useState<string | null>(null);

  async function onStatusChange(orderId: string, status: AdminOrder["status"]) {
    setSavingOrderId(orderId);

    try {
      const response = await fetch(`/api/admin/orders/${orderId}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });

      if (!response.ok) {
        return;
      }

      setOrders((current) =>
        current.map((order) => (order.id === orderId ? { ...order, status } : order)),
      );
    } finally {
      setSavingOrderId(null);
    }
  }

  return (
    <div className="overflow-x-auto rounded-2xl border border-[var(--line)] bg-[var(--surface)]">
      <table className="w-full min-w-[860px] text-left text-sm">
        <thead className="border-b border-[var(--line)] bg-[var(--surface-alt)] text-xs uppercase tracking-[0.13em] text-[var(--muted)]">
          <tr>
            <th className="px-4 py-3">Order</th>
            <th className="px-4 py-3">Customer</th>
            <th className="px-4 py-3">Payment</th>
            <th className="px-4 py-3">Total</th>
            <th className="px-4 py-3">Status</th>
            <th className="px-4 py-3">Created</th>
          </tr>
        </thead>
        <tbody>
          {orders.map((order) => (
            <tr key={order.id} className="border-b border-[var(--line)]/70">
              <td className="px-4 py-3 font-semibold text-[var(--ink)]">{order.orderNumber}</td>
              <td className="px-4 py-3 text-[var(--muted)]">
                {order.customerFirstName} {order.customerLastName}
                <div>{order.customerEmail}</div>
              </td>
              <td className="px-4 py-3 text-[var(--muted)]">{order.paymentMethod}</td>
              <td className="px-4 py-3 text-[var(--ink)]">{formatMoney(order.total)}</td>
              <td className="px-4 py-3">
                <select
                  value={order.status}
                  onChange={(event) =>
                    onStatusChange(order.id, event.target.value as AdminOrder["status"])
                  }
                  disabled={savingOrderId === order.id}
                  className="rounded-md border border-[var(--line)] bg-white px-2 py-1 text-xs text-[var(--ink)]"
                >
                  {statuses.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
              </td>
              <td className="px-4 py-3 text-[var(--muted)]">
                {new Date(order.createdAt).toLocaleDateString()}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
